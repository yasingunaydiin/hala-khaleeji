import Foundation
import Observation
import FirebaseCore
import FirebaseAuth
import FirebaseFirestore

/* The app's state: who is signed in, their progress, the course in their dialect, and saving.
   Follows src/account/session.js step by step (and Hala.kt in the Android app), so progress behaves as on the website. */
@Observable
final class Hala: LessonHost {
    static let shared = Hala()

    /* debug builds only, set by a test launch (-testLives YES): wrong answers cost no lives */
    @ObservationIgnored var testLives = false
    @ObservationIgnored let store: Store
    @ObservationIgnored let speaker = Speaker()
    @ObservationIgnored private(set) var cloud: Cloud?
    @ObservationIgnored private(set) var auth: Auth?

    /* bumped after every change, so screens redraw */
    private(set) var version = 0
    private(set) var me: User?
    /* true until Firebase has said who is signed in, and while a learner's progress loads from the cloud */
    private(set) var waiting = true
    private(set) var syncState = ""
    @ObservationIgnored var listenOffUntil = Date.distantPast

    /* the uid whose cloud copy has been merged in: until it is, nothing is sent (it could overwrite another device's progress) */
    @ObservationIgnored private var cloudIn = ""
    @ObservationIgnored private var removedRv = Set<String>()
    @ObservationIgnored private var loading = ""
    @ObservationIgnored private var handle: AuthStateDidChangeListenerHandle?

    var course: Course { Content.course(store.dial) }
    var rules: Rules { Rules(store: store, course: course) { [weak self] in self?.removedRv.insert($0) } }
    @ObservationIgnored lazy var questions = Questions { [unowned self] in canHear }
    @ObservationIgnored lazy var drills = Drills(canHear: { [unowned self] in canHear }) { [unowned self] in course.flat.flatMap { $0.items.map { $0.ar } } }
    private var canHear: Bool { !speaker.muted && Date() > listenOffUntil }
    /* a test run stays signed out and on this device, so it never touches a real account */
    var accounts: Bool { auth != nil && !testLives }

    private init() {
        let dir = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("progress")
        store = Store(dir: dir)
    }

    func start() {
        #if DEBUG
        testLives = UserDefaults.standard.bool(forKey: "testLives")
        #endif
        if Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist") != nil {
            FirebaseApp.configure()
            auth = Auth.auth(); cloud = Cloud(db: Firestore.firestore())
        }
        /* the guest copy until we know who this is */
        store.set(Merge.merge(store.readLocal(Store.KEY), nil))
        applied()
        guard let a = auth, !testLives else { waiting = false; return }
        /* a returning learner on this device: show their saved copy at once, check sign-in in the background */
        if let u = a.currentUser, let mine = store.readLocal(Store.KEY + ":" + u.uid), Mj.truthy(mine["dlt"]) {
            me = u; store.localKey = Store.KEY + ":" + u.uid; store.set(Merge.merge(mine, nil)); applied(); waiting = false
        }
        handle = a.addStateDidChangeListener { [weak self] _, u in
            guard let self else { return }
            if let u, cloudIn != u.uid, loading != u.uid { Task { @MainActor in await self.onUser(u) } }
            else if u == nil && (me != nil || waiting) { onSignedOut() }
        }
    }

    @MainActor private func onUser(_ u: User) async {
        loading = u.uid
        Task { await Account.noteJoined(u) }
        me = u; cloudIn = ""; store.localKey = Store.KEY + ":" + u.uid
        let mine = store.readLocal(store.localKey), guest = store.readLocal(Store.KEY)
        var st = Merge.merge(mine, nil)
        if let guest { st = Merge.merge(st, guest) }
        /* this device has a copy with a dialect chosen: show it now rather than wait for the cloud */
        let early = mine != nil && Mj.truthy(mine?["dlt"])
        if early { store.set(st); applied(); waiting = false } else { waiting = true }
        guard let c = cloud else { return }
        let got = await c.load(u.uid)
        loading = ""
        guard me?.uid == u.uid else { return }
        if early { st = store.s }   /* with anything done while the cloud copy was on its way */
        if got.ok { if let p = got.progress { st = Merge.merge(st, p) }; syncState = "saved" } else { syncState = "error" }
        if let d = got.dialects { st = Merge.withDial(st, d) }
        store.set(st); cloudIn = got.ok ? u.uid : ""
        if guest != nil { store.removeLocal(Store.KEY) }
        waiting = false
        applied(); save()
    }

    private func onSignedOut() {
        me = nil; cloudIn = ""; waiting = false; removedRv.removeAll()
        Cards.shared.dropThanks()
        store.localKey = Store.KEY
        store.set(Merge.merge(store.readLocal(Store.KEY), nil))
        applied()
    }

    /* after the state or dialect changes: the voice and the course follow */
    private func applied() {
        speaker.mine = store.voice
        speaker.textCountries = course.textCountries
        version += 1
    }

    @ObservationIgnored private var saveTask: Task<Void, Never>?
    @ObservationIgnored private var saveN = 0
    @ObservationIgnored var deleting = false
    /* bumped by a reset, so a cloud copy read before it is never merged back in */
    @ObservationIgnored private var gen = 0
    /* save in store.js: this device's copy now, the cloud copy shortly after (several changes in a row go as one) */
    func save() {
        store.saveLocal(); version += 1
        guard let u = me, let c = cloud, cloudIn == u.uid, !deleting else { return }
        saveTask?.cancel()
        saveN += 1; let my = saveN
        saveTask = Task { @MainActor in
            defer { if saveN == my { saveTask = nil } }
            try? await Task.sleep(nanoseconds: 700_000_000)
            if Task.isCancelled { return }
            syncState = "saving"
            do {
                let sent = store.s; let gone = removedRv
                let saved = try await c.save(u.uid, sent, removedRv: gone)
                guard me?.uid == u.uid else { return }
                /* take on anything another device had saved, keeping changes made here while saving */
                store.set(Merge.merge(store.s, saved)); removedRv.subtract(gone)
                store.saveLocal(); applied(); syncState = "saved"
                await c.publish(u.uid, name: friendName, store.s, doneView())
            } catch { syncState = "error" }
        }
    }

    /* back in the app: take on what another device (the website, a tablet) saved meanwhile. The cloud copy is merged in,
       so nothing done on this device is lost; with threads re-woven here and not yet sent, a save does it instead,
       since a save drops those from the cloud copy as it merges. */
    @ObservationIgnored private var lastRefresh = Date.distantPast
    func refresh() {
        guard let u = me, let c = cloud, cloudIn == u.uid, loading.isEmpty, saveTask == nil else { return }
        guard Date().timeIntervalSince(lastRefresh) > 5 else { return }
        lastRefresh = Date()
        if !removedRv.isEmpty { save(); return }
        let g0 = gen
        Task { @MainActor in
            let got = await c.load(u.uid)
            guard me?.uid == u.uid, g0 == gen, !deleting, got.ok, saveTask == nil, removedRv.isEmpty else { return }
            var st = store.s
            if let p = got.progress { st = Merge.merge(st, p) }
            if let d = got.dialects { st = Merge.withDial(st, d) }
            store.set(st); store.saveLocal(); applied()
        }
    }

    private var nowMs: Double { (Date().timeIntervalSince1970 * 1000).rounded() }
    /* dialAsk.js setDial: the voice moves to that country, keeping man or woman, stamped like the dialect so the
       newer choice wins when devices merge */
    func chooseDialect(_ d: String) {
        let now = nowMs
        store["dial"] = .string(d); store["dlt"] = .number(now)
        store.dialVoice(); store["vct"] = .number(now); applied(); save()
    }
    func setSex(_ sx: String) {
        store["vc"] = .string(store.dial + "-" + sx); store["vct"] = .number(nowMs)
        applied(); save()
    }

    /* Reset progress (src/ui/reset.js): bands, XP, streak and threads in every dialect, here and in the cloud.
       The cloud copy is written over, not merged, or the old progress would come straight back. The dialect and
       voice chosen stay. Signed in, the cloud goes first: if it can't be reached nothing changes. */
    @MainActor func resetProgress() async -> Bool {
        await saveTask?.value
        var fresh = Merge.blank()
        for k in ["dial", "vc", "vct"] { if let v = store[k] { fresh[k] = v } }
        fresh["dlt"] = .number(nowMs)
        if let u = me, let c = cloud {
            guard cloudIn == u.uid else { return false }
            do { try await c.overwrite(u.uid, fresh) } catch { return false }
            await c.publish(u.uid, name: friendName, fresh, [:])
        }
        gen += 1; removedRv.removeAll()
        store.set(fresh); store.saveLocal(); applied(); if me != nil { syncState = "saved" }
        return true
    }
    /* the band shown at the top of the profile ("" = the latest one woven) */
    func setHeader(_ id: String) { store["hdr"] = .string(id); save() }
    func setGoal(_ g: Int) { store["goal"] = .number(Double(g)); save() }
    /* a new name: redraw, and send the card friends see */
    func nameChanged() { version += 1; save() }
    /* after deleting the account: this device's copy of it goes too */
    func forgetDevice(_ uid: String) { store.removeLocal(Store.KEY + ":" + uid) }
    func bump() { version += 1 }

    var myName: String {
        if let n = me?.displayName, !n.isBlank { return n }
        if let e = me?.email, let p = e.split(separator: "@").first, !p.isEmpty { return String(p) }
        return "Learner"
    }
    private var friendName: String { let n = me?.displayName?.trimmingCharacters(in: .whitespaces) ?? ""; return n.isEmpty ? "Weaver" : n }
    private func doneView() -> [String: Int] { let r = rules; return Dictionary(course.flat.filter(r.isDone).map { ($0.id, r.stars($0)) }, uniquingKeysWith: { a, _ in a }) }

    func signOut() { try? auth?.signOut() }
}

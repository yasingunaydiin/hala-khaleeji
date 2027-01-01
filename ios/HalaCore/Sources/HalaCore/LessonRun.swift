import Foundation
import Observation

/* What a lesson needs from the app: the learner's progress and course, and saving. The app (Hala) provides it;
   HalaCheck provides a stand-in, so lessons can be run through on a Mac. */
protocol LessonHost: AnyObject {
    var store: Store { get }
    var course: Course { get }
    var rules: Rules { get }
    var questions: Questions { get }
    var drills: Drills { get }
    /* test launches only: wrong answers cost no lives */
    var testLives: Bool { get }
    var listenOffUntil: Date { get set }
    func save()
}

/* One lesson, unit test or review, as src/lessons/runtime.js runs it: five lives, a missed question comes back once
   at the end, and finishing saves diamonds, XP, the streak and loose threads. */
@Observable
final class LessonRun {
    struct Test { let kind: String; let u: CourseUnit; let units: [CourseUnit] }
    struct End {
        var title, sub: String, earned = 0, gain: Int, accuracy: Int, streak: Int
        var note: String, streakNote: String, pct = -1, pass = true, ok = 0, of = 0
        var unitDone: CourseUnit? = nil
        var rewoven: [(String, String, Bool)] = []
        var lvUp = -1
        var big = false   /* a test that opens a new level, or a jump: the big confetti */
    }

    @ObservationIgnored let host: LessonHost
    let st: Band; let pr: Bool
    let test: Test?; let review: [String]?; let title: String
    /* letter practice: the letter (or "harakat") and the level being practised */
    let drill: String?; let dlv: Int
    var qs: [Q]
    private(set) var n = 0
    private(set) var hearts: Int
    let maxHearts: Int
    private(set) var mist = 0
    private(set) var ok = 0
    /* q: answering, next: answered (feedback shown), end: done, fail: out of lives */
    private(set) var state = "q"
    private(set) var right = false
    private(set) var praise = ""
    private(set) var end: End?
    @ObservationIgnored private var rbad = Set<String>()
    /* the same lesson built afresh, for "Try again" after running out of lives */
    @ObservationIgnored private(set) var again: () -> LessonRun? = { nil }

    private init(host: LessonHost, st: Band, pr: Bool, qs: [Q], test: Test? = nil, review: [String]? = nil, title: String? = nil,
                 drill: String? = nil, dlv: Int = 0, lives: Int = 5) {
        self.host = host; self.st = st; self.pr = pr; self.qs = qs; self.test = test; self.review = review
        self.title = title ?? st.n; self.drill = drill; self.dlv = dlv
        hearts = test != nil ? 1 : lives; maxHearts = lives
    }

    var q: Q { qs[min(n, qs.count - 1)] }
    var isTest: Bool { test != nil }
    var progress: Double { state == "end" ? 1 : Double(n) / Double(max(1, qs.count)) }

    static func lesson(_ h: LessonHost, _ i: Int, practice: Bool) -> LessonRun {
        let st = h.course.flat[i]; let pr = practice || h.rules.isDone(st)
        let r = LessonRun(host: h, st: st, pr: pr, qs: h.questions.buildLesson(st, pr))
        r.again = { [weak h] in h.map { lesson($0, i, practice: practice) } }; return r
    }
    static func unitTest(_ h: LessonHost, kind: String, key: String) -> LessonRun? {
        guard let u = h.course.unit(key), let last = u.st.last else { return nil }
        let units = kind == "unit" ? [u] : h.rules.jumpUnits(u)
        let r = LessonRun(host: h, st: last, pr: false, qs: h.questions.buildTest(units, kind == "unit" ? 15 : 20),
                          test: Test(kind: kind, u: u, units: units), title: kind == "unit" ? "Unit test: \(u.t)" : "Jump to \(u.t)")
        r.again = { [weak h] in h.flatMap { unitTest($0, kind: kind, key: key) } }; return r
    }
    static func drillName(_ c: String) -> String { c == "harakat" ? "Short vowels" : (Content.letterBy[c]?.nm ?? c) }
    /* letter or short-vowel practice at the next level not yet done */
    static func drill(_ h: LessonHost, _ c: String) -> LessonRun {
        let lv = min(h.rules.lmOf(c), h.rules.lmax - 1); let C = Drills.LVL[lv]
        let qs = c == "harakat" ? h.drills.vowelQs(lv) : h.drills.drillQs(c, lv)
        let r = LessonRun(host: h, st: h.course.flat[0], pr: true, qs: qs, title: c == "harakat" ? "Short vowels" : "Letter " + drillName(c),
                          drill: c, dlv: lv, lives: C.lives)
        r.again = { [weak h] in h.map { drill($0, c) } }; return r
    }
    /* re-weave loose threads: up to 8 words that are due, two questions each, no new-word cards */
    static func review(_ h: LessonHost) -> LessonRun? {
        let r = h.rules; let keys = Array(r.dueKeys().prefix(8)); if keys.isEmpty { return nil }
        let qs = keys.flatMap { k -> [Q] in
            guard let f = r.findRv(k) else { return [] }
            return Array((f.band.m == "az" ? h.questions.azQs(f.item, f.band) : h.questions.vq(f.item, f.band)).filter { $0.y == "mcq" }.shuffled().prefix(2))
        }
        let run = LessonRun(host: h, st: r.findRv(keys[0])!.band, pr: true, qs: qs.shuffled(), review: keys, title: "Loose threads")
        run.again = { [weak h] in h.flatMap { review($0) } }; return run
    }
    private static let PRAISE = ["Zain!", "Mumtaaz!", "Waayid zain!", "Tamaam!", "Shaatir!"]

    /* an answer: the option's key, or the built words */
    @discardableResult func check(_ answer: String) -> Bool { judge(answer == q.ans) }
    @discardableResult func check(words: [String]) -> Bool {
        judge(words.joined(separator: " ").lowercased() == q.ansList.joined(separator: " ").lowercased())
    }
    private func judge(_ r: Bool) -> Bool {
        let q = q
        right = r; state = "next"
        if r { ok += 1; praise = LessonRun.PRAISE.randomElement()! }
        else {
            mist += 1
            if !q.rk.isEmpty { host.rules.miss(q.rk); if review != nil { rbad.insert(q.rk) } }
            if test == nil {
                if !host.testLives { hearts -= 1 }
                if !q.again && hearts > 0 { var c = q; c.again = true; c.opts.shuffle(); c.bank.shuffle(); qs.append(c) }
            }
        }
        return r
    }
    /* a match round: a wrong pair is a mistake (no life lost); all matched counts as right, except in a test with a wrong pair */
    func matchMiss() { mist += 1 }
    func matched(hadError: Bool) { state = "next"; right = true; if !(isTest && hadError) { ok += 1 }; praise = "All pairs matched!" }
    func introSeen() { state = "next" }
    func next() {
        if hearts <= 0 { state = "fail"; return }
        if n + 1 >= qs.count { finish(); return }
        n += 1; state = "q"
    }

    private func streakNote(_ sk: Rules.StreakNews) -> String {
        if sk.saved > 1 { return "\(sk.saved) streak savers kept your streak going." }
        if sk.saved == 1 { return "A streak saver kept your streak going." }
        if sk.earned { return "Seven days in a row! You earned a streak saver." }
        return ""
    }
    private var streak: Int { Int(Mj.n(host.store["streak"])) }
    private func finish() {
        let r = host.rules
        if test != nil { finishTest(r) }
        else if let review {
            let fixed = review.filter { !rbad.contains($0) }
            for k in review { if rbad.contains(k) { r.miss(k) } else { r.rewoven(k) } }
            let gain = 5 + ok; r.addXp(gain); let sk = r.bumpStreak()
            host.save()
            end = End(title: "Loose threads", sub: "\(fixed.count) of \(review.count) woven back in", gain: gain, accuracy: acc(), streak: streak,
                      note: rbad.isEmpty ? "Every thread is back in your rug." : "The ones you missed come back in two days.", streakNote: streakNote(sk),
                      rewoven: review.compactMap { k in r.findRv(k).map { ($0.item.ar, $0.item.en.isEmpty ? $0.item.tr : $0.item.en, !rbad.contains(k)) } })
        } else if let drill {
            let earned = mist <= 1 ? 3 : mist <= 3 ? 2 : 1
            let gain = 5 + ok
            let b = r.lmOf(drill)
            let lvUp = b < r.lmax ? b : -1
            if b < r.lmax { r.setLm(drill, b + 1) }
            r.addXp(gain); let sk = r.bumpStreak()
            host.save()
            let now = r.lmOf(drill)
            let note: String
            if lvUp == r.lmax - 1 { note = "You have mastered this \(drill == "harakat" ? "skill" : "letter"). Mabrook!" }
            else if lvUp < 0 { note = "Already mastered. Practise any time to keep it sharp." }
            else { note = "Next time is level \(now + 1): \(Drills.LVL[min(now, 4)].nm.lowercased()). It will be a little harder." }
            end = End(title: "Practice done", sub: "You went over: \(title)", earned: earned, gain: gain, accuracy: acc(), streak: streak,
                      note: note, streakNote: streakNote(sk), lvUp: lvUp)
        } else {
            let earned = mist <= 1 ? 3 : mist <= 3 ? 2 : 1
            let gain = (pr ? 5 : 10) + ok
            let was = st.unit.st.allSatisfy { r.isDone($0) }
            r.addDone(st, earned)
            let unitNew = !was && st.unit.st.allSatisfy { r.isDone($0) } ? st.unit : nil
            r.addXp(gain); let sk = r.bumpStreak()
            host.save()
            end = End(title: pr ? "Practice done" : "Stage complete", sub: (pr ? "You went over" : "A new band for your rug") + ": " + st.n,
                      earned: earned, gain: gain, accuracy: acc(), streak: streak,
                      note: earned < 3 ? "Practise this band again any time to earn all three diamonds." : "Perfect run. Yalla, on to the next stage.",
                      streakNote: streakNote(sk), unitDone: unitNew)
        }
        state = "end"
    }
    private func acc() -> Int { let t = ok + mist; return t == 0 ? 100 : Int((Double(ok) * 100 / Double(t)).rounded()) }

    /* tests: score out of 100, 80 passes; a pass opens the next unit (a jump also marks the skipped bands as woven) */
    private func finishTest(_ r: Rules) {
        guard let test else { return }
        let kind = test.kind, u = test.u, units = test.units
        let pct = Int((Double(ok) * 100 / Double(max(1, qs.count))).rounded()); let pass = pct >= r.pass
        let all = host.course.units; let ui = all.firstIndex { $0 === u } ?? 0
        let nextU = kind == "unit" ? all.at(ui + 1) : u
        let before = kind == "unit" && r.testOk(u)
        if kind == "unit" { r.setTest(u, pct) }
        if kind == "jump" && pass { for x in units { r.setTest(x, pct); for s in x.st where !r.isDone(s) { r.addDone(s, 1) } } }
        let gain = pass ? (kind == "jump" ? 30 : 20) : 5
        r.addXp(gain); let sk = r.bumpStreak()
        host.save()
        let newLv = pass && nextU != nil && nextU!.lv != u.lv && kind == "unit"
        let lvName = Content.shared.levels.first { $0.id == nextU?.lv }?.nm ?? ""
        let msg: String
        if !pass { msg = "You need \(r.pass)% to pass. Go over the bands that felt hard, then retake the test whenever you like." }
        else if kind == "jump" { msg = "You jumped ahead. Unit \(u.li + 1), \(u.t), is open, and the bands before it count as woven." }
        else if before { msg = "You passed again. Nice and sharp." }
        else if newLv { msg = "Level \(nextU!.lv), \(lvName), is now open. Mabrook!" }
        else if let nu = nextU { msg = "Unit \(nu.li + 1), \(nu.t), is now open." }
        else { msg = "You have passed every unit test. Mabrook!" }
        end = End(title: pass ? "Test passed" : "Not quite yet", sub: title, gain: gain, accuracy: acc(), streak: streak,
                  note: msg, streakNote: streakNote(sk), pct: pct, pass: pass, ok: ok, of: qs.count, big: newLv || kind == "jump")
        state = "end"
    }

    /* "Can't listen now": listening questions are skipped for this lesson and the next hour; no life is lost */
    func dropListening() {
        host.listenOffUntil = Date().addingTimeInterval(3600)
        let skip = state == "q" && !q.lis.isEmpty
        qs = qs.enumerated().filter { i, x in i < n || (i == n && !skip) || x.lis.isEmpty }.map { $0.element }
        if skip { if n >= qs.count { finish() } else { state = "q" } }
    }
}

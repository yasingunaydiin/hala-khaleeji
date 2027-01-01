import Foundation
import UIKit
import FirebaseAuth
import FirebaseFirestore

/* The account side of the profile, in the same Firestore documents as the website:
   name, password and email changes and deleting the account (src/ui/accountEdit.js, src/account/session.js),
   weaving circles (src/account/circle.js), "Soon" votes, and when each learner joined. Same as Account.kt. */
enum Account {
    private static var db: Firestore { Firestore.firestore() }
    private static var me: User { Hala.shared.me! }

    static var hasPassword: Bool { Hala.shared.me?.providerData.contains { $0.providerID == "password" } == true }
    static var hasGoogle: Bool { Hala.shared.me?.providerData.contains { $0.providerID == "google.com" } == true }
    static var hasApple: Bool { Hala.shared.me?.providerData.contains { $0.providerID == "apple.com" } == true }

    static func setName(_ name: String) async throws {
        let r = me.createProfileChangeRequest(); r.displayName = name
        try await r.commitChanges()
        Hala.shared.nameChanged()
    }
    /* Firebase only allows these right after signing in, so each confirms who you are first */
    private static func reauth(_ cur: String) async throws {
        try await me.reauthenticate(with: EmailAuthProvider.credential(withEmail: me.email ?? "", password: cur))
    }
    static func changePassword(_ cur: String, _ new: String) async throws { try await reauth(cur); try await me.updatePassword(to: new) }
    static func changeEmail(_ cur: String, _ to: String) async throws { try await reauth(cur); try await me.sendEmailVerification(beforeUpdatingEmail: to) }
    static func sendReset() async throws { try await Auth.auth().sendPasswordReset(withEmail: me.email ?? "") }

    /* deletes everything stored for this learner, then the account itself (session.js deleteAccount).
       With a password, or a fresh Google or Apple credential for accounts without one. */
    static func delete(password: String?, credential: AuthCredential?) async throws {
        let u = me, uid = u.uid
        if let password { try await reauth(password) } else if let credential { try await u.reauthenticate(with: credential) }
        Hala.shared.deleting = true
        defer { Hala.shared.deleting = false }
        try await forgetMe(uid)
        for c in ["wants", "asks", "joined"] { try? await db.collection(c).document(uid).delete() }
        if let n = try? await db.collection("fixed").document(uid).collection("notes").getDocuments() {
            for d in n.documents { try? await d.reference.delete() }
        }
        try? await db.collection("dialects").document(uid).delete()
        try await db.collection("progress").document(uid).delete()
        try await u.delete()
        Hala.shared.forgetDevice(uid)
    }

    /* ---- "Soon" votes on levels not written yet: wants/{uid} = {lv: ['B1', ...], at} (src/account/wants.js) ---- */
    private static var wantsOf = "", wants: Set<String>?
    static func myWants(_ uid: String) async throws -> Set<String> {
        if wantsOf == uid, let w = wants { return w }
        let s = try await db.collection("wants").document(uid).getDocument()   /* throws if it can't be read: then nothing is saved over it */
        let lv = Set((s.get("lv") as? [String]) ?? [])
        wantsOf = uid; wants = lv; return lv
    }
    static func setWant(_ uid: String, _ id: String, _ on: Bool) async throws {
        var lv = try await myWants(uid); if on { lv.insert(id) } else { lv.remove(id) }
        let d = db.collection("wants").document(uid)
        if lv.isEmpty { try await d.delete() } else { try await d.setData(["lv": Array(lv).sorted(), "at": FieldValue.serverTimestamp()]) }
        wantsOf = uid; wants = lv
    }

    /* ---- when each learner made their account, for the admin's "new learners" counts: joined/{uid} = {made, at},
       written once at a sign-in, never changed (src/account/joined.js) ---- */
    static func noteJoined(_ u: User) async {
        var sent = Set(UserDefaults.standard.stringArray(forKey: "joined") ?? [])
        if sent.contains(u.uid) { return }
        let d = db.collection("joined").document(u.uid)
        do {
            if !(try await d.getDocument().exists) {
                let made = u.metadata.creationDate.map { Int64($0.timeIntervalSince1970 * 1000) } ?? Int64(Date().timeIntervalSince1970 * 1000)
                try await d.setData(["made": made, "at": FieldValue.serverTimestamp()])
            }
            sent.insert(u.uid); UserDefaults.standard.set(Array(sent), forKey: "joined")
        } catch {}
    }

    /* ---- weaving circles: codes/{code} -> uid, circles/{uid} = {code}, circles/{uid}/members/{friend}, profiles/{uid} ---- */
    static let MAXF = 50
    private static let ABC = Array("ABCDEFGHJKLMNPQRSTUVWXYZ23456789")   /* no 0/O or 1/I, easy to read out */
    private static func newCode() -> String { String((0..<8).map { _ in ABC[Int.random(in: 0..<32)] }) }
    static func clean(_ s: String) -> String { String(s.uppercased().filter { ("A"..."Z").contains($0) || ("0"..."9").contains($0) }) }
    static func pretty(_ c: String) -> String { c.count > 4 ? String(c.prefix(4)) + "-" + String(c.dropFirst(4)) : c }
    private static func cdoc(_ uid: String) -> DocumentReference { db.collection("circles").document(uid) }
    private static func mem(_ uid: String, _ f: String) -> DocumentReference { cdoc(uid).collection("members").document(f) }

    /* your invite code, made the first time you need it */
    static func myCode(_ uid: String) async throws -> String {
        let snap = try await cdoc(uid).getDocument()
        if let old = snap.get("code") as? String, !old.isEmpty { return old }
        for i in 0..<5 {
            let c = newCode(); let b = db.batch()
            b.setData(["uid": uid], forDocument: db.collection("codes").document(c)); b.setData(["code": c], forDocument: cdoc(uid))
            do { try await b.commit(); return c } catch { if i == 4 { throw error } }   /* taken: try another */
        }
        throw NSError(domain: "hala", code: 1)
    }
    struct Why: Error { let code: String }
    /* use a friend's code: returns their uid, or throws Why with a reason */
    static func addFriend(_ uid: String, _ raw: String) async throws -> String {
        let code = clean(raw)
        guard code.matches("^[A-HJ-NP-Z2-9]{8}$") else { throw Why(code: "bad") }
        let own = try await db.collection("codes").document(code).getDocument()
        guard own.exists else { throw Why(code: "none") }
        let f = own.get("uid") as? String ?? ""
        if f == uid { throw Why(code: "self") }
        if try await mem(uid, f).getDocument().exists { throw Why(code: "already") }
        if try await cdoc(uid).collection("members").getDocuments().count >= MAXF { throw Why(code: "full") }
        let b = db.batch(), at = FieldValue.serverTimestamp()
        b.setData(["code": code, "at": at], forDocument: mem(uid, f)); b.setData(["code": code, "at": at], forDocument: mem(f, uid))
        try await b.commit(); return f
    }
    static func removeFriend(_ uid: String, _ f: String) async throws {
        let b = db.batch(); b.deleteDocument(mem(uid, f)); b.deleteDocument(mem(f, uid)); try await b.commit()
    }

    struct Friend: Identifiable { let uid, name: String; let streak: Int; let last: String; let sav, xp: Int
        let done: [String: Int]; let hdr: String; let empty: Bool; var id: String { uid } }
    /* everyone in your circle with their card; people who removed you are tidied away */
    static func friends(_ uid: String) async throws -> [Friend] {
        let ms = try await cdoc(uid).collection("members").getDocuments()
        return await withTaskGroup(of: Friend?.self) { g in
            for d in ms.documents {
                g.addTask {
                    do {
                        let p = try await db.collection("profiles").document(d.documentID).getDocument()
                        guard p.exists else { return Friend(uid: d.documentID, name: "", streak: 0, last: "", sav: 0, xp: 0, done: [:], hdr: "", empty: true) }
                        func n(_ k: String) -> Int { (p.get(k) as? NSNumber)?.intValue ?? 0 }
                        let done = ((p.get("done") as? [String: Any]) ?? [:]).mapValues { ($0 as? NSNumber)?.intValue ?? 0 }
                        return Friend(uid: d.documentID, name: p.get("name") as? String ?? "", streak: n("streak"), last: p.get("last") as? String ?? "",
                                      sav: n("sav"), xp: n("xp"), done: done, hdr: p.get("hdr") as? String ?? "", empty: false)
                    } catch { try? await mem(uid, d.documentID).delete(); return nil }
                }
            }
            var out: [Friend] = []; for await f in g { if let f { out.append(f) } }
            return out.sorted { $0.name.lowercased() < $1.name.lowercased() }
        }
    }
    /* deleting your account: leave every friend's circle, and remove your code, circle and card */
    private static func forgetMe(_ uid: String) async throws {
        let ms = try await cdoc(uid).collection("members").getDocuments(); let snap = try await cdoc(uid).getDocument()
        let b = db.batch()
        for d in ms.documents { b.deleteDocument(mem(d.documentID, uid)); b.deleteDocument(d.reference) }
        if let c = snap.get("code") as? String, !c.isEmpty { b.deleteDocument(db.collection("codes").document(c)) }
        b.deleteDocument(cdoc(uid)); b.deleteDocument(db.collection("profiles").document(uid))
        try await b.commit()
    }
}

/* "Report a problem" from inside a lesson (src/lessons/report.js), saved to reports/{id} for the admin.
   One report per question: once sent, the button says "Reported ✓" on that question, in any lesson it comes up in,
   for two weeks. Kept on this device: {key: time sent}, key = the band and the question (without its number). */
enum Report {
    static let KINDS = [("audio", "The audio is wrong or missing"), ("answer", "My answer should have been accepted"),
                        ("content", "The question or answer has a mistake"), ("other", "Something else")]
    private static let KEEP: Double = 14 * 86_400_000
    private static func qText(_ q: Q) -> String { "\(q.y): \(q.p.isEmpty ? (q.item?.ar ?? "") : q.p) \(q.big.isEmpty ? q.lis : q.big)".trimmingCharacters(in: .whitespaces) }
    private static func key(_ run: LessonRun) -> String { guard run.n < run.qs.count else { return "" }; return run.st.id + "|" + qText(run.qs[run.n]) }
    private static var now: Double { Date().timeIntervalSince1970 * 1000 }
    private static func sent() -> [String: Double] {
        let m = (UserDefaults.standard.dictionary(forKey: "hala-reported") as? [String: Double]) ?? [:]
        return m.filter { now - $0.value <= KEEP }
    }
    static func reported(_ run: LessonRun) -> Bool { let k = key(run); return !k.isEmpty && sent()[k] != nil }

    /* picked: what the learner chose, if anything */
    @MainActor static func send(_ run: LessonRun, kind: String, note: String, picked: String) async throws {
        let q = run.n < run.qs.count ? run.qs[run.n] : nil
        func cut(_ v: String, _ n: Int) -> String { String(v.prefix(n)) }
        let dev = UIDevice.current
        let d: [String: Any] = [
            "uid": Hala.shared.me?.uid ?? "", "kind": cut(kind, 40), "note": cut(note.trimmingCharacters(in: .whitespacesAndNewlines), 1000),
            "lesson": cut(run.st.n + " (" + run.st.id + ")", 200), "question": cut("#\(run.n + 1) \(q.map(qText) ?? "")", 500),
            "answer": cut(q.map { $0.show.isEmpty ? $0.ans : $0.show } ?? "", 300), "picked": cut(picked, 300),
            "page": cut("Hala iOS app · \(dev.model) · \(dev.systemName) \(dev.systemVersion)", 300),
            "at": FieldValue.serverTimestamp()]
        _ = try await Firestore.firestore().collection("reports").addDocument(data: d)
        let k = key(run)
        if !k.isEmpty { var m = sent(); m[k] = now; UserDefaults.standard.set(m, forKey: "hala-reported") }
    }
}

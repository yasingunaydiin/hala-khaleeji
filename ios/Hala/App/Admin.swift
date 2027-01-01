import Foundation
import FirebaseFirestore

/* What only the admin can read (src/account/admin.js): everyone's saved progress, "Soon" votes, home screen asks,
   account dates and tagged-link visits, turned into totals (Stats, src/core/stats.js), and the problem reports from
   lessons. firestore.rules allows these reads for the admin's user id only. Same as Admin.kt. */
enum Admin {
    static let UID = "IsOW7gxWOzbLwftw9asEIxqu5h22"   /* admin in src/config.js; firestore.rules has the same id */
    /* debug builds only: launching with -admin YES shows the tab while signed out, to check its layout */
    static var preview = false
    static func isAdmin(_ uid: String?) -> Bool { uid == UID || preview }
    private static var db: Firestore { Firestore.firestore() }

    struct Data { let states: [JSON]; let votes: [[String]]; let asks: [[String: Any]]; let made: [Double]; let visits, signups: [String] }
    /* everyone's progress (with their dialect copy added), votes, asks and where they came from, leaving out the admin's own */
    static func data() async throws -> Data {
        async let p = db.collection("progress").getDocuments()
        async let w = db.collection("wants").getDocuments()
        async let a = db.collection("asks").getDocuments()
        /* these are extra: if they can't be read, the rest still shows */
        async let j = try? db.collection("joined").getDocuments()
        async let dd = try? db.collection("dialects").getDocuments()
        async let vv = try? db.collection("visits").getDocuments()
        var dia: [String: JSON] = [:]
        for d in await dd?.documents ?? [] { dia[d.documentID] = Cloud.toJson(d.data()) }
        let states = try await p.documents.filter { $0.documentID != UID }.compactMap { d -> JSON? in
            guard let s = d.get("state").map(Cloud.toJson), s.isObject else { return nil }
            return Merge.withDial(s, dia[d.documentID])
        }
        let votes = try await w.documents.filter { $0.documentID != UID }.map { ($0.get("lv") as? [String]) ?? [] }
        let asks = try await a.documents.filter { $0.documentID != UID }.map { $0.data() }
        let js = await j?.documents.filter { $0.documentID != UID } ?? []
        let made = js.compactMap { ($0.get("made") as? NSNumber)?.doubleValue }.filter { $0 > 0 }
        let signups = js.compactMap { $0.get("src") as? String }.filter { !$0.isEmpty }
        let visits = await vv?.documents.compactMap { $0.get("src") as? String }.filter { !$0.isEmpty } ?? []
        return Data(states: states, votes: votes, asks: asks, made: made, visits: visits, signups: signups)
    }

    struct Asks { let tapped, accepted, dismissed, home, ios, android, either: Int }
    static func askTally(_ docs: [[String: Any]]) -> Asks {
        func app(_ d: [String: Any]) -> [String] { (d["app"] as? [String]) ?? [] }
        func truthy(_ v: Any?) -> Bool {
            guard let v, !(v is NSNull) else { return false }
            if let s = v as? String { return !s.isEmpty }
            if let n = v as? NSNumber { return n.doubleValue != 0 }
            return true
        }
        return Asks(tapped: docs.filter { truthy($0["add"]) }.count, accepted: docs.filter { $0["add"] as? String == "accepted" }.count,
                    dismissed: docs.filter { $0["add"] as? String == "dismissed" }.count, home: docs.filter { truthy($0["home"]) }.count,
                    ios: docs.filter { app($0).contains("ios") }.count, android: docs.filter { app($0).contains("android") }.count,
                    either: docs.filter { !app($0).isEmpty }.count)
    }

    /* the learner milestone everyone sees (milestones.js noteMilestone): the hundred reached, if higher than the saved one */
    static func noteMilestone(_ count: Int) async {
        let n = count / 100 * 100; if n <= 100 { return }
        let d = db.collection("milestones").document("learners")
        guard let cur = try? await d.getDocument() else { return }
        if ((cur.get("n") as? NSNumber)?.intValue ?? 0) >= n { return }
        try? await d.setData(["n": n, "at": FieldValue.serverTimestamp()])
    }

    /* ---- problem reports, newest first; Done deletes one and tells a signed-in reporter it's fixed ---- */
    struct Rep: Identifiable { let id, kind, note, lesson, question, answer, picked, uid: String; let at: Date? }
    static func reports(_ n: Int = 50) async throws -> [Rep] {
        let q = try await db.collection("reports").order(by: "at", descending: true).limit(to: n).getDocuments()
        /* read loosely, like the website: a field of another type shows as text rather than failing the whole list */
        func str(_ d: QueryDocumentSnapshot, _ k: String) -> String { d.get(k).map { ($0 as? String) ?? "\($0)" } ?? "" }
        return q.documents.map { d in Rep(id: d.documentID, kind: str(d, "kind"), note: str(d, "note"), lesson: str(d, "lesson"),
                                          question: str(d, "question"), answer: str(d, "answer"), picked: str(d, "picked"),
                                          uid: str(d, "uid"), at: (d.get("at") as? Timestamp)?.dateValue()) }
    }
    static func reportDone(_ r: Rep) async throws {
        /* the "Fixed, thank you!" note (fixed.js); never blocks Done */
        if !r.uid.isEmpty {
            try? await db.collection("fixed").document(r.uid).collection("notes").document(r.id)
                .setData(["lesson": String(r.lesson.prefix(200)), "at": FieldValue.serverTimestamp()])
        }
        try await db.collection("reports").document(r.id).delete()
    }
}

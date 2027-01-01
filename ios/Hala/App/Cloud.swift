import Foundation
import FirebaseFirestore

/* The cloud copy of a learner's progress, in the same documents the website uses:
   progress/{uid} = {state, updatedAt}, dialects/{uid} = {dial, dlt, dl, updatedAt}, profiles/{uid} = the card friends see.
   Saving reads the cloud copy and merges it in first (Merge.merge, the website's rules), so progress made on the
   website or another phone in the meantime is never written over. Same as Cloud.kt in the Android app. */
final class Cloud {
    struct Loaded { let progress: JSON?; let dialects: JSON?; let ok: Bool }
    let db: Firestore
    init(db: Firestore) { self.db = db }

    private func progDoc(_ uid: String) -> DocumentReference { db.collection("progress").document(uid) }
    private func dialDoc(_ uid: String) -> DocumentReference { db.collection("dialects").document(uid) }

    /* both documents at once; ok is false if progress couldn't be read (then nothing must be saved over it) */
    func load(_ uid: String) async -> Loaded {
        async let p = try? progDoc(uid).getDocument()
        async let d = try? dialDoc(uid).getDocument()
        let ps = await p, ds = await d
        let prog = ps.flatMap { $0.exists ? $0.get("state").map(Cloud.toJson) : nil }.flatMap { $0.isObject ? $0 : nil }
        let dia = ds.flatMap { $0.exists ? $0.data().map { Cloud.toJson($0) } : nil }.flatMap { $0.isObject ? $0 : nil }
        return Loaded(progress: prog, dialects: dia, ok: ps != nil)
    }

    /* saves a state: merged with the cloud copy in one transaction; returns what was saved (the device takes it on) */
    func save(_ uid: String, _ local: JSON, removedRv: Set<String>) async throws -> JSON {
        let ref = progDoc(uid)
        let result = try await db.runTransaction { tx, errp -> Any? in
            let snap: DocumentSnapshot
            do { snap = try tx.getDocument(ref) } catch let e as NSError { errp?.pointee = e; return nil }
            let cloud = snap.exists ? snap.get("state").map(Cloud.toJson).flatMap { $0.isObject ? $0 : nil } : nil
            var out = cloud.map { Merge.merge(local, $0) } ?? local
            if cloud != nil && !removedRv.isEmpty { out = Cloud.dropRv(out, removedRv) }
            tx.setData(["state": Cloud.toFirestore(out) ?? [:], "updatedAt": FieldValue.serverTimestamp()], forDocument: ref)
            return out.text
        }
        guard let text = result as? String, let saved = try? JSON.parse(text) else { return local }
        /* the dialect copy (an older website tab saving progress/{uid} drops these fields; this keeps them) */
        if Js.truthy(saved["dlt"]) || !(saved["dl"]?.o.isEmpty ?? true) { try? await writeDial(uid, saved) }
        return saved
    }
    private func writeDial(_ uid: String, _ st: JSON) async throws {
        let dp = Merge.dialPart(st)
        try await dialDoc(uid).setData(["dial": Merge.okDial(dp["dial"]), "dlt": Cloud.toFirestore(dp["dlt"]!) ?? 0,
                                        "dl": Cloud.toFirestore(dp["dl"]!) ?? [:], "updatedAt": FieldValue.serverTimestamp()])
    }

    /* Reset progress: both documents written over with a fresh state, never merged */
    func overwrite(_ uid: String, _ st: JSON) async throws {
        try await progDoc(uid).setData(["state": Cloud.toFirestore(st) ?? [:], "updatedAt": FieldValue.serverTimestamp()])
        try await writeDial(uid, st)
    }

    /* threads woven back in on this device stay gone, even if the cloud copy still had them */
    static func dropRv(_ st: JSON, _ gone: Set<String>) -> JSON {
        func clean(_ rv: JSON?) -> JSON { .object((rv?.obj ?? [:]).filter { !gone.contains($0.key) }) }
        var o = st
        o["rv"] = clean(st["rv"])
        if let dl = st["dl"]?.obj {
            o["dl"] = .object(dl.mapValues { r in guard r.isObject else { return r }; var x = r; x["rv"] = clean(r["rv"]); return x })
        }
        return o
    }

    /* the card friends in a weaving circle see (circle.js publish): whole numbers, as the rules ask */
    func publish(_ uid: String, name: String, _ st: JSON, _ doneView: [String: Int]) async {
        func int(_ k: String) -> Int64 { let d = Js.num(st[k]); return d.isNaN ? 0 : Js.sat(d) }
        let sav: Int64 = st["sav"] == nil || st["sav"] == .null ? 0 : int("sav")
        try? await db.collection("profiles").document(uid).setData([
            "name": String(name.prefix(60)), "streak": int("streak"), "last": Js.truthy(st["last"]) ? Js.str(st["last"]) : "",
            "sav": sav, "xp": int("xp"), "done": doneView.mapValues { Int64($0) }, "hdr": st["hdr"]?.str ?? "",
            "updatedAt": FieldValue.serverTimestamp()])
    }

    /* Firestore values -> JSON */
    static func toJson(_ v: Any) -> JSON {
        switch v {
        case is NSNull: return .null
        case let s as String: return .string(s)
        case let n as NSNumber:
            if CFGetTypeID(n) == CFBooleanGetTypeID() { return .bool(n.boolValue) }
            return .number(n.doubleValue)
        case let t as Timestamp: return .number((t.dateValue().timeIntervalSince1970 * 1000).rounded())
        case let m as [String: Any]: return .object(m.mapValues { toJson($0) })
        case let a as [Any]: return .array(a.map { toJson($0) })
        default: return .string("\(v)")
        }
    }
    /* JSON -> Firestore values: whole numbers as integers, like the website's writes */
    static func toFirestore(_ e: JSON) -> Any? {
        switch e {
        case .null: return NSNull()
        case .bool(let b): return b
        case .string(let s): return s
        case .number(let d): return d.isFinite && d == d.rounded() && abs(d) < 9e15 ? Int64(d) as Any : d
        case .array(let a): return a.map { toFirestore($0) ?? NSNull() }
        case .object(let o): return o.mapValues { toFirestore($0) ?? NSNull() }
        }
    }
}

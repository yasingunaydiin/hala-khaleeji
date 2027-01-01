import Foundation

/* The learner's saved progress, kept the way the website keeps it (src/core/store.js), so the same JSON goes
   to and from progress/{uid} in the cloud. Same as Store.kt in the Android app. */

/* calendar days as the website writes them: "2026-12-8", no leading zeros (src/core/util.js) */
enum Days {
    static var cal: Calendar { Calendar.current }
    static func ds(_ d: Date) -> String { let c = cal.dateComponents([.year, .month, .day], from: d); return "\(c.year!)-\(c.month!)-\(c.day!)" }
    static func today() -> String { ds(Date()) }
    static func plus(_ n: Int) -> String { ds(cal.date(byAdding: .day, value: n, to: Date())!) }
    static func dv(_ x: JSON?) -> Int64 { Js.dv(x) }
    static func dv(_ s: String) -> Int64 { Js.dv(.string(s)) }
    static func between(_ a: String, _ b: String) -> Int64 { dv(b) - dv(a) }
    /* a day as days since 1970, for a local date */
    static func epochDay(_ d: Date) -> Int64 { dv(ds(d)) }
}

/* helpers for values in the state: `+x||0`, text, truthiness */
enum Mj {
    static func n(_ v: JSON?) -> Double { Merge.num0(v) }
    static func s(_ v: JSON?) -> String { guard let v else { return "" }; if case .string(let s) = v { return s }; return Js.str(v) }
    static func truthy(_ v: JSON?) -> Bool { Js.truthy(v) }
}

final class Store {
    static let KEY = "hala-khaleeji-v1"
    static let GOAL = 30
    /* course lines that were rewritten: loose threads saved under the old words move to the new ones (store.js) */
    static let RENAMED = ["ما في": "ماكو"]
    static let RENAMED_DL: [String: [String: String]] = ["sa": [
        "واجد": "مرة", "أنا واجد زين": "أنا مرة زين", "واجد حلو": "مرة حلو", "واجد غالي": "مرة غالي",
        "قريب واجد": "قريب مرة", "لا، قريب واجد": "لا، قريب مرة", "حر واجد!": "حر مرة!",
        "الصيف هنا واجد حار": "الصيف هنا مرة حار", "لا والله، أكله واجد حار": "لا والله، أكله مرة حار",
        "في الصيف الظهر واجد حار": "في الصيف الظهر مرة حار",
        "شلونك؟": "كيفَك؟", "شلونچ؟": "كيفِك؟", "وانت شلونك؟": "وانت كيفك؟", "شلون الأهل؟": "كيف الأهل؟",
        "شلون كانت الطلعة؟": "كيف كانت الطلعة؟", "شلونك الحين؟": "كيفك الحين؟"]]

    private let dir: URL
    /* where this device keeps a copy: "hala-khaleeji-v1" for a guest, "hala-khaleeji-v1:<uid>" for a learner */
    var localKey = KEY
    private(set) var s: JSON = Merge.blank()

    init(dir: URL) {
        self.dir = dir
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
    }

    private func file(_ k: String) -> URL { dir.appendingPathComponent(k.replacingOccurrences(of: ":", with: "_") + ".json") }
    /* a saved copy, or nil (the website's readLocal: only a copy with "done" counts) */
    func readLocal(_ k: String) -> JSON? {
        guard let d = try? Data(contentsOf: file(k)), let j = try? JSON.parse(d), j.isObject, Js.truthy(j["done"]) else { return nil }
        return j
    }
    func removeLocal(_ k: String) { try? FileManager.default.removeItem(at: file(k)) }

    /* write this device's copy; the cloud copy is the caller's. Written whole, then swapped in, so a crash never
       leaves half a file. */
    func saveLocal() { try? s.data().write(to: file(localKey), options: .atomic) }

    /* setS in store.js: a state becomes the current one */
    func set(_ v: JSON) {
        var st = v.isObject ? v : Merge.blank()
        st["dial"] = .string(Merge.okDial(st["dial"]))
        if !(st["dl"]?.isObject ?? false) { st["dl"] = .empty }
        st["rv"] = Store.renameRv(st["rv"], Store.RENAMED)
        for (d, map) in Store.RENAMED_DL where st[path: ["dl", d]]?.isObject == true {
            if let rv = st[path: ["dl", d, "rv"]] { st[path: ["dl", d, "rv"]] = Store.renameRv(rv, map) }
        }
        s = st
        dialVoice()
    }
    private static func renameRv(_ rv0: JSON?, _ map: [String: String]) -> JSON? {
        guard var rv = rv0?.obj else { return rv0 }
        for k in Array(rv.keys) {
            let i = k.jsIndex(of: "~"); guard i >= 0, let n = map[k.jsDrop(i + 1)] else { continue }
            let nk = k.jsTake(i + 1) + n
            if !Js.truthy(rv[nk]) { rv[nk] = rv[k] }
            rv[k] = nil
        }
        return .object(rv)
    }
    /* once a dialect is chosen, the voice is always from its country; only man or woman is the learner's choice */
    func dialVoice() {
        if Mj.truthy(s["dlt"]) {
            let parts = Mj.s(s["vc"]).components(separatedBy: "-")
            let sx = parts.count > 1 && parts[1] == "f" ? "f" : "m"
            s["vc"] = .string(dial + "-" + sx)
        }
    }

    var dial: String { let d = Mj.s(s["dial"]); return Merge.DIALECTS.contains(d) ? d : Merge.BASE }
    var dialChosen: Bool { Mj.truthy(s["dlt"]) }
    var voice: String { let v = Mj.s(s["vc"]); return v.isEmpty ? "kw-m" : v }

    /* rec in store.js: where a unit's progress is kept in the dialect being learned (done, tests and rv) */
    func recPath(shared: Bool) -> [String] { dial == Merge.BASE || shared ? [] : ["dl", dial] }

    /* reading and writing a field of the state */
    subscript(_ k: String) -> JSON? { get { s[k] } set { s[k] = newValue } }
    subscript(path p: [String]) -> JSON? { get { s[path: p] } set { s[path: p] = newValue } }
}

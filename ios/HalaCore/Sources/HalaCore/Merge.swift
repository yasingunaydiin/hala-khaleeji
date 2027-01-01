import Foundation

/* Merging two copies of a learner's saved progress, exactly as the website does (src/core/merge.js).
   It works on the saved JSON as it is, with JavaScript's rules for odd values (numbers saved as text,
   missing fields), so every result matches the website's. test/sync-cases.json checks this (HalaCheck).
   Change merge.js, Merge.kt and this file together, then run: node tools/sync-cases.js, and the checks. */
enum Merge {
    static let DIALECTS: Set<String> = ["kw", "bh", "qa", "ae", "om", "sa"]
    static let BASE = "kw"

    static func okDial(_ d: JSON?) -> String {
        guard let s = d?.str else { return BASE }
        return DIALECTS.contains(s) ? s : BASE
    }

    static func blank() -> JSON {
        .object(["xp": .number(0), "streak": .number(0), "last": .string(""), "day": .string(""), "dx": .number(0),
                 "done": .empty, "hdr": .string(""), "lm": .empty, "tests": .empty, "goal": .number(0), "sav": .number(1),
                 "svd": .string(""), "rv": .empty, "vc": .string(""), "vct": .number(0), "dial": .string(BASE), "dlt": .number(0),
                 "dl": .empty])
    }

    private static func obj(_ e: JSON?) -> [String: JSON] { e?.obj ?? [:] }
    /* Object.assign(blank(), x): x's own fields over the blank ones */
    private static func withBlank(_ x: JSON?) -> [String: JSON] { blank().o.merging(obj(x)) { _, n in n } }
    /* `+x||0` */
    static func num0(_ e: JSON?) -> Double { let d = Js.num(e); return d.isNaN ? 0 : d }

    /* best of two: for every key of b, the larger number; keys only in a stay as they are */
    static func maxMap(_ a: JSON?, _ b: JSON?) -> JSON {
        var o = obj(a)
        for (k, v) in obj(b) { o[k] = .number(max(num0(o[k]), num0(v))) }
        return .object(o)
    }

    /* loose threads: keep every one; if both copies have it, the one further from being re-woven */
    static func rvMerge(_ a: JSON?, _ b: JSON?) -> JSON {
        var o = obj(a)
        for (k, y) in obj(b) {
            let x = o[k]
            let ys = Js.prop(y, "s"), xs = Js.prop(x, "s")
            let takeY = !Js.truthy(x) || Js.less(ys, xs) ||
                (Js.strictEq(ys, xs) && Js.dv(Js.prop(y, "d")) < Js.dv(Js.prop(x, "d")))
            o[k] = takeY ? y : x!
        }
        return .object(o)
    }

    static func recMerge(_ a: JSON?, _ b: JSON?) -> JSON {
        .object(["done": maxMap(Js.prop(a, "done"), Js.prop(b, "done")),
                 "tests": maxMap(Js.prop(a, "tests"), Js.prop(b, "tests")),
                 "rv": rvMerge(Js.prop(a, "rv"), Js.prop(b, "rv"))])
    }

    static func merge(_ a0: JSON?, _ b0: JSON?) -> JSON {
        let a = withBlank(a0), b = withBlank(b0)
        var o: [String: JSON] = [:]
        o["done"] = maxMap(a["done"], b["done"])
        o["xp"] = .number(max(num0(a["xp"]), num0(b["xp"])))
        let s = Js.dv(a["last"]) >= Js.dv(b["last"]) ? a : b
        o["last"] = s["last"]
        o["streak"] = s["streak"]
        o["sav"] = (s["sav"] == nil || s["sav"] == .null) ? .number(1) : s["sav"]
        o["svd"] = Js.truthy(s["svd"]) ? s["svd"] : .string("")
        o["goal"] = .number([s["goal"], a["goal"], b["goal"]].map { num0($0) }.first { $0 != 0 } ?? 0)
        if Js.strictEq(a["day"], b["day"]) {
            o["day"] = a["day"]
            o["dx"] = .number(max(num0(a["dx"]), num0(b["dx"])))
        } else {
            let t = Js.dv(a["day"]) > Js.dv(b["day"]) ? a : b
            o["day"] = t["day"]; o["dx"] = t["dx"]
        }
        o["hdr"] = [a["hdr"], b["hdr"]].first { Js.truthy($0) } ?? .string("")
        do {
            let v = num0(b["vct"]) > num0(a["vct"]) ? b : a
            o["vc"] = Js.truthy(v["vc"]) ? v["vc"] : .string("")
            o["vct"] = .number(num0(v["vct"]))
        }
        do {
            let v = num0(b["dlt"]) > num0(a["dlt"]) ? b : a
            o["dial"] = .string(okDial(v["dial"]))
            o["dlt"] = .number(num0(v["dlt"]))
        }
        o["lm"] = maxMap(a["lm"], b["lm"])
        o["tests"] = maxMap(a["tests"], b["tests"])
        o["rv"] = rvMerge(a["rv"], b["rv"])
        let adl = obj(a["dl"]), bdl = obj(b["dl"])
        var dl: [String: JSON] = [:]
        for d in Set(adl.keys).union(bdl.keys) { dl[d] = recMerge(adl[d], bdl[d]) }
        o["dl"] = .object(dl)
        return .object(o)
    }

    /* the dialect fields only (dialects/{uid} in the cloud) */
    static func dialPart(_ st: JSON?) -> JSON {
        var o: [String: JSON] = [:]
        if let d = Js.prop(st, "dial") { o["dial"] = d }
        o["dlt"] = .number(num0(Js.prop(st, "dlt")))
        let dl = Js.prop(st, "dl")
        o["dl"] = Js.truthy(dl) ? dl! : .empty
        return .object(o)
    }

    /* adds a dialects/{uid} copy back into a state */
    static func withDial(_ st: JSON, _ p: JSON?) -> JSON {
        if !Js.truthy(p) { return st }
        var o = st.o
        if num0(Js.prop(p, "dlt")) > num0(o["dlt"]) {
            o["dial"] = .string(okDial(Js.prop(p, "dial")))
            o["dlt"] = .number(Js.num(Js.prop(p, "dlt")))
        }
        var dl = obj(o["dl"])
        for (d, v) in obj(Js.prop(p, "dl")) { dl[d] = recMerge(dl[d], v) }
        o["dl"] = .object(dl)
        return .object(o)
    }
}

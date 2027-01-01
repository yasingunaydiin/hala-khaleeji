import Foundation

/* The admin's totals (src/core/stats.js), worked out from everyone's saved progress. test/stats-cases.json holds the
   website's numbers for 409 states, and HalaCheck makes sure these give the same. */
enum Stats {
    struct Furthest: Equatable { let lv, t: String; let n: Int }
    struct BandN { let n: String; let done: Int }
    struct UnitN { let lv, t: String; let started, woven, test: Int; let bands: [BandN] }
    struct Totals {
        let n, started, active1, active7, active30, streak3, medXP, maxXP, medBands, bandsTotal: Int
        let furthest: [Furthest]; let units: [UnitN]; let side: [BandN]; let sideStarted: Int
        let goals, voices, dialects: [(String, Int)]
        let noDialect, twoDialects, looseMed: Int
    }

    static func median(_ a: [Int]) -> Int { a.isEmpty ? 0 : a.sorted()[a.count / 2] }
    private static func num(_ e: JSON?) -> Double { Merge.num0(e) }
    private static func obj(_ e: JSON?) -> [String: JSON] { e?.obj ?? [:] }
    /* counted, most first; ties keep the order they were first seen in */
    static func tally(_ xs: [String]) -> [(String, Int)] {
        var order: [String] = [], c: [String: Int] = [:]
        for x in xs { if c[x] == nil { order.append(x) }; c[x, default: 0] += 1 }
        return order.enumerated().sorted { (c[$0.element]!, -$0.offset) > (c[$1.element]!, -$1.offset) }.map { ($0.element, c[$0.element]!) }
    }

    static func totals(_ L: [JSON], course: Course, pass: Int, today: Int64) -> Totals {
        let flat = course.flat, units = course.units
        func daysAgo(_ x: JSON?) -> Int64 { Js.truthy(x) ? today - Js.dv(x) : Int64.max }
        /* a band or test counts if it is done in any dialect: the fields at the top, or one of dl */
        func recs(_ s: JSON) -> [[String: JSON]] { [obj(s)] + obj(s["dl"]).values.map { obj($0) } }
        func did(_ s: JSON, _ b: Band) -> Bool { recs(s).contains { num(obj($0["done"])[b.id]) > 0 } }
        func passed(_ s: JSON, _ u: CourseUnit) -> Bool { recs(s).contains { num(obj($0["tests"])[u.key]) >= Double(pass) } }
        func nDone(_ s: JSON) -> Int { flat.filter { did(s, $0) }.count }
        let started = L.filter { nDone($0) > 0 }
        let main = flat.filter { !$0.unit.isFree }, mainU = units.filter { !$0.isFree }
        /* each learner's furthest finished band in the main course, counted by unit (nil: only side trips) */
        var far: [ObjectIdentifier: Int] = [:]; var onlySide = 0
        for s in started {
            var u: CourseUnit? = nil
            for b in main where did(s, b) { u = b.unit }
            if let u { far[ObjectIdentifier(u), default: 0] += 1 } else { onlySide += 1 }
        }
        let count = { (f: (JSON) -> Bool) in L.filter(f).count }
        return Totals(
            n: L.count, started: started.count,
            active1: count { daysAgo($0["last"]) <= 1 }, active7: count { daysAgo($0["last"]) <= 7 }, active30: count { daysAgo($0["last"]) <= 30 },
            streak3: count { num($0["streak"]) >= 3 && daysAgo($0["last"]) <= 1 },
            medXP: median(started.map { Int(num($0["xp"])) }), maxXP: max(0, L.map { Int(num($0["xp"])) }.max() ?? 0),
            medBands: median(started.map(nDone)), bandsTotal: flat.count,
            furthest: mainU.compactMap { u in far[ObjectIdentifier(u)].map { Furthest(lv: u.lv, t: u.t, n: $0) } }
                + (onlySide > 0 ? [Furthest(lv: "", t: "Only side trips", n: onlySide)] : []),
            units: mainU.map { u in UnitN(lv: u.lv, t: u.t, started: count { s in u.st.contains { did(s, $0) } },
                                          woven: count { s in u.st.allSatisfy { did(s, $0) } }, test: count { passed($0, u) },
                                          bands: u.st.map { b in BandN(n: b.n, done: count { did($0, b) }) }) },
            side: flat.filter { $0.unit.isFree }.map { b in BandN(n: b.n, done: count { did($0, b) }) },
            sideStarted: count { s in flat.contains { $0.unit.isFree && did(s, $0) } },
            goals: tally(L.map { let g = Int(num($0["goal"])); return "\(g != 0 ? g : 30) XP" }),
            voices: tally(L.map { Js.truthy($0["vc"]) ? Js.str($0["vc"]) : "kw-m" }),
            dialects: tally(L.filter { num($0["dlt"]) != 0 }.map { Js.truthy($0["dial"]) ? Js.str($0["dial"]) : "kw" }),
            noDialect: count { num($0["dlt"]) == 0 },
            twoDialects: count { s in obj(s["dl"]).values.contains { !obj(obj($0)["done"]).isEmpty } },
            looseMed: median(L.map { s in recs(s).reduce(0) { $0 + obj($1["rv"]).count } }))
    }

    /* votes counted by level */
    static func wantTally(_ lists: [[String]]) -> [String: Int] { lists.flatMap { $0 }.reduce(into: [:]) { $0[$1, default: 0] += 1 } }

    struct Day { let d: Date; let n: Int }
    struct Joins { let total, today, yesterday, week, month: Int; let days: [Day] }
    /* new learners: account creation times (ms) counted by local day; days: the last n days, oldest first */
    static func joinTally(_ made: [Double], n: Int = 14, today: Date = Date()) -> Joins {
        let t0 = Days.epochDay(today)
        let days = made.map { Days.epochDay(Date(timeIntervalSince1970: $0 / 1000)) }
        var c: [Int64: Int] = [:]; for d in days { c[d, default: 0] += 1 }
        func since(_ k: Int64) -> Int { days.filter { $0 >= t0 - k }.count }
        return Joins(total: made.count, today: c[t0] ?? 0, yesterday: c[t0 - 1] ?? 0, week: since(6), month: since(29),
                     days: (0..<n).map { i in let d = t0 - Int64(n - 1 - i)
                         return Day(d: Days.cal.date(byAdding: .day, value: -(n - 1 - i), to: today)!, n: c[d] ?? 0) })
    }
    struct Source { let src: String; let visits, signups: Int }
    static func sourceTally(_ visits: [String], _ signups: [String]) -> [Source] {
        let v = wantTally([visits]), j = wantTally([signups])
        return Set(v.keys).union(j.keys).map { Source(src: $0, visits: v[$0] ?? 0, signups: j[$0] ?? 0) }
            .sorted { ($0.visits, $0.signups, $1.src) > ($1.visits, $1.signups, $0.src) }
    }
    /* how a source is named (sources.js) */
    private static let NAMES = ["cafe/qr": "QR cards", "instagram/social": "Instagram"]
    static func sourceName(_ s: String) -> String {
        let p = s.components(separatedBy: "/")
        guard let n = NAMES[(p.at(0) ?? "") + "/" + (p.at(1) ?? "")] else { return s }
        return n + (p.count > 2 ? " · " + p.dropFirst(2).joined(separator: "/") : "")
    }
}

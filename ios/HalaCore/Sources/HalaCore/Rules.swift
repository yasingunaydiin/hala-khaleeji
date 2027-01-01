import Foundation

/* What is done, open, next, and streaks and loose threads: src/core/progress.js and src/core/review.js. */
final class Rules {
    private let store: Store
    let course: Course
    private let onRemoved: (String) -> Void
    init(store: Store, course: Course, onRemoved: @escaping (String) -> Void = { _ in }) {
        self.store = store; self.course = course; self.onRemoved = onRemoved
    }
    private var s: JSON { store.s }
    var pass: Int { Content.shared.pass }
    var lmax: Int { Content.shared.lmax }

    func rec(_ u: CourseUnit?) -> [String] { store.recPath(shared: u?.isShared == true) }
    private func val(_ u: CourseUnit?, _ field: String, _ k: String) -> JSON? { store[path: rec(u) + [field, k]] }
    func stars(_ b: Band) -> Int { Int(Mj.n(val(b.unit, "done", b.id))) }
    func isDone(_ b: Band) -> Bool { Mj.n(val(b.unit, "done", b.id)) != 0 }   /* !!(+done[id]||0) */
    /* the best test score, or nil before the first try */
    func testBest(_ u: CourseUnit) -> Int? { val(u, "tests", u.key).map { Int(Mj.n($0)) } }
    func testOk(_ u: CourseUnit) -> Bool { Mj.n(val(u, "tests", u.key)) >= Double(pass) }

    private var units: [CourseUnit] { course.units }
    private var flat: [Band] { course.flat }
    /* free units are side trips: the unit before a unit is the last one that isn't free */
    func prevUnit(_ u: CourseUnit) -> CourseUnit? {
        guard let i = units.firstIndex(where: { $0 === u }) else { return nil }
        return units[..<i].last { !$0.isFree }
    }
    func unitOpen(_ u: CourseUnit) -> Bool { let p = prevUnit(u); return p == nil || u.isFree || testOk(p!) || u.st.contains { isDone($0) } }
    func unlocked(_ i: Int) -> Bool { let b = flat[i]; return b.si == 0 ? unitOpen(b.unit) : (b.unit.isFree || isDone(flat[i - 1])) }
    func testOpen(_ u: CourseUnit) -> Bool { u.st.allSatisfy { isDone($0) } || testBest(u) != nil }

    enum Next { case band(Int, CourseUnit), test(CourseUnit)
        var u: CourseUnit { switch self { case .band(_, let u), .test(let u): return u } }
    }
    /* what to do next: the first band not yet woven, or a unit test still to pass */
    func nextStep() -> Next? {
        for u in units {
            if u.isFree && !u.st.contains(where: { isDone($0) }) { continue }
            if let b = u.st.first(where: { !isDone($0) }) { let i = course.index(of: b); return unlocked(i) ? .band(i, u) : nil }
            if !testOk(u) { return .test(u) }
        }
        return nil
    }
    func curIdx() -> Int { if case .band(let i, _)? = nextStep() { return i }; return -1 }
    func lvUnits(_ id: String) -> [CourseUnit] { course.levelUnits(id) }
    func lvSteps(_ id: String) -> Int { lvUnits(id).reduce(0) { $0 + $1.st.count + 1 } }
    func lvDone(_ id: String) -> Int { lvUnits(id).reduce(0) { a, u in a + u.st.filter { isDone($0) }.count + (testOk(u) ? 1 : 0) } }
    func curLevel() -> String { nextStep()?.u.lv ?? Content.shared.levels.last { !lvUnits($0.id).isEmpty }!.id }
    /* a jump test covers everything before this unit in its level, or the whole previous level for a level's first unit */
    func jumpUnits(_ u: CourseUnit) -> [CourseUnit] {
        let same = lvUnits(u.lv).filter { !$0.isFree }
        if let i = same.firstIndex(where: { $0 === u }), i > 0 { return Array(same[..<i]) }
        let levels = Content.shared.levels
        guard let li = levels.firstIndex(where: { $0.id == u.lv }) else { return [] }
        for k in stride(from: li - 1, through: 0, by: -1) { let p = lvUnits(levels[k].id).filter { !$0.isFree }; if !p.isEmpty { return p } }
        return []
    }
    /* a letter's (or "harakat"'s) practice level, 0 to lmax; kept for all dialects alike */
    func lmOf(_ c: String) -> Int { min(lmax, Int(Mj.n(store[path: ["lm", c]]))) }
    /* bands done in a dialect, shared ones counting in all (progress.js bandsIn); reads only, never adds a dialect */
    func bandsIn(_ d: String) -> Int {
        let top = s["done"]?.obj ?? [:]
        let r = d == Merge.BASE ? top : (s[path: ["dl", d, "done"]]?.obj ?? [:])
        return flat.filter { b in Mj.n((b.unit.isShared ? top : r)[b.id]) != 0 }.count
    }
    func unitDone(_ u: CourseUnit) -> Bool { u.st.allSatisfy { isDone($0) } }
    /* the band at the top of the profile: the one picked, if its unit is finished, else the latest woven (hdrStage) */
    func hdrStage() -> Band? { flat.first { $0.id == Mj.s(s["hdr"]) && unitDone($0.unit) } ?? flat.last { isDone($0) } }
    /* the landmark a unit brings to life, in the dialect's country (scenes.js lmOf): its index in lm/<country>-<n>.png */
    func lmIndex(_ u: CourseUnit) -> Int {
        let lu = units.filter { $0.lv == u.lv && !$0.sc.isEmpty }
        let li = Content.shared.levels.firstIndex { $0.id == u.lv } ?? -1
        let n = Content.shared.scenes[store.dial]?.count ?? 6
        let i = lu.firstIndex { $0 === u } ?? -1
        return ((i + max(li, 0)) % n + n) % n
    }
    func learned() -> Set<String> { Set(flat.filter { $0.isLetters && $0.rev == 0 && isDone($0) }.flatMap { $0.letters }) }

    /* streaks: a missed day is covered by a streak saver if one is left */
    private func sav() -> Double { s["sav"] == nil ? 0 : Mj.n(s["sav"]) }
    private func gapNow() -> Int64? { Mj.truthy(s["last"]) ? Days.between(Mj.s(s["last"]), Days.today()) : nil }
    func streakNow() -> Int { guard let g = gapNow() else { return 0 }; return g <= 1 || Double(g - 1) <= sav() ? Int(Mj.n(s["streak"])) : 0 }
    struct StreakNews { let saved: Int; let earned: Bool }
    /* when a lesson, test or review is finished */
    @discardableResult func bumpStreak() -> StreakNews {
        let t = Days.today(), g = gapNow()
        var saved = 0, earned = false
        if Mj.s(s["last"]) == t { return StreakNews(saved: 0, earned: false) }
        let streak = Mj.n(s["streak"])
        if g == 1 { store["streak"] = .number(streak + 1) }
        else if let g, Double(g - 1) <= sav() {
            store["sav"] = .number(sav() - Double(g - 1)); store["streak"] = .number(streak + 1); saved = Int(g - 1)
            store["svd"] = .string("\(t):\(g - 1)")
        } else { store["streak"] = .number(1) }
        store["last"] = .string(t)
        if Int64(Mj.n(s["streak"])) % 7 == 0 && sav() < 2 { store["sav"] = .number(sav() + 1); earned = true }
        return StreakNews(saved: saved, earned: earned)
    }
    func goal() -> Int { let g = Int(Mj.n(s["goal"])); return g != 0 ? g : Store.GOAL }
    func todayXp() -> Int { Mj.s(s["day"]) == Days.today() ? Int(Mj.n(s["dx"])) : 0 }
    func addXp(_ gain: Int) {
        store["xp"] = .number(Mj.n(s["xp"]) + Double(gain))
        let t = Days.today()
        if Mj.s(s["day"]) != t { store["day"] = .string(t); store["dx"] = .number(0) }
        store["dx"] = .number(Mj.n(s["dx"]) + Double(gain))
    }
    func addDone(_ b: Band, _ earned: Int) {
        let p = rec(b.unit) + ["done", b.id]
        store[path: p] = .number(max(Mj.n(store[path: p]), Double(earned)))
    }
    func setTest(_ u: CourseUnit, _ pct: Int) {
        let p = rec(u) + ["tests", u.key]
        store[path: p] = .number(max(Mj.n(store[path: p]), Double(pct)))
    }
    func setLm(_ c: String, _ v: Int) { store[path: ["lm", c]] = .number(Double(v)) }

    /* loose threads: words got wrong come back in 2 days; right again: 5, then 12, then woven back in for good */
    private let gap = [2, 5, 12]
    struct Found { let band: Band; let item: Item }
    func findRv(_ k: String) -> Found? {
        let i = k.jsIndex(of: "~"); guard i >= 0, let b = course.band(k.jsTake(i)) else { return nil }
        let w = k.jsDrop(i + 1)
        guard let it = b.items.first(where: { $0.ar == w }) else { return nil }
        return Found(band: b, item: it)
    }
    private func bandOf(_ k: String) -> Band? { let i = k.jsIndex(of: "~"); return i < 0 ? nil : course.band(k.jsTake(i)) }
    private func rvPath(_ k: String) -> [String] { rec(bandOf(k)?.unit) + ["rv", k] }
    func miss(_ k: String) { store[path: rvPath(k)] = .object(["s": .number(0), "d": .string(Days.plus(gap[0]))]) }
    func rewoven(_ k: String) {
        let p = rvPath(k); guard let r = store[path: p], r.isObject else { return }
        let st = Int(Mj.n(r["s"]))
        if st + 1 >= gap.count {
            var m = store[path: Array(p.dropLast())]?.obj ?? [:]; m[k] = nil
            store[path: Array(p.dropLast())] = .object(m); onRemoved(k)
        } else { store[path: p] = .object(["s": .number(Double(st + 1)), "d": .string(Days.plus(gap[st + 1]))]) }
    }
    /* every thread in the dialect being learned: its own, plus those of shared units */
    private func allRv() -> [String: JSON] {
        let top = s["rv"]?.obj ?? [:]
        if store.dial == Merge.BASE { return top }
        var o: [String: JSON] = [:]
        for (k, v) in top where bandOf(k)?.unit.isShared == true { o[k] = v }
        for (k, v) in store[path: rec(nil) + ["rv"]]?.obj ?? [:] { o[k] = v }
        return o
    }
    func looseKeys() -> [String] { allRv().keys.filter { findRv($0) != nil }.sorted() }
    func dueKeys() -> [String] {
        let m = allRv(); let today = Days.dv(Days.today())
        return m.keys.filter { findRv($0) != nil && Days.dv(m[$0]?["d"]) <= today }
            .sorted { (Days.dv(m[$0]?["d"]), $0) < (Days.dv(m[$1]?["d"]), $1) }
    }
}

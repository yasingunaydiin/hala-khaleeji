import Foundation
@testable import HalaCore

/* The iPhone app's checks, run on a Mac: swift run HalaCheck (from ios/HalaCore).
   The same checks as the Android app's tests: merging matches the website on test/sync-cases.json, the admin
   totals match test/stats-cases.json, every content file loads, and lessons can be built for every band. */
let root = URL(fileURLWithPath: #filePath).deletingLastPathComponent()
    .appendingPathComponent("../../../..").standardized   /* the repository */
Content.dir = root.appendingPathComponent("ios/content")

var failed = 0
func check(_ ok: Bool, _ what: @autoclosure () -> String) { if !ok { failed += 1; if failed <= 20 { print("FAIL: " + what()) } } }
func load(_ p: String) -> JSON { try! JSON.parse(Data(contentsOf: root.appendingPathComponent(p))) }

/* the same JSON, numbers compared as numbers */
func same(_ a: JSON?, _ b: JSON?) -> Bool {
    switch (a, b) {
    case (.object(let x)?, .object(let y)?): return Set(x.keys) == Set(y.keys) && x.keys.allSatisfy { same(x[$0], y[$0]) }
    case (.array(let x)?, .array(let y)?): return x.count == y.count && zip(x, y).allSatisfy { same($0, $1) }
    default: return a == b
    }
}
func nul(_ e: JSON?) -> JSON? { e == .null ? nil : e }

/* ---- merging ---- */
let cases = load("test/sync-cases.json")["cases"]!.a
check(cases.count == 409, "409 sync cases, found \(cases.count)")
for (i, c) in cases.enumerated() {
    let got = Merge.merge(nul(c["a"]), nul(c["b"]))
    check(same(got, c["merged"]), "case \(i) merge\nwant \(c["merged"]!.text)\ngot  \(got.text)")
    let b = nul(c["b"])
    let wd = Merge.withDial(got, b.map { Merge.dialPart(.object(Merge.blank().o.merging($0.o) { _, n in n })) })
    check(same(wd, c["withDial"]), "case \(i) withDial\nwant \(c["withDial"]!.text)\ngot  \(wd.text)")
}
print("merge: \(cases.count) cases checked")

/* ---- admin totals ---- */
let sf = load("test/stats-cases.json")
let today = Js.dv(sf["today"])
let kw = Content.course("kw")
let t = Stats.totals(sf["states"]!.a, course: kw, pass: 80, today: today)
let w = sf["stats"]!
let mine: [String: Int] = ["n": t.n, "started": t.started, "active1": t.active1, "active7": t.active7, "active30": t.active30,
    "streak3": t.streak3, "medXP": t.medXP, "maxXP": t.maxXP, "medBands": t.medBands, "bandsTotal": t.bandsTotal,
    "sideStarted": t.sideStarted, "noDialect": t.noDialect, "twoDialects": t.twoDialects, "looseMed": t.looseMed]
for (k, v) in mine { check(w[k]!.i == v, "stats \(k): want \(w[k]!.i), got \(v)") }
check(w["furthest"]!.a.map { Stats.Furthest(lv: $0["lv"]!.s, t: $0["t"]!.s, n: $0["n"]!.i) } == t.furthest, "stats furthest \(t.furthest)")
let wu = w["units"]!.a
check(wu.count == t.units.count, "stats units count")
for (k, o) in wu.enumerated() where k < t.units.count {
    let u = t.units[k]
    check([o["started"]!.i, o["woven"]!.i, o["test"]!.i] + o["bands"]!.a.map { $0["done"]!.i } == [u.started, u.woven, u.test] + u.bands.map { $0.done },
          "stats unit \(o["t"]!.s)")
}
check(w["side"]!.a.map { $0["done"]!.i } == t.side.map { $0.done }, "stats side")
func pairs(_ e: JSON) -> [String] { e.a.map { "\($0.a[0].s)=\($0.a[1].i)" } }
func pairs(_ p: [(String, Int)]) -> [String] { p.map { "\($0.0)=\($0.1)" } }
check(pairs(w["goals"]!) == pairs(t.goals), "stats goals \(pairs(t.goals)) want \(pairs(w["goals"]!))")
check(pairs(w["voices"]!) == pairs(t.voices), "stats voices \(pairs(t.voices)) want \(pairs(w["voices"]!))")
check(pairs(w["dialects"]!) == pairs(t.dialects), "stats dialects \(pairs(t.dialects)) want \(pairs(w["dialects"]!))")
/* new learners, counted on the same fixed day (noon) */
let parts = sf["today"]!.s.split(separator: "-").map { Int($0)! }
let noon = Calendar.current.date(from: DateComponents(year: parts[0], month: parts[1], day: parts[2], hour: 12))!
let j = Stats.joinTally(sf["made"]!.a.map { $0.dbl! }, today: noon), wj = sf["joins"]!
check([wj["total"]!.i, wj["today"]!.i, wj["yesterday"]!.i, wj["week"]!.i, wj["month"]!.i] == [j.total, j.today, j.yesterday, j.week, j.month], "joins")
check(wj["days"]!.a.map { $0["n"]!.i } == j.days.map { $0.n }, "join days")
print("stats: checked")

/* ---- content ---- */
let sh = Content.shared
check(sh.letters.count == 28 && !sh.days.isEmpty && !sh.scenes.isEmpty, "shared.json")
let fm = FileManager.default
for (k, v) in sh.scenes { for i in v.indices { check(fm.fileExists(atPath: Content.url("lm/\(k)-\(i).png").path), "lm/\(k)-\(i).png") } }
for d in ["kw", "bh", "qa", "ae", "om", "sa"] {
    let c = Content.course(d)
    check(!c.units.isEmpty, "course-\(d)")
    for b in c.flat { check(fm.fileExists(atPath: Content.url("pat/" + (b.mot.isEmpty ? b.id : "c-\(b.mot)") + ".png").path), "pattern \(b.id)") }
}
print("content: checked")

/* ---- lessons: every band in every dialect builds, and a run through it saves what the website would ---- */
final class Host: LessonHost {
    let store: Store
    var course: Course { Content.course(store.dial) }
    var rules: Rules { Rules(store: store, course: course) }
    lazy var questions = Questions { true }
    lazy var drills = Drills(canHear: { true }) { [unowned self] in course.flat.flatMap { $0.items.map { $0.ar } } }
    var testLives = false
    var listenOffUntil = Date.distantPast
    var saves = 0
    func save() { saves += 1 }
    init() { store = Store(dir: FileManager.default.temporaryDirectory.appendingPathComponent("hala-check-\(UUID())")) }
}
/* answer every question right (or wrong, when asked) until the run ends */
func play(_ r: LessonRun, wrong: Bool = false) {
    var steps = 0
    while r.state != "end" && r.state != "fail" && steps < 500 {
        steps += 1
        let q = r.q
        switch q.y {
        case "intro": r.introSeen()
        case "match": r.matched(hadError: false)
        case "build": r.check(words: wrong ? ["x"] : q.ansList)
        default:
            check(q.opts.contains { $0.k == q.ans }, "\(r.st.id): the answer \(q.ans) is among the options of “\(q.p)”")
            check(Set(q.opts.map { $0.k }).count == q.opts.count, "\(r.st.id): options differ in “\(q.p)”")
            r.check(wrong ? "-" : q.ans)
        }
        r.next()
    }
}
var bands = 0
for d in ["kw", "bh", "qa", "ae", "om", "sa"] {
    let h = Host()
    h.store["dial"] = .string(d); h.store["dlt"] = .number(1)
    for i in h.course.flat.indices {
        let r = LessonRun.lesson(h, i, practice: false)
        check(r.qs.count >= 3, "\(d) band \(h.course.flat[i].id) has \(r.qs.count) questions")
        play(r); bands += 1
        check(r.state == "end" && r.end?.earned == 3, "\(d) band \(r.st.id) ends with 3 diamonds (\(r.state))")
        check(h.rules.isDone(r.st), "\(d) band \(r.st.id) is done")
    }
    for u in h.course.units {
        guard let t = LessonRun.unitTest(h, kind: "unit", key: u.key) else { check(false, "test \(u.key)"); continue }
        play(t); check(t.end?.pass == true, "\(d) unit test \(u.key) passes when all is right")
        check(h.rules.testOk(u), "\(d) unit \(u.key) test saved")
    }
    check(h.rules.nextStep() == nil, "\(d): everything done")
    if d != "kw" { check(h.store[path: ["dl", d, "done"]]?.obj?.isEmpty == false, "\(d): progress kept under dl.\(d)") }
}
do {
    let h = Host()
    for l in Content.shared.letters.map({ $0.ar }) + ["harakat"] {
        for lv in 0..<Content.shared.lmax {
            let r = LessonRun.drill(h, l); check(r.dlv == lv, "drill \(l) at level \(lv)")
            play(r); check(r.end?.lvUp == lv, "drill \(l) level \(lv) done")
        }
    }
    /* a missed word becomes a loose thread; re-weaving it three times on time removes it */
    let wi = h.course.flat.firstIndex { !$0.items.isEmpty && $0.m == "en" }!
    let first = LessonRun.lesson(h, wi, practice: false)
    play(first, wrong: true)
    check(first.state == "fail", "five wrong answers end a lesson")
    check(!h.rules.looseKeys().isEmpty, "missed words become loose threads")
    let k = h.rules.looseKeys()[0]
    for _ in 0..<3 {
        h.store[path: ["rv", k, "d"]] = .string(Days.today())
        guard let rv = LessonRun.review(h) else { check(false, "review due"); break }
        play(rv)
    }
    check(h.store[path: ["rv", k]] == nil, "a thread re-woven three times is gone")
    /* the jump test opens a unit and marks the bands before it as woven */
    let h2 = Host(); let u = h2.course.units.first { !h2.rules.jumpUnits($0).isEmpty && $0.lv != "A0" }!
    let j = LessonRun.unitTest(h2, kind: "jump", key: u.key)!; play(j)
    check(h2.rules.jumpUnits(u).allSatisfy { $0.st.allSatisfy(h2.rules.isDone) }, "jump marks bands woven")
    /* hints split lines into words */
    let line = h2.course.flat.first { $0.items.contains { $0.ar.words.count > 2 } }!.items.first { $0.ar.words.count > 2 }!.ar
    check(Hint.split(h2.course, line).contains { $0.word }, "hint words in \(line)")
}
print("lessons: \(bands) bands played through")

if failed > 0 { print("\(failed) checks failed"); exit(1) }
print("all checks passed")

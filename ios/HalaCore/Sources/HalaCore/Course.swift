import Foundation

/* The course, read from the files tools/export-app.js makes out of the website's src/data.
   The fields keep the website's short names, so the two are easy to compare. */

struct Msa: Equatable { let ar, tr, note: String
    init(_ j: JSON) { ar = j["ar"]?.s ?? ""; tr = j["tr"]?.s ?? ""; note = j["note"]?.s ?? "" }
}
struct Item: Equatable {
    let ar, tr, en, note, c, rg, az: String; let cs: [String]; let msa: Msa?
    init(_ j: JSON) {
        ar = j["ar"]?.s ?? ""; tr = j["tr"]?.s ?? ""; en = j["en"]?.s ?? ""; note = j["note"]?.s ?? ""
        c = j["c"]?.s ?? ""; rg = j["rg"]?.s ?? ""; az = j["az"]?.s ?? ""; cs = j["cs"]?.strings ?? []
        msa = j["msa"].flatMap { $0.isObject ? Msa($0) : nil }
    }
    func field(_ m: String) -> String { m == "tr" ? tr : m == "az" ? az : en }
}
struct Said: Equatable { let ar, tr, en: String
    init(_ j: JSON) { ar = j["ar"]?.s ?? ""; tr = j["tr"]?.s ?? ""; en = j["en"]?.s ?? "" }
}
struct Chat: Equatable { let them, you: Said
    init(_ j: JSON) { them = Said(j["them"] ?? .empty); you = Said(j["you"] ?? .empty) }
}
struct Ask { let p, ans: String; init(_ j: JSON) { p = j["p"]?.s ?? ""; ans = j["ans"]?.s ?? "" } }
struct ReadQ { let msg, p, ans: String; let wrong: [String]
    init(_ j: JSON) { msg = j["msg"]?.s ?? ""; p = j["p"]?.s ?? ""; ans = j["ans"]?.s ?? ""; wrong = j["wrong"]?.strings ?? [] }
}
struct TalkLine { let sp, ar, tr, en: String
    init(_ j: JSON) { sp = j["sp"]?.s ?? ""; ar = j["ar"]?.s ?? ""; tr = j["tr"]?.s ?? ""; en = j["en"]?.s ?? "" }
}
struct Fill { let s, ans, tr, en, full: String; let wrong: [String]
    init(_ j: JSON) { s = j["s"]?.s ?? ""; ans = j["ans"]?.s ?? ""; tr = j["tr"]?.s ?? ""; en = j["en"]?.s ?? ""; full = j["full"]?.s ?? ""; wrong = j["wrong"]?.strings ?? [] }
}
struct Form: Equatable { let ar, tr: String; init(_ j: JSON) { ar = j["ar"]?.s ?? ""; tr = j["tr"]?.s ?? "" } }
struct Six: Equatable { let en: String; let forms: [String: Form]
    init(_ j: JSON) { en = j["en"]?.s ?? ""; forms = (j["forms"]?.o ?? [:]).mapValues(Form.init) }
}
struct Link { let n, u: String; init(_ j: JSON) { n = j["n"]?.s ?? ""; u = j["u"]?.s ?? "" } }
struct Explain { let t: String; let lk: [Link]
    init(_ j: JSON) { t = j["t"]?.s ?? ""; lk = (j["lk"]?.a ?? []).map(Link.init) }
}

final class Band {
    let id, n, arn, g, k, m, L, mot, who: String
    let rev, P: Int
    let items: [Item]; let chat: [Chat]; let ask: [Ask]; let qs: [ReadQ]; let read: [[String]]; let talk: [TalkLine]
    let fill: [Fill]; let six: [Six]; let ex: Explain?
    fileprivate(set) weak var unitRef: CourseUnit?
    fileprivate(set) var si = 0
    var unit: CourseUnit { unitRef! }

    init(_ j: JSON) {
        id = j["id"]?.s ?? ""; n = j["n"]?.s ?? ""; arn = j["arn"]?.s ?? ""; g = j["g"]?.s ?? ""
        k = j["k"]?.str ?? "V"; m = j["m"]?.str ?? "en"; L = j["L"]?.s ?? ""; mot = j["mot"]?.s ?? ""; who = j["who"]?.s ?? ""
        rev = j["rev"]?.i ?? 0; P = j["P"]?.i ?? 0
        items = (j["items"]?.a ?? []).map(Item.init); chat = (j["chat"]?.a ?? []).map(Chat.init)
        ask = (j["ask"]?.a ?? []).map(Ask.init); qs = (j["qs"]?.a ?? []).map(ReadQ.init)
        read = (j["read"]?.a ?? []).map { $0.strings }; talk = (j["talk"]?.a ?? []).map(TalkLine.init)
        fill = (j["fill"]?.a ?? []).map(Fill.init); six = (j["six"]?.a ?? []).map(Six.init)
        ex = j["ex"].flatMap { $0.isObject ? Explain($0) : nil }
    }
    var isLetters: Bool { k == "L" }
    var glyph: String { g.isEmpty ? L.jsTake(1) : g }
    /* the letters of a letters band, one by one */
    var letters: [String] { L.units }
    /* the words wrong answers are picked from: the band's own for practice and country bands, otherwise the unit's */
    var pool: [Item] { m != "en" || !mot.isEmpty ? items : unit.pool }
}

final class CourseUnit {
    let key, lv, t, ar, c, sc, tip: String
    let li, shared, free: Int
    let st: [Band]
    /* the unit's words for wrong answers: every band with words, except practice bands */
    let pool: [Item]
    init(_ j: JSON) {
        key = j["key"]?.s ?? ""; lv = j["lv"]?.str ?? "A0"; t = j["t"]?.s ?? ""; ar = j["ar"]?.s ?? ""
        c = j["c"]?.str ?? "#b3261e"; sc = j["sc"]?.s ?? ""; tip = j["tip"]?.s ?? ""
        li = j["li"]?.i ?? 0; shared = j["shared"]?.i ?? 0; free = j["free"]?.i ?? 0
        st = (j["st"]?.a ?? []).map(Band.init)
        pool = st.filter { !$0.items.isEmpty && $0.m == "en" }.flatMap { $0.items }
        for (i, b) in st.enumerated() { b.unitRef = self; b.si = i }
    }
    var isShared: Bool { shared == 1 }
    var isFree: Bool { free == 1 }
}

struct Level { let id, nm, d: String; init(_ j: JSON) { id = j["id"]?.s ?? ""; nm = j["nm"]?.s ?? ""; d = j["d"]?.s ?? "" } }
/* the admin's "Coming up" list (src/data/gulfdays.js): yearly dates, Islamic dates and one-off events */
struct GulfDay { let m, d, len: Int; let from, to, name, idea: String; let c: [String]
    init(_ j: JSON) { m = j["m"]?.i ?? 0; d = j["d"]?.i ?? 0; len = j["len"]?.i ?? 1; from = j["from"]?.s ?? ""; to = j["to"]?.s ?? ""
        name = j["name"]?.s ?? ""; idea = j["idea"]?.s ?? ""; c = j["c"]?.strings ?? [] }
}
struct Gulf { let yearly, hijri, events: [GulfDay]
    init(_ j: JSON) { yearly = (j["yearly"]?.a ?? []).map(GulfDay.init); hijri = (j["hijri"]?.a ?? []).map(GulfDay.init); events = (j["events"]?.a ?? []).map(GulfDay.init) }
}
/* a special day (src/data/festive.js): when, its colours, the banner's art and words */
struct FestDay {
    let key, bg, fg, acc, edge, kick, ar, tr, en, wl, also: String
    let date, hijri: [Int]?; let points: Int; let cf: [String]?
    let word: [String?]
    init(_ j: JSON) {
        key = j["key"]?.s ?? ""; bg = j["bg"]?.s ?? ""; fg = j["fg"]?.s ?? ""; acc = j["acc"]?.s ?? ""; edge = j["edge"]?.str ?? "sadu"
        kick = j["kick"]?.s ?? ""; ar = j["ar"]?.s ?? ""; tr = j["tr"]?.s ?? ""; en = j["en"]?.s ?? ""; wl = j["wl"]?.s ?? ""; also = j["also"]?.s ?? ""
        date = j["date"]?.arr?.map { $0.i }; hijri = j["hijri"]?.arr?.map { $0.i }; points = j["points"]?.i ?? 0
        cf = j["cf"]?.arr?.map { $0.s }; word = (j["word"]?.a ?? []).map { $0.str }
    }
}
struct DialectInfo { let nm, land: String; init(_ j: JSON) { nm = j["nm"]?.s ?? ""; land = j["land"]?.s ?? "" } }
struct VoiceInfo { let loc, f, m: String; init(_ j: JSON) { loc = j["loc"]?.s ?? ""; f = j["f"]?.s ?? ""; m = j["m"]?.s ?? "" } }
struct Letter: Equatable {
    let ar, nm, tr, hint, w, wt, we: String; let forms: [[String]]
    init(_ j: JSON) {
        ar = j["ar"]?.s ?? ""; nm = j["nm"]?.s ?? ""; tr = j["tr"]?.s ?? ""; hint = j["hint"]?.s ?? ""
        w = j["w"]?.s ?? ""; wt = j["wt"]?.s ?? ""; we = j["we"]?.s ?? ""; forms = (j["forms"]?.a ?? []).map { $0.strings }
    }
    /* how a letter's sound is shown: “b” in quotes; ʿain has no Latin letter, so its name instead */
    var sndLabel: String { "“" + (tr.unicodeScalars.contains { ("a"..."z").contains($0) || ("A"..."Z").contains($0) } ? tr : nm) + "”" }
}
struct Har: Equatable { let k, nm, mk, ar, tr, where_, say: String
    init(_ j: JSON) { k = j["k"]?.s ?? ""; nm = j["nm"]?.s ?? ""; mk = j["mk"]?.s ?? ""; ar = j["ar"]?.s ?? ""; tr = j["tr"]?.s ?? ""
        where_ = j["where"]?.s ?? ""; say = j["say"]?.s ?? "" }
}

struct Shared {
    let levels: [Level]; let pass, lmax: Int
    let dialects: [String: DialectInfo]; let voices: [String: VoiceInfo]; let defaultVoice: String
    let letters: [Letter]; let gloss: [[String]]
    /* short vowels: the marks, the consonants and words they are practised on, and the examples on each mark's card */
    let harakat: [Har]; let hc, hw: [[String]]; let hex: [String: [[String]]]
    /* the profile's landmarks: each country's six names (drawings in lm/<country>-<n>.png) and its colour */
    let scenes: [String: [String]]; let scc: [String: String]
    let days: [FestDay]; let gulf: Gulf
    init(_ j: JSON) {
        levels = (j["levels"]?.a ?? []).map(Level.init); pass = j["pass"]?.i ?? 80; lmax = j["lmax"]?.i ?? 5
        dialects = (j["dialects"]?.o ?? [:]).mapValues(DialectInfo.init); voices = (j["voices"]?.o ?? [:]).mapValues(VoiceInfo.init)
        defaultVoice = j["defaultVoice"]?.s ?? "kw-m"
        letters = (j["letters"]?.a ?? []).map(Letter.init); gloss = (j["gloss"]?.a ?? []).map { $0.strings }
        harakat = (j["harakat"]?.a ?? []).map(Har.init); hc = (j["hc"]?.a ?? []).map { $0.strings }; hw = (j["hw"]?.a ?? []).map { $0.strings }
        hex = (j["hex"]?.o ?? [:]).mapValues { $0.a.map { $0.strings } }
        scenes = (j["scenes"]?.o ?? [:]).mapValues { $0.strings }; scc = (j["scc"]?.o ?? [:]).mapValues { $0.s }
        days = (j["days"]?.a ?? []).map(FestDay.init); gulf = Gulf(j["gulf"] ?? .empty)
    }
}

final class Course {
    let dialect: String; let units: [CourseUnit]; let textCountries: [String: [String]]
    let flat: [Band]
    private let byId: [String: Band]
    init(_ j: JSON) {
        dialect = j["dialect"]?.s ?? "kw"; units = (j["units"]?.a ?? []).map(CourseUnit.init)
        textCountries = (j["textCountries"]?.o ?? [:]).mapValues { $0.strings }
        flat = units.flatMap { $0.st }
        var m: [String: Band] = [:]; for b in flat where m[b.id] == nil { m[b.id] = b }; byId = m
    }
    func band(_ id: String) -> Band? { byId[id] }
    func unit(_ key: String) -> CourseUnit? { units.first { $0.key == key } }
    func levelUnits(_ lv: String) -> [CourseUnit] { units.filter { $0.lv == lv } }
    func index(of b: Band) -> Int { flat.firstIndex { $0 === b } ?? -1 }
}

/* the content files: in the app they are in the app itself, for the checks in ios/content */
enum Content {
    static var dir: URL = Bundle.main.resourceURL!.appendingPathComponent("content")
    private static var sharedCache: Shared?
    private static var courses: [String: Course] = [:]
    private static let lock = NSLock()

    static func read(_ path: String) -> JSON { (try? JSON.parse(Data(contentsOf: dir.appendingPathComponent(path)))) ?? .empty }
    static var shared: Shared {
        lock.lock(); defer { lock.unlock() }
        if let s = sharedCache { return s }
        let s = Shared(read("shared.json")); sharedCache = s; return s
    }
    /* the course in one dialect: read once, then kept */
    static func course(_ dialect: String) -> Course {
        lock.lock(); defer { lock.unlock() }
        if let c = courses[dialect] { return c }
        let c = Course(read("course-\(dialect).json")); courses[dialect] = c; return c
    }
    static let letterBy: [String: Letter] = { Dictionary(shared.letters.map { ($0.ar, $0) }, uniquingKeysWith: { a, _ in a }) }()
    static func url(_ path: String) -> URL { dir.appendingPathComponent(path) }
}

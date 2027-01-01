import Foundation

/* Letter practice and short-vowel practice, harder at each of 5 levels: ports of src/lessons/letterDrill.js and
   vowelDrill.js (Drills.kt in the Android app). */
final class Drills {
    struct Lvl { let nm: String; let opts, lives: Int; let hints, intro: Bool }
    /* level 1-5: what changes as a letter gets harder */
    static let LVL = [
        Lvl(nm: "Meet it", opts: 3, lives: 5, hints: true, intro: true),
        Lvl(nm: "Shapes", opts: 4, lives: 5, hints: true, intro: false),
        Lvl(nm: "Look-alikes", opts: 4, lives: 4, hints: false, intro: false),
        Lvl(nm: "Words", opts: 4, lives: 4, hints: false, intro: false),
        Lvl(nm: "Mastery", opts: 4, lives: 3, hints: false, intro: false)]
    private static let FAM = ["بتثني", "جحخ", "دذ", "رز", "سش", "صض", "طظ", "عغ", "فق", "كل", "هم", "وي"]
    static let NJ = "اأدذرزو"
    private static let POS = ["alone", "start", "middle", "end"]
    private static let ALIF = "[اأإآ]"
    private static let MARKS = "[\\u064B-\\u0652؟?!.]"

    private let canHear: () -> Bool
    private let words: () -> [String]
    init(canHear: @escaping () -> Bool, words: @escaping () -> [String]) { self.canHear = canHear; self.words = words }
    private var LET: [Letter] { Content.shared.letters }
    private var LBY: [String: Letter] { Content.letterBy }
    private func oName(_ l: Letter) -> Opt { Opt(k: l.nm, a: l.nm, b: l.sndLabel) }

    /* look-alike letters, from the same family of shapes */
    private func kin(_ c: String) -> [String] {
        Drills.FAM.filter { $0.jsHas(c) }.joined().units.uniqued().filter { $0 != c && LBY[$0] != nil }
    }
    private func four(_ c: String, _ n: Int = 4) -> [String] {
        let k = kin(c).shuffled(); let r = LET.map { $0.ar }.filter { $0 != c && !k.contains($0) }.shuffled()
        return ([c] + (k + r).prefix(n - 1)).shuffled()
    }
    private func hasL(_ w: String, _ c: String) -> Bool { c == "ا" ? w.matches(Drills.ALIF) : w.jsHas(c) }
    private func formOf(_ x: String, _ i: Int) -> String { LBY[x]?.forms.at(i)?.at(1) ?? x }

    func drillQs(_ c: String, _ lv: Int = 0) -> [Q] {
        guard let l = LBY[c] else { return [] }
        let F = l.forms, nj = Drills.NJ.jsHas(c), C = Drills.LVL[min(lv, 4)], N = C.opts
        func H(_ x: String) -> String { C.hints ? x : "" }
        func letOpts() -> [Opt] { four(c, N).map { Opt(k: $0, a: $0, ar: true, mute: true) } }
        func formQ(_ i: Int) -> Q { Q("mcq") {
            $0.p = "Which is \(l.nm) at the \(Drills.POS[i]) of a word?"
            $0.s = nj && i == 1 && lv < 3 ? "\(l.nm) never joins the letter after it, so it keeps its full shape." : ""
            $0.say = c; $0.opts = four(c, N).map { Opt(k: $0, a: formOf($0, i), ar: true, mute: true) }; $0.ans = c; $0.show = F.at(i)?.at(1) ?? c } }
        func whichQ(_ i: Int) -> Q { Q("mcq") {
            $0.p = "Which letter is this?"; $0.s = H("It is written the way it looks in the \(Drills.POS[i]) of a word.")
            $0.big = F.at(i)?.at(1) ?? c; $0.say = c; $0.opts = four(c, N).compactMap { LBY[$0].map(oName) }; $0.ans = l.nm; $0.show = l.nm } }
        let vw = (LET.map { $0.w } + words()).uniqued().filter { w in !w.contains { $0.isWhitespace } && w.jsLen > 2 && !w.matches(Drills.MARKS) }
        let yes = vw.filter { hasL($0, c) }.shuffled(); let no = vw.filter { !hasL($0, c) }
        /* harder levels pick wrong words that contain look-alike letters */
        let k = kin(c)
        let noK = no.filter { w in k.contains { w.jsHas($0) } }.shuffled(), noR = no.filter { w in !k.contains { w.jsHas($0) } }.shuffled()
        var used = Set<String>()
        func bad(_ n: Int) -> [String] {
            let src = lv >= 3 ? noK + noR : noR + noK
            let r = Array(src.uniqued().filter { !used.contains($0) }.prefix(max(0, n))); used.formUnion(r); return r
        }
        func hasQ(_ w: String) -> Q { Q("mcq") {
            $0.p = "Which word has \(l.nm) in it?"; $0.s = H("Look at the start, the middle and the end."); $0.say = w
            $0.opts = ([w] + bad(N - 1)).shuffled().map { Opt(k: $0, a: $0, ar: true) }; $0.ans = w; $0.show = w } }
        let startW = Array((lv >= 3 ? LET.filter { k.contains($0.ar) }.shuffled() + LET.filter { $0.ar != c && !k.contains($0.ar) }.shuffled()
                                    : LET.filter { $0.ar != c }.shuffled()).prefix(N - 1))
        func find(_ p: String, _ t: String) -> Q { Q("mcq") { $0.p = p; $0.s = H(t); $0.say = c; $0.opts = letOpts(); $0.ans = c; $0.show = c } }
        func lis() -> Q { Q("mcq") { $0.p = "Tap the letter you hear"; $0.lis = c; $0.opts = letOpts(); $0.ans = c; $0.show = c } }
        func name() -> Q { Q("mcq") { $0.p = "What is this letter called?"; $0.big = c; $0.say = c; $0.opts = four(c, N).compactMap { LBY[$0].map(oName) }; $0.ans = l.nm; $0.show = l.nm } }
        func startQ() -> Q { Q("mcq") {
            $0.p = "Which word starts with \(l.nm)?"; $0.s = H("\(l.wt) means \(l.we)."); $0.say = l.w
            $0.opts = ([l.w] + startW.map { $0.w }).shuffled().map { Opt(k: $0, a: $0, ar: true) }; $0.ans = l.w; $0.show = l.w } }
        let fin = nj ? [3] : [1, 2, 3]          /* the shapes this letter has besides "alone" */
        var mid: [Q] = []
        mid.append(find("Find \(l.nm)", "Look closely at the dots and the shape.")); mid.append(name())
        if canHear() { mid.append(lis()) }
        mid.append(formQ(fin[0]))
        if lv >= 1 { for i in fin.dropFirst() { mid.append(formQ(i)) } }
        mid.append(whichQ(nj ? 3 : 2))
        if lv >= 2 { mid.append(whichQ(nj ? 0 : 1)) }
        if lv >= 3 && !nj { mid.append(whichQ(3)) }
        mid.append(startQ())
        for i in 0..<(lv >= 3 ? 3 : 2) { if let w = yes.at(i) { mid.append(hasQ(w)) } }
        mid.append(find("Find \(l.nm) again", "Same letter, new neighbours."))
        if canHear() { mid.append(lis()); if lv >= 2 { mid.append(lis()) } }
        if lv >= 4 { mid.append(name()); if let w = yes.at(3) { mid.append(hasQ(w)) } }
        /* from level 3 the order is mixed, so you cannot predict what comes next */
        if lv >= 2 { mid.shuffle() }
        var qs: [Q] = []
        if C.intro { qs.append(Q("intro") { $0.letter = l }) }
        qs += mid
        let shapes = nj ? [F.at(0), F.at(3)].compactMap { $0 } : F
        qs.append(Q("match") { $0.sayL = c; $0.pairs = shapes.compactMap { f in f.count > 1 ? (f[1], f[0]) : nil } })
        return qs
    }

    func vowelQs(_ lv: Int = 0) -> [Q] {
        let sd = Content.shared; let HBY = Dictionary(sd.harakat.map { ($0.k, $0) }, uniquingKeysWith: { a, _ in a })
        let C = Drills.LVL[min(lv, 4)]
        func H(_ x: String) -> String { C.hints ? x : "" }
        let vs = sd.harakat.map { $0.k }
        func syl(_ c: [String], _ v: String) -> String { c[0] + (HBY[v]?.mk ?? "") }
        func sylT(_ c: [String], _ v: String) -> String { c[1] + (HBY[v]?.tr ?? "") }
        func vary(_ t: String) -> [String] {
            let ch = Array(t), V: [Character] = ["a", "i", "u"]
            var o: [String] = []
            func add(_ s: String) { if !o.contains(s) { o.append(s) } }
            for i in ch.indices where V.contains(ch[i]) { for v in V where v != ch[i] { var x = ch; x[i] = v; add(String(x)) } }
            for i in ch.indices { for j in (i + 1)..<max(i + 1, ch.count) where V.contains(ch[i]) && V.contains(ch[j]) {
                for a in V { for b in V { var x = ch; x[i] = a; x[j] = b; add(String(x)) } } } }
            return o.filter { $0 != t }.shuffled()
        }
        func cons() -> [String] { sd.hc.shuffled()[0] }
        /* 3 vowels on one consonant; at level 5 a look-alike consonant joins in */
        func vopts(_ c: [String], _ v: String) -> [([String], String)] {
            var o = vs.map { (c, $0) }
            if C.opts > 3 && lv >= 4 { o.append((sd.hc.filter { $0 != c }.shuffled()[0], v)) }
            return o.shuffled()
        }
        func arOpts(_ c: [String], _ v: String) -> [Opt] { vopts(c, v).map { Opt(k: syl($0.0, $0.1), a: syl($0.0, $0.1), ar: true, mute: true, xl: true) } }
        func soundQ() -> Q { let c = cons(), v = vs.randomElement()!
            return Q("mcq") { $0.p = "How do you read this?"; $0.s = H("Look for the small mark above or below \(LBY[c[0]]?.nm ?? c[0])."); $0.big = syl(c, v); $0.say = syl(c, v)
                $0.opts = vopts(c, v).map { Opt(k: sylT($0.0, $0.1), a: sylT($0.0, $0.1), say: syl($0.0, $0.1)) }; $0.ans = sylT(c, v); $0.show = sylT(c, v) } }
        func pickQ() -> Q { let c = cons(), v = vs.randomElement()!
            return Q("mcq") { $0.p = "Which one reads “\(sylT(c, v))”?"; $0.say = syl(c, v); $0.opts = arOpts(c, v); $0.ans = syl(c, v); $0.show = syl(c, v) } }
        func lisQ() -> Q { let c = cons(), v = vs.randomElement()!
            return Q("mcq") { $0.p = "Tap what you hear"; $0.lis = syl(c, v); $0.opts = arOpts(c, v); $0.ans = syl(c, v); $0.show = syl(c, v) } }
        func nameQ() -> Q { let c = cons(), v = vs.randomElement()!
            return Q("mcq") { $0.p = "What is this mark called?"; $0.s = H("Above or below? Dash or curl?"); $0.big = syl(c, v); $0.say = syl(c, v)
                $0.opts = sd.harakat.shuffled().map { Opt(k: $0.nm, a: $0.nm, b: "short “\($0.tr)”") }; $0.ans = HBY[v]?.nm ?? ""; $0.show = HBY[v]?.nm ?? "" } }
        func wordQ() -> Q { let w = sd.hw.shuffled()[0]; let a = w[0], t = w[1], e = w[2]
            return Q("mcq") { $0.p = "How do you read this word?"; $0.s = H("It means “\(e)”."); $0.big = a; $0.bw = true; $0.say = a
                $0.opts = ([t] + vary(t).prefix(C.opts - 1)).shuffled().map { Opt(k: $0, a: $0) }; $0.ans = t; $0.show = "\(t) (\(e))" } }
        func wlisQ() -> Q { let ws = sd.hw.shuffled()
            return Q("mcq") { $0.p = "Tap the word you hear"; $0.lis = ws[0][0]; $0.opts = ws.prefix(C.opts).shuffled().map { Opt(k: $0[0], a: $0[0], ar: true, mute: true) }
                $0.ans = ws[0][0]; $0.show = ws[0][0] } }
        var qs: [Q] = []
        if C.intro { for h in sd.harakat { qs.append(Q("intro") { $0.har = h }) } }
        var mid = [soundQ(), soundQ(), nameQ(), pickQ()]
        if canHear() { mid += [lisQ(), lisQ()] }
        mid += [nameQ(), soundQ(), pickQ()]
        if lv >= 1 { mid += [wordQ(), soundQ()] }
        if lv >= 2 { mid += [wordQ(), pickQ()]; if canHear() { mid += [lisQ(), wlisQ()] } }
        if lv >= 3 { mid += [wordQ(), wordQ()]; if canHear() { mid.append(wlisQ()) } }
        if lv >= 4 { mid += [soundQ(), wordQ(), pickQ()] }
        if lv >= 2 { mid.shuffle() }
        qs += mid
        let c = cons(); qs.append(Q("match") { $0.pairs = vs.map { (syl(c, $0), sylT(c, $0)) } })
        return qs
    }
}

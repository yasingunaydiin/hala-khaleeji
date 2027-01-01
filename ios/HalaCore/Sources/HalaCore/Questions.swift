import Foundation

/* Builds lesson and test questions, as src/lessons/questions.js and tests.js do (Questions.kt in the Android app). */

/* an answer option: k is what is compared, a what is shown, b a small line under it, ar = Arabic text;
   mute: tapping it says nothing (letter practice, where hearing it would give the answer away); xl: extra large Arabic */
struct Opt: Identifiable {
    var k: String, a: String, b = "", ar = false, sm = false, say = "", mute = false, xl = false
    var id: String { k }
}

struct Q {
    var y: String                        /* intro, mcq, match, build */
    var p = ""                           /* the question */
    var s = ""                           /* a small line under it */
    var big = "", bw = false, ph = false, lat = false
    var lis = ""                         /* listening: the text to play */
    var say = ""                         /* spoken after a right answer */
    var opts: [Opt] = []
    var ans = "", ansList: [String] = [], show = ""
    var bank: [String] = [], arBuild = false
    var pairs: [(String, String)] = []
    var rk = ""                          /* the loose-thread key of the word asked about */
    var msa: Msa? = nil, loc = "", rg = ""
    var ctx: [Said] = []
    var hint = ""                        /* "" none, "all" or "part": words of the sentence can be tapped */
    var gap = false                      /* big is a fill-the-gap sentence with ___ */
    /* intro cards */
    var item: Item? = nil, letter: Letter? = nil, ex: Explain? = nil, har: Har? = nil
    var sayL = ""                        /* match: what tapping a left card says, when not its own text */
    var pass: [[String]] = [], talk: [TalkLine] = [], who = ""
    var six: Six? = nil, title = ""
    var again = false

    init(_ y: String, _ f: (inout Q) -> Void = { _ in }) { self.y = y; f(&self) }
}

final class Questions {
    static let GULF = ["kw", "bh", "qa", "ae", "om", "sa"]
    static let CN = ["kw": "Kuwait", "bh": "Bahrain", "qa": "Qatar", "ae": "the UAE", "om": "Oman", "sa": "Saudi Arabia"]
    static func toks(_ s: String) -> [String] { s.replacing("[?!.,؟،]", with: "").words }

    private let canHear: () -> Bool
    init(canHear: @escaping () -> Bool) { self.canHear = canHear }
    private var LET: [Letter] { Content.shared.letters }
    private var LBY: [String: Letter] { Content.letterBy }

    /* the right answer and up to three others, no two the same */
    private func uniqOpts<T>(_ ans: T, _ pool: [T], _ f: (T) -> Opt) -> [Opt] {
        let first = f(ans); var seen: Set<String> = [first.k]; var o = [first]
        for x in pool.shuffled() { let v = f(x); if !seen.contains(v.k) && o.count < 4 { seen.insert(v.k); o.append(v) } }
        return o.shuffled()
    }
    private func oName(_ l: Letter) -> Opt { Opt(k: l.nm, a: l.nm, b: l.sndLabel) }
    private func oLet(_ l: Letter) -> Opt { Opt(k: l.ar, a: l.ar, ar: true) }
    func qName(_ l: Letter) -> Q { Q("mcq") { $0.p = "What is this letter called?"; $0.big = l.ar; $0.say = l.ar; $0.opts = uniqOpts(l, LET, oName); $0.ans = l.nm; $0.show = l.nm } }
    func qSound(_ l: Letter) -> Q { Q("mcq") { $0.p = "Which letter makes the sound \(l.sndLabel)?"; $0.s = l.hint; $0.say = l.ar; $0.opts = uniqOpts(l, LET, oLet); $0.ans = l.ar; $0.show = l.ar } }
    func qWord(_ l: Letter) -> Q { Q("mcq") { $0.p = "Which letter does this word start with?"; $0.big = l.w; $0.bw = true; $0.s = "\(l.wt), \(l.we)"; $0.say = l.w; $0.opts = uniqOpts(l, LET, oLet); $0.ans = l.ar; $0.show = l.ar } }
    func qLisL(_ l: Letter) -> Q { Q("mcq") { $0.p = "Tap the letter you hear"; $0.lis = l.ar; $0.opts = uniqOpts(l, LET, oLet); $0.ans = l.ar; $0.show = l.ar } }
    private func letterQs(_ l: Letter) -> [Q] { [qName(l), qSound(l), qWord(l)] + (canHear() ? [qLisL(l)] : []) }

    private func oAr(_ x: Item) -> Opt { Opt(k: x.ar, a: x.ar, ar: true, sm: x.ar.jsLen > 6) }
    /* the questions one word or phrase can ask */
    func vq(_ it: Item, _ st: Band) -> [Q] {
        let m = st.m, pool = st.pool, long = it.ar.jsLen > 6
        let oM = { (x: Item) in Opt(k: x.field(m), a: x.field(m), say: x.ar) }
        var q = [
            Q("mcq") { $0.p = m == "tr" ? "How do you read this?" : "What does this mean?"; $0.big = it.ar; $0.bw = true; $0.ph = long; $0.say = it.ar
                $0.opts = uniqOpts(it, pool, oM); $0.ans = it.field(m); $0.show = it.field(m) },
            Q("mcq") { $0.p = m == "tr" ? "Which one reads “\(it.tr)”?" : "How do you say “\(it.en)”?"; $0.say = it.ar
                $0.opts = uniqOpts(it, pool, oAr); $0.ans = it.ar; $0.show = it.ar },
        ]
        if canHear() { q.append(Q("mcq") { $0.p = "Tap what you hear"; $0.lis = it.ar; $0.opts = uniqOpts(it, pool, oAr); $0.ans = it.ar; $0.show = it.ar }) }
        if st.P == 1 && Questions.toks(it.en).count > 1 {
            let t = Questions.toks(it.en)
            let ex = Array(pool.flatMap { Questions.toks($0.en) }.uniqued().filter { w in !t.contains { $0.caseInsensitiveCompare(w) == .orderedSame } }.shuffled().prefix(3))
            q.append(Q("build") { $0.p = "Translate this sentence"; $0.big = it.ar; $0.hint = "part"; $0.ph = true; $0.s = it.tr; $0.say = it.ar
                $0.bank = (t + ex).shuffled(); $0.ansList = t; $0.show = it.en })
        }
        if st.P == 1 && Questions.toks(it.ar).count > 1 {
            let t = Questions.toks(it.ar)
            let ex = Array(pool.flatMap { Questions.toks($0.ar) }.uniqued().filter { !t.contains($0) }.shuffled().prefix(3))
            q.append(Q("build") { $0.arBuild = true; $0.p = "Write “\(it.en)” in Arabic"; $0.s = "Hint: " + it.tr; $0.say = it.ar
                $0.bank = (t + ex).shuffled(); $0.ansList = t; $0.show = it.ar })
        }
        let ms = st.unit.isShared ? nil : it.msa
        var out = q.map { x -> Q in var x = x; x.rk = st.id + "~" + it.ar; x.msa = ms ?? x.msa; return x }
        if !it.c.isEmpty { out[0].loc = it.c; out[0].rg = it.rg }   /* only where the word itself is shown */
        return out
    }
    /* "Choose your reply" */
    func chatQs(_ st: Band) -> [Q] { st.chat.map { c in
        Q("mcq") { $0.p = "Choose your reply"; $0.ctx = [c.them]; $0.say = c.you.ar; $0.ans = c.you.ar; $0.show = c.you.ar
            $0.opts = uniqOpts(c, st.chat) { x in Opt(k: x.you.ar, a: x.you.ar, b: x.you.tr, ar: true, sm: x.you.ar.jsLen > 6) } }
    } }
    /* "What would you say?" */
    func askQs(_ st: Band) -> [Q] { st.ask.compactMap { a in
        guard let it = st.items.first(where: { $0.ar == a.ans }) else { return nil }
        return Q("mcq") { $0.rk = st.id + "~" + a.ans; $0.msa = it.msa; $0.p = a.p; $0.say = a.ans; $0.ans = a.ans; $0.show = a.ans
            $0.opts = uniqOpts(it, st.items) { x in Opt(k: x.ar, a: x.ar, b: x.tr, ar: true, sm: x.ar.jsLen > 6) } }
    } }
    /* questions about a passage, a conversation or a message, with English answers */
    func readQs(_ st: Band) -> [Q] { st.qs.map { x in
        Q("mcq") { $0.p = x.p; $0.big = x.msg; $0.lat = !x.msg.isEmpty; $0.pass = st.read; $0.talk = st.talk; $0.who = st.who
            $0.opts = ([x.ans] + x.wrong).map { Opt(k: $0, a: $0) }.shuffled(); $0.ans = x.ans; $0.show = x.ans }
    } }
    func fillQs(_ st: Band) -> [Q] { st.fill.map { f in
        Q("mcq") { $0.p = "Fill the gap"; $0.big = f.s; $0.gap = true; $0.hint = "all"; $0.bw = true; $0.ph = true; $0.s = "“\(f.en)”"; $0.say = f.full
            $0.opts = ([f.ans] + f.wrong).map { Opt(k: $0, a: $0, ar: true, sm: $0.jsLen > 6) }.shuffled(); $0.ans = f.ans; $0.show = f.full }
    } }
    /* WhatsApp Arabic */
    func azQs(_ it: Item, _ st: Band) -> [Q] {
        let pool = st.pool; let oZ = { (x: Item) in Opt(k: x.az, a: x.az) }
        var q = [
            Q("mcq") { $0.p = "What does this message say?"; $0.big = it.az; $0.lat = true; $0.opts = uniqOpts(it, pool) { Opt(k: $0.en, a: $0.en) }; $0.ans = it.en; $0.show = it.en },
            Q("mcq") { $0.p = "Which Arabic matches this message?"; $0.big = it.az; $0.lat = true; $0.say = it.ar; $0.opts = uniqOpts(it, pool, oAr); $0.ans = it.ar; $0.show = it.ar },
            Q("mcq") { $0.p = "How would you type this in a message?"; $0.big = it.ar; $0.bw = true; $0.ph = it.ar.jsLen > 6; $0.say = it.ar; $0.opts = uniqOpts(it, pool, oZ); $0.ans = it.az; $0.show = it.az },
        ]
        if canHear() { q.append(Q("mcq") { $0.p = "Which message says what you hear?"; $0.lis = it.ar; $0.opts = uniqOpts(it, pool, oZ); $0.ans = it.az; $0.show = it.az }) }
        return q.map { var x = $0; x.rk = st.id + "~" + it.ar; return x }
    }
    /* one word, six countries */
    private func sixQs(_ st: Band, _ c: Six) -> ([Q], [Q]) {
        let other = st.six.filter { $0 != c }.flatMap { s in Questions.GULF.compactMap { s.forms[$0] } }
        let own = Questions.GULF.compactMap { c.forms[$0] }
        let fo = { (f: Form) in Opt(k: f.ar, a: f.ar, b: f.tr, ar: true, sm: f.ar.jsLen > 6) }
        func pickOpts(_ ans: Form) -> [Opt] {
            var seen: Set<String> = [ans.ar]; var o = [fo(ans)]
            for f in own.shuffled() + other.shuffled() where !seen.contains(f.ar) && o.count < 4 { seen.insert(f.ar); o.append(fo(f)) }
            return o.shuffled()
        }
        let G = Questions.GULF, CN = Questions.CN
        let how = G.compactMap { k -> Q? in guard let f = c.forms[k] else { return nil }
            return Q("mcq") { $0.p = "How do people in \(CN[k]!) say “\(c.en)”?"; $0.say = f.ar; $0.opts = pickOpts(f); $0.ans = f.ar; $0.show = f.ar } }
        let where_ = G.filter { k in G.filter { c.forms[$0]?.ar == c.forms[k]?.ar }.count == 1 }.compactMap { k -> Q? in
            guard let f = c.forms[k] else { return nil }
            let others = Array(G.filter { c.forms[$0]?.ar != f.ar }.shuffled().prefix(3))
            return Q("mcq") { $0.p = "Where would you hear this for “\(c.en)”?"; $0.big = f.ar; $0.bw = true; $0.say = f.ar
                $0.opts = ([k] + others).map { Opt(k: CN[$0]!, a: CN[$0]!) }.shuffled(); $0.ans = CN[k]!; $0.show = CN[k]! }
        }
        return (how, where_)
    }
    private func sixPairs(_ st: Band) -> [(String, String)] {
        var seen = Set<String>(), out: [(String, String)] = []
        for it in st.items.shuffled() where it.cs.count == 1 && seen.insert(it.cs[0]).inserted { out.append((it.ar, Questions.CN[it.cs[0]] ?? it.cs[0])) }
        return Array(out.prefix(5))
    }
    private func lettersOf(_ st: Band) -> [Letter] { st.letters.compactMap { LBY[$0] } }
    /* every question a band can ask (unit tests) */
    func bandQs(_ st: Band) -> [Q] {
        if st.isLetters {
            let ls = st.rev == 1 ? Array(LET.shuffled().prefix(8)) : lettersOf(st)
            return ls.flatMap(letterQs)
        }
        if !st.six.isEmpty { return st.six.flatMap { c in let (h, w) = sixQs(st, c); return h + w } }
        return st.items.flatMap { st.m == "az" ? azQs($0, st) : vq($0, st) } + chatQs(st) + askQs(st) + readQs(st) + fillQs(st)
    }

    /* a lesson: its explanation first, then new words two at a time, then mixed questions and a matching round */
    func buildLesson(_ st: Band, _ pr: Bool) -> [Q] {
        let q = lessonQs(st, pr)
        if let ex = st.ex { return [Q("intro") { $0.ex = ex; $0.title = st.n }] + q }
        return q
    }
    private func lessonQs(_ st: Band, _ pr: Bool) -> [Q] {
        var out: [Q] = [], rest: [Q] = []
        if !st.six.isEmpty {
            for c in st.six.shuffled() {
                let (how, where_) = sixQs(st, c)
                if !pr { out.append(Q("intro") { $0.six = c }) }
                out += (Array(how.shuffled().prefix(2)) + Array(where_.shuffled().prefix(2))).shuffled()
            }
            out.append(Q("match") { $0.pairs = sixPairs(st) }); return out
        }
        if st.isLetters && st.rev == 1 {
            let ls = LET.shuffled()
            return ls.prefix(12).map { letterQs($0).shuffled()[0] } + [Q("match") { $0.pairs = ls[12..<17].map { ($0.ar, $0.nm) } }]
        }
        if !st.read.isEmpty { out.append(Q("intro") { $0.pass = st.read; $0.title = st.n }); out += readQs(st) }
        if !st.talk.isEmpty { out.append(Q("intro") { $0.talk = st.talk; $0.who = st.who; $0.title = st.n }); out += readQs(st) }
        if st.isLetters {
            for ch in lettersOf(st).chunked(2) {
                if !pr { for l in ch { out.append(Q("intro") { $0.letter = l }) } }
                for l in ch { let qq = letterQs(l).shuffled(); out.append(qq[0]); rest += qq.dropFirst() }
            }
        } else {
            for ch in Array(st.items.prefix(6)).chunked(2) {
                if !pr { for it in ch { out.append(Q("intro") { $0.item = it }) } }
                for it in ch { let qq = (st.m == "az" ? azQs(it, st) : vq(it, st)).shuffled(); out.append(qq[0]); rest += qq.dropFirst() }
            }
        }
        rest = st.P == 1 ? rest.filter { $0.y == "build" } + rest.filter { $0.y != "build" } : rest.shuffled()
        let ex: [Q] = st.isLetters ? [] :
            Array((chatQs(st) + askQs(st)).shuffled().prefix(4)) + Array(fillQs(st).shuffled().prefix(4)) + (st.read.isEmpty && st.talk.isEmpty ? readQs(st) : [])
        out += (ex + rest.prefix(max(3, (pr ? 9 : 7) + 2 - ex.count))).shuffled()
        out.append(Q("match") { $0.pairs = st.isLetters ? lettersOf(st).shuffled().prefix(5).map { ($0.ar, $0.nm) }
                                                         : st.items.shuffled().prefix(5).map { ($0.ar, $0.field(st.m)) } })
        return out
    }

    /* unit tests and jump tests: n questions spread evenly over the bands, no hints, then a matching round */
    func buildTest(_ units: [CourseUnit], _ n: Int) -> [Q] {
        let bands = units.flatMap { $0.st }; var pools = bands.map { bandQs($0).shuffled() }
        var out: [Q] = [], k = 0
        while out.count < n && pools.contains(where: { !$0.isEmpty }) {
            let i = k % pools.count; k += 1
            if let q = pools[i].popLast() { out.append(q) }
        }
        var qs = out.shuffled().map { q -> Q in var q = q; if q.y == "mcq" { q.s = "" }; return q }
        let items: [(String, String)] = bands.flatMap { b -> [(String, String)] in
            if b.isLetters { return b.rev == 1 ? [] : lettersOf(b).map { ($0.ar, $0.nm) } }
            if !b.six.isEmpty { return [] }
            return b.items.map { ($0.ar, $0.field(b.m)) }
        }.shuffled()
        var seenL = Set<String>(), seenR = Set<String>(), pairs: [(String, String)] = []
        for pr in items {
            if seenL.contains(pr.0) || seenR.contains(pr.1) { continue }
            seenL.insert(pr.0); seenR.insert(pr.1); pairs.append(pr); if pairs.count == 5 { break }
        }
        if pairs.count >= 3 { qs.append(Q("match") { $0.pairs = pairs }) }
        return qs
    }
}

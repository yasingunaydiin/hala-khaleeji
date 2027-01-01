import Foundation

/* Tap a word for its meaning (src/ui/hint.js): Arabic sentences in lessons are split into words (or whole known phrases);
   tapping one shows its transliteration, its meaning and its letters. Meanings come from the course's own words in the
   learner's dialect, then from the shared glossary. Never in tests. */
enum Hint {
    struct Gloss: Equatable { let tr, en: String }
    /* a piece of a line: plain text (spaces), or a word to tap with its meaning if one is known */
    struct Seg: Identifiable { let id: Int; let text: String; var key = ""; var g: Gloss? = nil
        var word: Bool { !key.isEmpty }
    }

    static func clean(_ w: String) -> String { w.replacing("[?!.,؟،«»\"“”:()]", with: "").replacing("[\\u064B-\\u0652ـ]", with: "") }

    private static var ix: [String: Gloss] = [:]
    private static weak var ixOf: Course?
    /* the course's words and phrases, built again when the dialect (and so the course) changes */
    private static func index(_ c: Course) -> [String: Gloss] {
        if ixOf === c { return ix }
        var m: [String: Gloss] = [:]
        for s in c.flat where s.m != "tr" {
            for it in s.items where !it.en.isEmpty {
                let k = it.ar.words.map(clean).filter { !$0.isEmpty }.joined(separator: " ")
                if !k.isEmpty && m[k] == nil { m[k] = Gloss(tr: it.tr, en: it.en) }
            }
        }
        ix = m; ixOf = c; return m
    }
    private static let gloss: [String: Gloss] = {
        var m: [String: Gloss] = [:]
        for g in Content.shared.gloss where !g.isEmpty && m[g[0]] == nil { m[g[0]] = Gloss(tr: g.at(1) ?? "", en: g.at(2) ?? "") }
        return m
    }()
    private static func base(_ c: Course, _ w: String) -> Gloss? { index(c)[w] ?? gloss[w] }

    /* il- takes on a "sun letter" after it: il- + naas → in-naas */
    private static let SUN = "^(sh|th|dh|[tdrzsṣḍṭẓln])", ASSIM = "^i[a-zṣḍṭẓ]{1,2}-"
    private static func joinTr(_ p: String, _ t: String) -> String {
        let assim = t.matches(ASSIM)
        if !p.jsEnds("il-") || assim { return p.jsEnds("il-") && assim ? p.jsDropLast(3) + t : p + t }
        if let m = t.firstGroup(SUN) { return p.jsDropLast(2) + m + "-" + t }
        return p + t
    }
    /* small words joined to the front: و and, ال the, … */
    private static let PRE = [("وال", "w-il-", "and the "), ("بال", "bil-", "in the "), ("لل", "lil-", "for the "),
                              ("هال", "hal-", "this "), ("ال", "il-", "the "), ("و", "w-", "and "), ("ب", "b-", "with ")]
    static func look(_ c: Course, _ w: String) -> Gloss? {
        if let g = base(c, w) { return g }
        for (p, tr, en) in PRE {
            if !w.jsStarts(p) || w.jsLen < p.jsLen + 2 { continue }
            let r = w.jsDrop(p.jsLen)
            guard let b = base(c, r) ?? (p.jsEnds("ال") ? nil : base(c, "ال" + r)) else { continue }
            let the = b.en.range(of: "^the ", options: [.regularExpression, .caseInsensitive]) != nil
            return Gloss(tr: joinTr(tr, b.tr), en: the && en.hasSuffix("the ") ? String(en.dropLast(4)) + b.en : en + b.en)
        }
        return nil
    }

    /* a line of Arabic as tappable words; whole = false keeps a phrase that is the whole line from being one word
       (so a sentence to translate is not translated in one tap) */
    static func split(_ c: Course, _ text: String, whole: Bool = true) -> [Seg] {
        let parts = text.allMatches("\\s+|[^\\s]+")
        let words: [(Int, String)] = parts.enumerated().filter { !$0.element.isBlank }.map { ($0.offset, clean($0.element)) }
        if !whole && words.count < 2 { return [Seg(id: 0, text: text)] }
        var out: [Seg?] = parts.enumerated().map { Seg(id: $0.offset, text: $0.element) }
        let idx = index(c); var j = 0
        while j < words.count {
            var n = min(5, words.count - j); var g: Gloss? = nil
            while n > 1 {
                if !whole && n == words.count { n -= 1; continue }
                let k = words[j..<(j + n)].map { $0.1 }.joined(separator: " ")
                if let x = idx[k] { g = x; break }
                n -= 1
            }
            if g == nil { n = 1; g = words[j].1.isEmpty ? nil : look(c, words[j].1) }
            let a = words[j].0, b = words[j + n - 1].0
            let key = words[j..<(j + n)].map { $0.1 }.joined(separator: " ")
            if !key.isEmpty {
                out[a] = Seg(id: a, text: parts[a...b].joined(), key: key, g: g)
                if b > a { for x in (a + 1)...b { out[x] = nil } }
            }
            j += n
        }
        return out.compactMap { $0 }
    }

    /* the letters of a word, by name */
    private static let EXTRA = ["أ": "alif with hamza", "إ": "alif with hamza", "آ": "alif madda", "ة": "taa marbooṭa (an “a” ending)",
        "ى": "alif maqṣoora (an “a” ending)", "ء": "hamza (a catch in the voice)", "ؤ": "waaw with hamza", "ئ": "yaa with hamza",
        "چ": "chaa (the Gulf “ch”)", "گ": "gaaf (a hard “g”)", "ڤ": "vaa"]
    static func letters(_ w: String) -> [(String, String)] {
        w.units.filter { !$0.isBlank }.compactMap { ch in (Content.letterBy[ch]?.nm ?? EXTRA[ch]).map { (ch, $0) } }
    }
}

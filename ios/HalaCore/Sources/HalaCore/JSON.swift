import Foundation

/* Saved progress and the course files as plain JSON values. A missing field is Swift's nil (JavaScript's undefined);
   a saved null is .null, so the two are told apart exactly as the website tells them apart. */
enum JSON: Equatable {
    case null
    case bool(Bool)
    case number(Double)
    case string(String)
    case array([JSON])
    case object([String: JSON])

    static let empty = JSON.object([:])

    subscript(_ k: String) -> JSON? {
        get { if case .object(let o) = self { return o[k] }; return nil }
        set {
            var o: [String: JSON]
            if case .object(let x) = self { o = x } else { o = [:] }
            o[k] = newValue; self = .object(o)
        }
    }
    /* a field deeper down; writing creates the objects on the way (rec() in store.js does the same) */
    subscript(path p: [String]) -> JSON? {
        get { var c: JSON? = self; for k in p { c = c?[k] }; return c }
        set {
            guard let k = p.first else { if let v = newValue { self = v }; return }
            if p.count == 1 { self[k] = newValue; return }
            var child = self[k].flatMap { $0.isObject ? $0 : nil } ?? .empty
            child[path: Array(p.dropFirst())] = newValue
            self[k] = child
        }
    }

    var isObject: Bool { if case .object = self { return true }; return false }
    var obj: [String: JSON]? { if case .object(let o) = self { return o }; return nil }
    var arr: [JSON]? { if case .array(let a) = self { return a }; return nil }
    var str: String? { if case .string(let s) = self { return s }; return nil }
    var dbl: Double? { if case .number(let d) = self { return d }; return nil }
    var bool: Bool? { if case .bool(let b) = self { return b }; return nil }

    /* course files: a text field, or "" */
    var s: String { str ?? "" }
    var i: Int { dbl.map { Int($0) } ?? 0 }
    var a: [JSON] { arr ?? [] }
    var o: [String: JSON] { obj ?? [:] }
    var strings: [String] { a.compactMap { $0.str } }
}

extension JSON: Codable {
    init(from decoder: Decoder) throws {
        let c = try decoder.singleValueContainer()
        if c.decodeNil() { self = .null }
        else if let b = try? c.decode(Bool.self) { self = .bool(b) }
        else if let d = try? c.decode(Double.self) { self = .number(d) }
        else if let s = try? c.decode(String.self) { self = .string(s) }
        else if let a = try? c.decode([JSON].self) { self = .array(a) }
        else { self = .object(try c.decode([String: JSON].self)) }
    }
    func encode(to encoder: Encoder) throws {
        var c = encoder.singleValueContainer()
        switch self {
        case .null: try c.encodeNil()
        case .bool(let b): try c.encode(b)
        case .number(let d):
            /* whole numbers without ".0", as JavaScript writes them */
            if d.isFinite && d == d.rounded() && abs(d) < 9e15 { try c.encode(Int64(d)) } else { try c.encode(d) }
        case .string(let s): try c.encode(s)
        case .array(let a): try c.encode(a)
        case .object(let o): try c.encode(o)
        }
    }

    static func parse(_ data: Data) throws -> JSON { try JSONDecoder().decode(JSON.self, from: data) }
    static func parse(_ text: String) throws -> JSON { try parse(Data(text.utf8)) }
    func data() -> Data { (try? JSONEncoder().encode(self)) ?? Data("null".utf8) }
    var text: String { String(decoding: data(), as: UTF8.self) }
}

/* JavaScript's string lengths and searches count UTF-16 units and never join a letter with its vowel marks, unlike
   Swift's characters. The course's rules ("longer than 6", "has this letter in it") are written for JavaScript. */
extension String {
    var jsLen: Int { utf16.count }
    func jsHas(_ s: String) -> Bool { s.isEmpty || range(of: s, options: .literal) != nil }
    func jsStarts(_ p: String) -> Bool { (self as NSString).hasPrefix(p) }
    func jsEnds(_ p: String) -> Bool { (self as NSString).hasSuffix(p) }
    func jsDrop(_ n: Int) -> String { n >= jsLen ? "" : (self as NSString).substring(from: n) }
    func jsDropLast(_ n: Int) -> String { n >= jsLen ? "" : (self as NSString).substring(to: jsLen - n) }
    func jsTake(_ n: Int) -> String { n >= jsLen ? self : (self as NSString).substring(to: n) }
    /* each UTF-16 unit as its own string, as `[...s]` would not but `s.split('')` would (Arabic letters are one unit) */
    var units: [String] { unicodeScalars.map { String($0) } }
    func jsIndex(of s: String) -> Int { let r = (self as NSString).range(of: s, options: .literal); return r.location == NSNotFound ? -1 : r.location }

    func replacing(_ pattern: String, with t: String) -> String {
        guard let re = try? NSRegularExpression(pattern: pattern) else { return self }
        return re.stringByReplacingMatches(in: self, range: NSRange(location: 0, length: jsLen), withTemplate: t)
    }
    func matches(_ pattern: String) -> Bool {
        guard let re = try? NSRegularExpression(pattern: pattern) else { return false }
        return re.firstMatch(in: self, range: NSRange(location: 0, length: jsLen)) != nil
    }
    func allMatches(_ pattern: String) -> [String] {
        guard let re = try? NSRegularExpression(pattern: pattern) else { return [] }
        let ns = self as NSString
        return re.matches(in: self, range: NSRange(location: 0, length: jsLen)).map { ns.substring(with: $0.range) }
    }
    func firstGroup(_ pattern: String) -> String? {
        guard let re = try? NSRegularExpression(pattern: pattern),
              let m = re.firstMatch(in: self, range: NSRange(location: 0, length: jsLen)), m.numberOfRanges > 1,
              m.range(at: 1).location != NSNotFound else { return nil }
        return (self as NSString).substring(with: m.range(at: 1))
    }
    /* split on runs of white space, dropping empty pieces */
    var words: [String] { components(separatedBy: .whitespacesAndNewlines).filter { !$0.isEmpty } }
    var isBlank: Bool { trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }
}

extension Array {
    func at(_ i: Int) -> Element? { i >= 0 && i < count ? self[i] : nil }
    func chunked(_ n: Int) -> [[Element]] { stride(from: 0, to: count, by: n).map { Array(self[$0..<Swift.min($0 + n, count)]) } }
}
extension Sequence where Element: Hashable {
    func uniqued() -> [Element] { var seen = Set<Element>(); return filter { seen.insert($0).inserted } }
}

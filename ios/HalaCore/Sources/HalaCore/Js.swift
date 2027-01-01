import Foundation

/* JavaScript's rules for values in saved progress, so Swift reads them exactly as the website does.
   nil stands for JavaScript's undefined (a missing field); .null is a saved null. Same as Js.kt in the Android app. */
enum Js {
    static func prop(_ e: JSON?, _ k: String) -> JSON? { e?.obj?[k] }

    /* Number(x) / +x */
    static func num(_ e: JSON?) -> Double {
        guard let e else { return .nan }
        switch e {
        case .null: return 0
        case .object: return .nan
        case .array(let a):
            switch a.count {
            case 0: return 0
            case 1:
                let x = a[0]
                if case .array = x { return num(x) }
                if case .object = x { return num(x) }
                return num(.string(str(x)))
            default: return .nan
            }
        case .string(let s): return strToNum(s)
        case .bool(let b): return b ? 1 : 0
        case .number(let d): return d
        }
    }

    /* String(x) */
    static func str(_ e: JSON?) -> String {
        guard let e else { return "undefined" }
        switch e {
        case .null: return "null"
        case .string(let s): return s
        case .bool(let b): return b ? "true" : "false"
        case .number(let d): return numText(d)
        case .array(let a): return a.map { $0 == .null ? "" : str($0) }.joined(separator: ",")
        case .object: return "[object Object]"
        }
    }
    static func numText(_ d: Double) -> String {
        if d.isNaN { return "NaN" }
        if d.isInfinite { return d > 0 ? "Infinity" : "-Infinity" }
        if d == d.rounded() && abs(d) < 1e21 { return String(format: "%.0f", d) == "-0" ? "0" : String(format: "%.0f", d) }
        return "\(d)"
    }

    static func strToNum(_ s0: String) -> Double {
        let s = s0.trimmingCharacters(in: CharacterSet.whitespacesAndNewlines.union(CharacterSet(charactersIn: "\u{FEFF}")))
        if s.isEmpty { return 0 }
        let lower = s.lowercased()
        for (p, radix) in [("0x", 16), ("0o", 8), ("0b", 2)] where lower.hasPrefix(p) {
            return Int64(s.dropFirst(2), radix: radix).map(Double.init) ?? .nan
        }
        if s == "Infinity" || s == "+Infinity" { return .infinity }
        if s == "-Infinity" { return -.infinity }
        if !s.matches(#"^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$"#) { return .nan }
        return Double(s) ?? .nan
    }

    static func truthy(_ e: JSON?) -> Bool {
        guard let e else { return false }
        switch e {
        case .null: return false
        case .object, .array: return true
        case .string(let s): return !s.isEmpty
        case .bool(let b): return b
        case .number(let d): return d != 0 && !d.isNaN
        }
    }

    /* === for the values saved progress holds (objects are never equal to each other here) */
    static func strictEq(_ a: JSON?, _ b: JSON?) -> Bool {
        guard let a, let b else { return a == nil && b == nil }
        switch (a, b) {
        case (.null, .null): return true
        case (.string(let x), .string(let y)): return x == y
        case (.bool(let x), .bool(let y)): return x == y
        case (.number(let x), .number(let y)): return x == y
        default: return false
        }
    }

    /* a < b */
    static func less(_ a: JSON?, _ b: JSON?) -> Bool {
        let pa = cmp(a), pb = cmp(b)
        if case .s(let x) = pa, case .s(let y) = pb { return jsLess(x, y) }
        return pa.n < pb.n
    }
    private enum P { case s(String), d(Double)
        var n: Double { switch self { case .s(let s): return Js.strToNum(s); case .d(let d): return d } }
    }
    private static func cmp(_ e: JSON?) -> P {
        switch e {
        case .object?, .array?: return .s(str(e))
        case .string(let s)?: return .s(s)
        default: return .d(num(e))
        }
    }
    /* JavaScript compares strings by UTF-16 units */
    private static func jsLess(_ a: String, _ b: String) -> Bool { a.utf16.lexicographicallyPrecedes(b.utf16) }

    /* dv in util.js: a "y-m-d" day as a number that sorts like the day (0 if there is none). JavaScript gives the time
       at local midnight; the day count since 1970 sorts the same way and gives the same whole days between two days. */
    static func dv(_ e: JSON?) -> Int64 {
        if !truthy(e) { return 0 }
        let parts = str(e).components(separatedBy: "-")
        func part(_ i: Int) -> Double { i < parts.count ? strToNum(parts[i]) : .nan }
        let y0 = part(0), m = part(1), d = part(2)
        if !y0.isFinite || !m.isFinite || !d.isFinite { return 0 }
        var y = sat(y0)
        if (0...99).contains(y) { y += 1900 }   /* new Date(y,…) reads 0–99 as 1900–1999 */
        /* new Date(y, m-1, d) lets the month and day run over (Feb 30 is Mar 2) */
        let months = y.multipliedReportingOverflow(by: 12)
        guard !months.overflow else { return 0 }
        let mm = months.partialValue.addingReportingOverflow(sat(m) - 1)
        guard !mm.overflow, abs(y) < 1_000_000_000 else { return 0 }
        let yy = Int64((Double(mm.partialValue) / 12).rounded(.down)), mo = mm.partialValue - yy * 12 + 1
        guard abs(yy) < 1_000_000_000 else { return 0 }
        let r = daysFromCivil(yy, mo, 1).addingReportingOverflow(sat(d) - 1)
        /* past year ±999999999 Android's dates give up, and so 0 */
        return r.overflow || abs(r.partialValue) > 365_241_780_471 ? 0 : r.partialValue
    }
    /* Double -> whole number, the way Kotlin's toLong does (towards zero, limited to the range) */
    static func sat(_ d: Double) -> Int64 {
        if d.isNaN { return 0 }
        if d >= 9.2e18 { return Int64.max }
        if d <= -9.2e18 { return Int64.min }
        return Int64(d.rounded(.towardZero))
    }
    /* days since 1970-01-01 of a calendar date (proleptic Gregorian, as JavaScript dates are) */
    static func daysFromCivil(_ y0: Int64, _ m: Int64, _ d: Int64) -> Int64 {
        let y = m <= 2 ? y0 - 1 : y0
        let era = (y >= 0 ? y : y - 399) / 400
        let yoe = y - era * 400
        let doy = (153 * (m + (m > 2 ? -3 : 9)) + 2) / 5 + d - 1
        let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy
        return era * 146097 + doe - 719468
    }
}

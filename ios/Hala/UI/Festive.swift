import SwiftUI
import Observation

/* Special days (src/ui/festive.js): on the Gulf's big celebrations the app dresses up. The sadu stripes are woven in
   the day's colours, a slim banner on the Learn tab teaches the day's greeting, and on joyful days confetti falls
   once a year on this device. × hides the banner for the day. Debug builds preview a day with -fest <key>. */
@Observable
final class Festive {
    static let shared = Festive()
    private(set) var day: FestDay?
    private var preview = false
    private let d = UserDefaults.standard
    private var yearKey: String { "fest-\(Calendar.current.component(.year, from: Date()))-\(day?.key ?? "")" }
    var closedNow = false
    @ObservationIgnored private var rained = false

    func start() {
        day = today()
        #if DEBUG
        if let k = d.string(forKey: "fest") { preview = true; day = k == "off" ? nil : Content.shared.days.first { $0.key == k } }
        #endif
    }
    /* the Islamic month and day of a date, from the Umm al-Qura calendar */
    private func hijri(_ date: Date) -> String {
        let cal = Calendar(identifier: .islamicUmmAlQura)
        let noon = Calendar.current.date(bySettingHour: 12, minute: 0, second: 0, of: date) ?? date
        let c = cal.dateComponents([.month, .day], from: noon)
        return "\(c.month ?? 0)-\(c.day ?? 0)"
    }
    private func isToday(_ f: FestDay, _ t: Date) -> Bool {
        let cal = Calendar.current
        if let dt = f.date, dt.count >= 3 {
            let y = cal.component(.year, from: t)
            guard let s = cal.date(from: DateComponents(year: y, month: dt[0], day: dt[1])) else { return false }
            let day0 = cal.startOfDay(for: t)
            return day0 >= s && day0 < cal.date(byAdding: .day, value: dt[2], to: s)!
        }
        if let h = f.hijri, h.count >= 4 {   /* one of the day's days, or up to `early` days before it */
            let (m, dd, len, early) = (h[0], h[1], h[2], h[3])
            return (-early..<len).contains { k in hijri(cal.date(byAdding: .day, value: -k, to: t)!) == "\(m)-\(dd)" }
        }
        return false
    }
    /* which day it is today, if any: the first that matches */
    private func today() -> FestDay? { let t = Date(); return Content.shared.days.first { isToday($0, t) } }

    var closed: Bool { !preview && d.bool(forKey: yearKey + "-closed") }
    func close() { d.set(true, forKey: yearKey + "-closed"); closedNow = true }
    /* confetti once a year on this device (every time in a preview) */
    func takeConfetti() -> Bool {
        guard let f = day, let cf = f.cf, !cf.isEmpty, !rained, preview || !d.bool(forKey: yearKey + "-confetti") else { return false }
        rained = true; d.set(true, forKey: yearKey + "-confetti"); return true
    }
    /* the sadu stripe's colours: background, diamonds, their centres, dots */
    var stripe: [Color] {
        if let f = day { return [Color(css: f.bg), Color(css: f.fg), Color(css: f.bg), Color(css: f.acc)] }
        return [Color(hex: 0x1B1414), Color(hex: 0xC0352B), Color(hex: 0xF6EFE3), Color(hex: 0xF0A81C)]
    }
}

/* the banner on the Learn tab */
struct FestBanner: View {
    var body: some View {
        let fs = Festive.shared
        if let d = fs.day, !fs.closed, !fs.closedNow {
            let bg = Color(css: d.bg), fg = Color(css: d.fg), acc = Color(css: d.acc)
            HStack(spacing: 0) {
                Edge(d: d, fg: fg, acc: acc).frame(width: 30)
                ZStack(alignment: .topTrailing) {
                    VStack(spacing: 2) {
                        Text(d.ar).font(.naskh(26)).foregroundStyle(fg)
                        Text(d.kick.uppercased()).font(.readex(12, .semibold)).kerning(1.2).foregroundStyle(acc)
                        Text(d.en).font(.readex(20, .bold)).foregroundStyle(fg)
                        Text(d.tr).font(.readex(14, .semibold)).foregroundStyle(acc)
                        (Text((d.wl.isEmpty ? (d.date != nil ? "Today’s word" : "Say it back") : d.wl) + ": ")
                         + Text(d.word.at(0).flatMap { $0 } ?? "").font(.naskh(16))
                         + Text(" (\(d.word.at(1).flatMap { $0 } ?? ""))" + ((d.word.at(2).flatMap { $0 }).flatMap { $0.isEmpty ? nil : ", \($0)" } ?? "")))
                            .font(.readex(13)).foregroundStyle(fg.opacity(0.92)).padding(.top, 2)
                        if !d.also.isEmpty { Text(d.also).font(.readex(13)).foregroundStyle(fg.opacity(0.8)).padding(.top, 2) }
                    }
                    .multilineTextAlignment(.center).frame(maxWidth: .infinity)
                    .padding(.leading, 10).padding(.trailing, 40).padding(.vertical, 10)
                    Button { fs.close() } label: { Text("×").font(.readex(24)).foregroundStyle(fg.opacity(0.75)).frame(width: 36, height: 36) }
                        .padding(.top, 6).padding(.trailing, 8)
                }
            }
            .background(bg).clipShape(RoundedRectangle(cornerRadius: 12)).shadow(color: .black.opacity(0.2), radius: 8, y: 3)
            .padding(.horizontal, 16).padding(.top, 16).maxW(1040)
        }
    }
}
/* the art along the banner's left edge */
private struct Edge: View {
    let d: FestDay; let fg, acc: Color
    var body: some View {
        Canvas { ctx, sz in
            let w = sz.width, h = sz.height
            func band(_ rows: [(CGFloat, Color)]) { var y: CGFloat = 0; for (f, col) in rows { ctx.fill(Path(CGRect(x: 0, y: y, width: w, height: h * f + 1)), with: .color(col)); y += h * f } }
            switch d.edge {
            case "serr":   /* the white points of Qatar's and Bahrain's flags, facing in */
                let n = max(1, d.points), step = h / CGFloat(n)
                var p = Path(); p.move(to: .zero)
                for i in 0..<n { p.addLine(to: CGPoint(x: w * 0.45, y: CGFloat(i) * step)); p.addLine(to: CGPoint(x: w, y: (CGFloat(i) + 0.5) * step)); p.addLine(to: CGPoint(x: w * 0.45, y: CGFloat(i + 1) * step)) }
                p.addLine(to: CGPoint(x: 0, y: h)); p.closeSubpath(); ctx.fill(p, with: .color(fg))
            case "kw":
                band([(0.34, Color(hex: 0x007A3D)), (0.33, .white), (0.33, Color(hex: 0xCE1126))])
                var p = Path(); p.move(to: .zero); p.addLine(to: CGPoint(x: w * 0.55, y: h * 0.33)); p.addLine(to: CGPoint(x: w * 0.55, y: h * 0.67)); p.addLine(to: CGPoint(x: 0, y: h)); p.closeSubpath()
                ctx.fill(p, with: .color(Color(hex: 0x1D1512)))
            case "ae": band([(0.34, Color(hex: 0x00732F)), (0.33, .white), (0.33, Color(hex: 0x1D1512))]); ctx.fill(Path(CGRect(x: 0, y: 0, width: w * 0.42, height: h)), with: .color(Color(hex: 0xEF3340)))
            case "om": band([(0.34, .white), (0.33, Color(hex: 0xC8102E)), (0.33, Color(hex: 0x008000))]); ctx.fill(Path(CGRect(x: 0, y: 0, width: w * 0.42, height: h)), with: .color(Color(hex: 0xC8102E)))
            case "plain": ctx.fill(Path(CGRect(x: 0, y: 0, width: w * 0.62, height: h)), with: .color(fg)); ctx.fill(Path(CGRect(x: w * 0.72, y: 0, width: w * 0.06, height: h)), with: .color(fg.opacity(0.5)))
            case "crescent":
                let s = min(w, 34); var c2 = ctx; c2.translateBy(x: (w - s) / 2, y: (h - s) / 2); c2.scaleBy(x: s / 40, y: s / 40)
                c2.fill(SVG.path("M25 6a14 14 0 1 0 9 24A12 12 0 1 1 25 6Z"), with: .color(acc))
                c2.fill(SVG.path("M31 9l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3Z"), with: .color(fg))
            default:   /* a woven band (.fest-woven): the sadu pattern running down, between two lines */
                let bw: CGFloat = 14, x0 = (w - bw) / 2
                ctx.fill(Path(CGRect(x: x0 - 4, y: 0, width: bw + 8, height: h)), with: .color(fg))
                var c2 = ctx; c2.translateBy(x: x0, y: 0); c2.clip(to: Path(CGRect(x: 0, y: 0, width: bw, height: h)))
                Sadu.draw(c2, CGSize(width: bw, height: h), [Color(css: d.bg), fg, Color(css: d.bg), acc], true)
            }
        }
    }
}

/* confetti in the day's colours: small diamonds falling once, then gone */
struct FestConfetti: View {
    @State private var on = false
    @State private var t0 = Date()
    private struct P { let x: CGFloat; let col: Color; let delay, dur, dx, r, s: Double }
    @State private var ps: [P] = []
    var body: some View {
        Group {
            if on {
                TimelineView(.animation) { tl in
                    Canvas { ctx, sz in
                        let sec = tl.date.timeIntervalSince(t0)
                        for p in ps where sec >= p.delay {
                            let f = min(1, max(0, (sec - p.delay) / p.dur))
                            var c = ctx
                            c.translateBy(x: p.x * sz.width + p.dx * f, y: -24 + (sz.height * 1.1 + 24) * f)
                            c.rotate(by: .degrees(45 + p.r * f))
                            let s = 12 * p.s
                            c.fill(Path(roundedRect: CGRect(x: -s / 2, y: -s / 2, width: s, height: s), cornerRadius: 2), with: .color(p.col.opacity(1 - 0.1 * f)))
                        }
                    }
                }
                .allowsHitTesting(false)
                .task { try? await Task.sleep(nanoseconds: 5_200_000_000); on = false }
            }
        }
        .onAppear {
            guard let d = Festive.shared.day, Festive.shared.takeConfetti() else { return }
            let cols = (d.cf ?? []).map { Color(css: $0) }
            ps = (0..<70).map { i in P(x: .random(in: 0...1), col: cols[i % cols.count], delay: .random(in: 0...0.9), dur: 2.4 + .random(in: 0...1.6),
                                       dx: .random(in: -80...80), r: .random(in: -360...360), s: 0.6 + .random(in: 0...0.8)) }
            t0 = Date(); on = true
        }
    }
}

/* a lesson's confetti (src/ui/confetti.js): rug colours bursting up from both sides, then falling */
struct Burst: View {
    let big: Bool; var delay: Double = 0
    private final class P { var x, y, vx, vy, r: Double; let vr, s: Double; let c: Color; let d: Bool
        init(_ x: Double, _ y: Double, _ vx: Double, _ vy: Double, _ r: Double, _ vr: Double, _ s: Double, _ c: Color, _ d: Bool) {
            self.x = x; self.y = y; self.vx = vx; self.vy = vy; self.r = r; self.vr = vr; self.s = s; self.c = c; self.d = d } }
    @State private var parts: [P] = []
    @State private var start: Date?
    @State private var last: Date?
    @State private var done = false
    var body: some View {
        GeometryReader { geo in
            if !done {
                TimelineView(.animation) { tl in
                    Canvas { ctx, sz in
                        guard let start else { return }
                        let t = tl.date.timeIntervalSince(start) * 1000, dur = big ? 3600.0 : 2600.0
                        /* the website steps once a frame at 60 frames a second */
                        let steps = Int((tl.date.timeIntervalSince(last ?? start)) * 60)
                        if steps > 0 { for _ in 0..<min(steps, 5) { for p in parts { p.vy += 0.22; p.vx *= 0.99; p.vy *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr } }
                            DispatchQueue.main.async { last = tl.date; if t >= dur { done = true } } }
                        let a = min(1, max(0, 1 - max(0, t - dur + 800) / 800))
                        for p in parts {
                            var c = ctx; c.translateBy(x: p.x, y: p.y); c.rotate(by: .radians(p.r))
                            if p.d { var path = Path(); path.move(to: CGPoint(x: 0, y: -p.s * 0.7)); path.addLine(to: CGPoint(x: p.s * 0.7, y: 0))
                                path.addLine(to: CGPoint(x: 0, y: p.s * 0.7)); path.addLine(to: CGPoint(x: -p.s * 0.7, y: 0)); path.closeSubpath()
                                c.fill(path, with: .color(p.c.opacity(a))) }
                            else { c.fill(Path(CGRect(x: -p.s / 2, y: -p.s / 4, width: p.s, height: p.s / 2)), with: .color(p.c.opacity(a))) }
                        }
                    }
                }
                .allowsHitTesting(false)
                .task {
                    try? await Task.sleep(nanoseconds: UInt64(delay * 1e9))
                    let col = [0xC0352B, 0xE9A21B, 0xF6EFE3, 0x0F6F78, 0x8A1A14, 0xF0A81C].map { Color(hex: UInt32($0)) }
                    let W = geo.size.width, H = geo.size.height
                    parts = (0..<(big ? 220 : 120)).map { i in
                        let side = i % 2; let sp = 8 + Double.random(in: 0...(big ? 11 : 8))
                        let ang = -Double.pi / 2 + (side == 1 ? -1 : 1) * (0.25 + Double.random(in: 0...0.55))
                        return P(side == 1 ? W : 0, H * 0.72, abs(cos(ang) * sp) * (side == 1 ? -1 : 1), sin(ang) * sp, .random(in: 0...6.28),
                                 (Double.random(in: 0...1) - 0.5) * 0.3, 5 + .random(in: 0...6), col.randomElement()!, Double.random(in: 0...1) < 0.35)
                    }
                    start = Date(); last = start
                }
            }
        }
        .ignoresSafeArea()
    }
}

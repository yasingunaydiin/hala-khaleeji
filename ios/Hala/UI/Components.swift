import SwiftUI
import UIKit

/* SVG path data from the website's icons (src/ui/icons.js), drawn natively */
enum SVG {
    private static var cache: [String: Path] = [:]
    static func path(_ d: String) -> Path {
        if let p = cache[d] { return p }
        let p = parse(d); cache[d] = p; return p
    }
    private static func parse(_ d: String) -> Path {
        var toks: [String] = []
        var cur = ""
        func flush() { if !cur.isEmpty { toks.append(cur); cur = "" } }
        var prevE = false
        for ch in d {
            if ch.isLetter && ch != "e" && ch != "E" { flush(); toks.append(String(ch)); prevE = false; continue }
            if ch == "," || ch == " " || ch == "\n" { flush(); prevE = false; continue }
            if ch == "-" && !cur.isEmpty && !prevE { flush() }
            if ch == "." && cur.contains(".") && !prevE { flush() }
            cur.append(ch); prevE = ch == "e" || ch == "E"
        }
        flush()
        var p = Path(); var i = 0; var cmd = "M"
        var pt = CGPoint.zero, start = CGPoint.zero, lastC: CGPoint? = nil, lastQ: CGPoint? = nil
        func num() -> CGFloat { defer { i += 1 }; return CGFloat(Double(toks[i]) ?? 0) }
        func hasNum() -> Bool { i < toks.count && Double(toks[i]) != nil }
        while i < toks.count {
            if !hasNum() { cmd = toks[i]; i += 1 }
            let rel = cmd == cmd.lowercased() && cmd != "Z" && cmd != "z"
            let o = rel ? pt : .zero
            func P(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: o.x + x, y: o.y + y) }
            switch cmd.uppercased() {
            case "M": pt = P(num(), num()); p.move(to: pt); start = pt; cmd = rel ? "l" : "L"; lastC = nil; lastQ = nil
            case "L": pt = P(num(), num()); p.addLine(to: pt); lastC = nil; lastQ = nil
            case "H": pt = CGPoint(x: (rel ? pt.x : 0) + num(), y: pt.y); p.addLine(to: pt); lastC = nil; lastQ = nil
            case "V": pt = CGPoint(x: pt.x, y: (rel ? pt.y : 0) + num()); p.addLine(to: pt); lastC = nil; lastQ = nil
            case "C": let c1 = P(num(), num()), c2 = P(num(), num()); pt = P(num(), num()); p.addCurve(to: pt, control1: c1, control2: c2); lastC = c2; lastQ = nil
            case "S": let c1 = lastC.map { CGPoint(x: 2 * pt.x - $0.x, y: 2 * pt.y - $0.y) } ?? pt
                let c2 = P(num(), num()); pt = P(num(), num()); p.addCurve(to: pt, control1: c1, control2: c2); lastC = c2; lastQ = nil
            case "Q": let c = P(num(), num()); pt = P(num(), num()); p.addQuadCurve(to: pt, control: c); lastQ = c; lastC = nil
            case "T": let c = lastQ.map { CGPoint(x: 2 * pt.x - $0.x, y: 2 * pt.y - $0.y) } ?? pt; pt = P(num(), num()); p.addQuadCurve(to: pt, control: c); lastQ = c; lastC = nil
            case "A":
                let rx = num(), ry = num(), rot = num(), large = num() != 0, sweep = num() != 0, end = P(num(), num())
                arc(&p, pt, end, rx, ry, rot, large, sweep); pt = end; lastC = nil; lastQ = nil
            case "Z": p.closeSubpath(); pt = start; lastC = nil; lastQ = nil
            default: i += 1
            }
        }
        return p
    }
    /* an SVG arc as cubic curves (the endpoint form, converted to centre form) */
    private static func arc(_ p: inout Path, _ a: CGPoint, _ b: CGPoint, _ rx0: CGFloat, _ ry0: CGFloat, _ deg: CGFloat, _ large: Bool, _ sweep: Bool) {
        if rx0 == 0 || ry0 == 0 { p.addLine(to: b); return }
        let phi = deg * .pi / 180, cp = cos(phi), sp = sin(phi)
        let dx = (a.x - b.x) / 2, dy = (a.y - b.y) / 2
        let x1 = cp * dx + sp * dy, y1 = -sp * dx + cp * dy
        var rx = abs(rx0), ry = abs(ry0)
        let l = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry); if l > 1 { rx *= sqrt(l); ry *= sqrt(l) }
        var f = sqrt(max(0, (rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1) / (rx * rx * y1 * y1 + ry * ry * x1 * x1)))
        if large == sweep { f = -f }
        let cxp = f * rx * y1 / ry, cyp = -f * ry * x1 / rx
        let cx = cp * cxp - sp * cyp + (a.x + b.x) / 2, cy = sp * cxp + cp * cyp + (a.y + b.y) / 2
        func ang(_ ux: CGFloat, _ uy: CGFloat, _ vx: CGFloat, _ vy: CGFloat) -> CGFloat { atan2(ux * vy - uy * vx, ux * vx + uy * vy) }
        let t1 = ang(1, 0, (x1 - cxp) / rx, (y1 - cyp) / ry)
        var dt = ang((x1 - cxp) / rx, (y1 - cyp) / ry, (-x1 - cxp) / rx, (-y1 - cyp) / ry)
        if !sweep && dt > 0 { dt -= 2 * .pi } else if sweep && dt < 0 { dt += 2 * .pi }
        let n = Int(ceil(abs(dt) / (.pi / 2))); let step = dt / CGFloat(n)
        let k = 4 / 3 * tan(step / 4)
        func pt(_ t: CGFloat) -> CGPoint { CGPoint(x: cx + rx * cos(t) * cp - ry * sin(t) * sp, y: cy + rx * cos(t) * sp + ry * sin(t) * cp) }
        func dv(_ t: CGFloat) -> CGPoint { CGPoint(x: -rx * sin(t) * cp - ry * cos(t) * sp, y: -rx * sin(t) * sp + ry * cos(t) * cp) }
        var t = t1
        for _ in 0..<n {
            let p0 = pt(t), p3 = pt(t + step), d0 = dv(t), d3 = dv(t + step)
            p.addCurve(to: p3, control1: CGPoint(x: p0.x + k * d0.x, y: p0.y + k * d0.y), control2: CGPoint(x: p3.x - k * d3.x, y: p3.y - k * d3.y))
            t += step
        }
    }
}

/* one or more paths in a box of `box` units, scaled to the view, filled or stroked */
struct Icon: View {
    struct Part { var d: String; var fill: Color? = nil; var stroke: Color? = nil; var width: CGFloat = 1.4 }
    let box: CGFloat; let parts: [Part]; var size: CGFloat = 24
    var body: some View {
        Canvas { ctx, sz in
            let k = min(sz.width, sz.height) / box
            ctx.scaleBy(x: k, y: k)
            for p in parts {
                let path = SVG.path(p.d)
                if let f = p.fill { ctx.fill(path, with: .color(f)) }
                if let s = p.stroke { ctx.stroke(path, with: .color(s), style: StrokeStyle(lineWidth: p.width, lineCap: .round, lineJoin: .round)) }
            }
        }
        .frame(width: size, height: size)
    }
}

/* a diamond rating, like IC.dia: filled when earned */
struct Diamond: View {
    @Environment(\.hala) var c
    var on: Bool; var size: CGFloat = 20; var color: Color? = nil
    var body: some View {
        Icon(box: 20, parts: on ? [.init(d: "M10 1.5L18.5 10L10 18.5L1.5 10Z", fill: color ?? c.gold, stroke: c.blk), .init(d: "M10 6.5L13.5 10L10 13.5L6.5 10Z", fill: c.cream)]
                               : [.init(d: "M10 1.5L18.5 10L10 18.5L1.5 10Z", stroke: c.warp)], size: size)
    }
}
struct Diamonds: View { var n: Int; var size: CGFloat = 16
    var body: some View { HStack(spacing: 2) { ForEach(0..<3, id: \.self) { Diamond(on: $0 < n, size: size) } } }
}
enum Icons {
    static func test(_ color: Color, _ size: CGFloat = 26) -> Icon { Icon(box: 24, parts: [.init(d: "M9 3h6l1 3H8z", stroke: color, width: 2),
        .init(d: "M7 5h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z", stroke: color, width: 2), .init(d: "M9 12l2 2 4-4", stroke: color, width: 2)], size: size) }
    static func fire(_ size: CGFloat = 20) -> Icon { Icon(box: 24, parts: [.init(d: "M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z", fill: Color(hex: 0xF0A81C)),
        .init(d: "M12 12c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z", fill: Color(hex: 0xFFE08A))], size: size) }
    static func lock(_ color: Color, _ size: CGFloat = 22) -> Icon { Icon(box: 24, parts: [.init(d: "M7.5 10h9a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-2.5 2.5h-9a2.5 2.5 0 0 1-2.5-2.5v-5a2.5 2.5 0 0 1 2.5-2.5z", fill: color),
        .init(d: "M8 10V7.5a4 4 0 0 1 8 0V10", stroke: color, width: 2.4)], size: size) }
    static func speaker(_ color: Color, _ size: CGFloat = 24) -> Icon { Icon(box: 24, parts: [.init(d: "M4 9h4l5-4v14l-5-4H4z", fill: color),
        .init(d: "M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12", stroke: color, width: 2)], size: size) }
    static func mute(_ color: Color, _ size: CGFloat = 24) -> Icon { Icon(box: 24, parts: [.init(d: "M4 9h4l5-4v14l-5-4H4z", fill: color),
        .init(d: "M17 9.5l5 5M22 9.5l-5 5", stroke: color, width: 2)], size: size) }
    static func close(_ color: Color, _ size: CGFloat = 22) -> Icon { Icon(box: 24, parts: [.init(d: "M6 6L18 18M18 6L6 18", stroke: color, width: 2.6)], size: size) }
    static func star(_ size: CGFloat = 20) -> Icon { Icon(box: 24, parts: [.init(d: "M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z", fill: Color(hex: 0xE9A21B))], size: size) }
    static func flag(_ color: Color, _ size: CGFloat = 20) -> Icon { Icon(box: 24, parts: [.init(d: "M5 21V4M5 4h11l-2 4 2 4H5", stroke: color, width: 2)], size: size) }
    static func thumb(_ color: Color, _ size: CGFloat = 17) -> Icon { Icon(box: 24, parts: [.init(d: "M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3zM7 10l4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7", stroke: color, width: 2)], size: size) }
}

/* the course's pictures: band patterns (pat/<id>.png), flags (pat/c-<cc>.png) and landmarks (lm/<cc>-<n>.png) */
enum Pics {
    private static var cache: [String: UIImage] = [:]
    static func image(_ path: String) -> UIImage? {
        if let i = cache[path] { return i }
        guard let i = UIImage(contentsOfFile: Content.url(path).path) else { return nil }
        cache[path] = i; return i
    }
    static func patFile(_ b: Band) -> String { b.mot.isEmpty ? "\(b.id).png" : "c-\(b.mot).png" }
}
/* a band's woven pattern, repeated across its box at 34 points a tile, as on the website */
struct Pattern: View {
    let file: String; var tile: CGFloat = 34
    var body: some View {
        if let img = Pics.image("pat/" + file) {
            Rectangle().fill(ImagePaint(image: Image(uiImage: img), scale: tile / max(1, img.size.width)))
        } else { Rectangle().fill(Color.gray.opacity(0.2)) }
    }
}
/* a country's flag tile drawn whole (not repeated) */
struct Flag: View {
    let cc: String; var w: CGFloat = 30; var h: CGFloat = 20; var r: CGFloat = 3
    @Environment(\.hala) var c
    var body: some View {
        Group { if let img = Pics.image("pat/c-\(cc).png") { Image(uiImage: img).resizable().scaledToFill() } else { c.line } }
            .frame(width: w, height: h).clipShape(RoundedRectangle(cornerRadius: r))
    }
}
/* bare warp threads: thin vertical lines, for bands not woven yet */
struct Warp: View {
    @Environment(\.hala) var c
    var gap: CGFloat = 9
    var body: some View {
        Canvas { ctx, sz in
            var x = gap / 2
            while x < sz.width { ctx.fill(Path(CGRect(x: x, y: 0, width: 1.5, height: sz.height)), with: .color(c.warp)); x += gap }
        }.background(c.wool)
    }
}

/* the sadu stripe under headers (--sadu in base.css): red diamonds with cream centres and gold dots, or a special day's colours */
struct Sadu: View {
    var height: CGFloat = 14
    var colors: [Color]? = nil
    var vertical = false
    var body: some View {
        Canvas { ctx, sz in Sadu.draw(ctx, sz, colors ?? Festive.shared.stripe, vertical) }
            .frame(width: vertical ? height : nil, height: vertical ? nil : height)
    }
    static func draw(_ ctx: GraphicsContext, _ sz: CGSize, _ cs: [Color], _ vertical: Bool) {
        let k = (vertical ? sz.width : sz.height) / 14
        guard k > 0, sz.width > 0, sz.height > 0 else { return }
        ctx.fill(Path(CGRect(origin: .zero, size: sz)), with: .color(cs[0]))
        func dia(_ cx: CGFloat, _ cy: CGFloat, _ r: CGFloat, _ col: Color, _ off: CGFloat) {
            var p = Path()
            let (x, y) = vertical ? (cx * k, cy * k + off) : (cx * k + off, cy * k)
            p.move(to: CGPoint(x: x, y: y - r * k)); p.addLine(to: CGPoint(x: x + r * k, y: y))
            p.addLine(to: CGPoint(x: x, y: y + r * k)); p.addLine(to: CGPoint(x: x - r * k, y: y)); p.closeSubpath()
            ctx.fill(p, with: .color(col))
        }
        func dot(_ x: CGFloat, _ y: CGFloat) { ctx.fill(Path(ellipseIn: CGRect(x: x - 1.6 * k, y: y - 1.6 * k, width: 3.2 * k, height: 3.2 * k)), with: .color(cs[3])) }
        let tile = 28 * k; var p: CGFloat = 0
        let len = vertical ? sz.height : sz.width
        while p < len + tile {
            if vertical {
                dia(7, 7, 6, cs[1], p); dia(7, 21, 6, cs[1], p); dia(7, 7, 3, cs[2], p); dia(7, 21, 3, cs[2], p)
                dot(7 * k, 14 * k + p); dot(7 * k, p)
            } else {
                dia(7, 7, 6, cs[1], p); dia(21, 7, 6, cs[1], p); dia(7, 7, 3, cs[2], p); dia(21, 7, 3, cs[2], p)
                dot(14 * k + p, 7 * k); dot(p, 7 * k)
            }
            p += tile
        }
    }
}

/* Hala's chunky button: it sinks when pressed, with a light tap */
struct HalaButton: View {
    @Environment(\.hala) var c
    let text: String
    var enabled = true; var ghost = false; var color: Color? = nil; var small = false; var ink: Color? = nil; var wide = true
    let action: () -> Void
    init(_ text: String, enabled: Bool = true, ghost: Bool = false, color: Color? = nil, small: Bool = false, ink: Color? = nil, wide: Bool = true, action: @escaping () -> Void) {
        self.text = text; self.enabled = enabled; self.ghost = ghost; self.color = color; self.small = small; self.ink = ink; self.wide = wide; self.action = action
    }
    var body: some View {
        Button { UIImpactFeedbackGenerator(style: .light).impactOccurred(); action() } label: {
            Text(text.uppercased()).font(.readex(small ? 13 : 15, .bold)).kerning(1).multilineTextAlignment(.center)
                .padding(.horizontal, small ? 14 : 18).padding(.vertical, small ? 9 : 14)
                .frame(maxWidth: wide ? .infinity : nil, minHeight: small ? 36 : 48)
        }
        .buttonStyle(Chunky(bg: !enabled ? c.line : ghost ? c.card : (color ?? c.red), fg: !enabled ? c.mut : ghost ? (ink ?? c.ink) : .white,
                            edge: !enabled || ghost ? c.line : (color ?? c.red).mix(.black, 0.28), border: ghost ? c.line : nil))
        .disabled(!enabled)
    }
    struct Chunky: ButtonStyle {
        let bg, fg, edge: Color; let border: Color?
        func makeBody(configuration: Configuration) -> some View {
            let down = configuration.isPressed
            configuration.label.foregroundStyle(fg)
                .background(RoundedRectangle(cornerRadius: 14).fill(bg))
                .overlay { if let border { RoundedRectangle(cornerRadius: 14).strokeBorder(border, lineWidth: 2) } }
                .offset(y: down ? 4 : 0)
                .background(RoundedRectangle(cornerRadius: 14).fill(edge).offset(y: 4))
                .padding(.bottom, 4)
                .animation(.easeOut(duration: 0.08), value: down)
        }
    }
}
extension Color {
    /* this colour with `a` of another laid over it */
    func mix(_ o: Color, _ a: Double) -> Color {
        let x = UIColor(self).cgColor.components ?? [0, 0, 0, 1], y = UIColor(o).cgColor.components ?? [0, 0, 0, 1]
        func ch(_ v: [CGFloat], _ i: Int) -> Double { Double(v.count >= 3 ? v[i] : v[0]) }
        return Color(.sRGB, red: ch(x, 0) * (1 - a) + ch(y, 0) * a, green: ch(x, 1) * (1 - a) + ch(y, 1) * a, blue: ch(x, 2) * (1 - a) + ch(y, 2) * a)
    }
}

/* a letter's practice level: five steps, red as they fill, all gold once mastered; `new` pops the step just earned */
struct LmBar: View {
    @Environment(\.hala) var c
    var n: Int; var large = false; var new = -1
    @State private var shown = false
    var body: some View {
        HStack(spacing: large ? 4 : 2) {
            ForEach(0..<5, id: \.self) { i in
                let target = i < n ? (n >= 5 ? c.gold : c.red) : c.line
                RoundedRectangle(cornerRadius: large ? 2 : 1).fill(i == new && !shown ? c.line : target)
            }
        }
        .frame(height: large ? 12 : 6)
        .animation(.easeInOut(duration: 0.5), value: shown)
        .task { if new >= 0 { try? await Task.sleep(nanoseconds: 350_000_000); shown = true } }
    }
}

/* a round button that plays a clip */
struct Say: View {
    @Environment(\.hala) var c
    let text: String; var size: CGFloat = 48; var v: String? = nil
    var body: some View {
        Button { Hala.shared.speaker.say(text, v: v) } label: {
            Icons.speaker(c.ink, size * 0.5).frame(width: size, height: size)
                .background(Circle().fill(c.wool)).overlay(Circle().strokeBorder(c.line, lineWidth: 1.5))
        }.buttonStyle(.plain)
    }
}
/* the small grey label above a card */
struct Label2: View { @Environment(\.hala) var c; let t: String
    var body: some View { Text(t).font(.readex(16, .semibold)).foregroundStyle(c.mut).padding(.top, 4).padding(.bottom, 8).frame(maxWidth: .infinity, alignment: .leading) }
}
/* Arabic in Naskh, centred unless asked */
struct Ar: View {
    let t: String; let size: CGFloat; var color: Color? = nil; var align: TextAlignment = .center
    @Environment(\.hala) var c
    var body: some View {
        Text(t).font(.naskh(size)).foregroundStyle(color ?? c.ink).multilineTextAlignment(align).lineSpacing(size * 0.25)
            .frame(maxWidth: .infinity, alignment: align == .center ? .center : .trailing)
            .environment(\.layoutDirection, .rightToLeft)
    }
}
func hasAr(_ s: String) -> Bool { s.matches("[\\u0600-\\u06FF]") }

/* a sheet's content scrolls, with Hala's background */
struct SheetBox<C: View>: View {
    @Environment(\.hala) var c
    @ViewBuilder let content: () -> C
    var body: some View {
        ScrollView { VStack(alignment: .leading, spacing: 10) { content() }.padding(20).padding(.bottom, 8) }
            .background(c.bg).presentationDragIndicator(.visible)
    }
}

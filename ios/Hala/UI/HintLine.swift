import SwiftUI

/* rows of views that wrap onto the next line, like Compose's FlowRow */
struct Flow: Layout {
    var spacing: CGFloat = 6; var line: CGFloat = 6; var center = false
    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        let rows = arrange(proposal.width ?? .infinity, subviews)
        let w = rows.map { $0.w }.max() ?? 0, h = rows.reduce(0) { $0 + $1.h } + CGFloat(max(0, rows.count - 1)) * line
        return CGSize(width: proposal.width ?? w, height: h)
    }
    func placeSubviews(in b: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        var y = b.minY
        for r in arrange(b.width, subviews) {
            var x = center ? b.minX + (b.width - r.w) / 2 : b.minX
            for i in r.items { let s = subviews[i].sizeThatFits(.unspecified)
                subviews[i].place(at: CGPoint(x: x, y: y + (r.h - s.height) / 2), proposal: ProposedViewSize(s)); x += s.width + spacing }
            y += r.h + line
        }
    }
    private struct Row { var items: [Int] = []; var w: CGFloat = 0; var h: CGFloat = 0 }
    private func arrange(_ maxW: CGFloat, _ subviews: Subviews) -> [Row] {
        var rows: [Row] = [], cur = Row()
        for (i, v) in subviews.enumerated() {
            let s = v.sizeThatFits(.unspecified)
            if !cur.items.isEmpty && cur.w + spacing + s.width > maxW { rows.append(cur); cur = Row() }
            cur.w += (cur.items.isEmpty ? 0 : spacing) + s.width; cur.h = max(cur.h, s.height); cur.items.append(i)
        }
        if !cur.items.isEmpty { rows.append(cur) }
        return rows
    }
}

/* a line of Arabic with each word (or known phrase) tappable for its meaning (src/ui/hint.js); "___" in a gap sentence stays a gap */
struct HintLine: View {
    @Environment(\.hala) var c
    let text: String; let size: CGFloat; var whole = true; var center = true
    var body: some View {
        let course = Hala.shared.course
        let pieces = text.components(separatedBy: "___").map { Hint.split(course, $0, whole: whole) }
        Flow(spacing: size * 0.28, line: 4, center: center) {
            ForEach(pieces.indices, id: \.self) { pi in
                if pi > 0 { Text("\u{2003}\u{2003}\u{2003}").font(.naskh(size)).overlay(alignment: .bottom) { Rectangle().fill(c.mut).frame(height: 2).offset(y: -size * 0.25) } }
                ForEach(pieces[pi].filter { $0.word }) { s in HintWord(s: s, size: size) }
            }
        }
        .environment(\.layoutDirection, .rightToLeft)
        .frame(maxWidth: .infinity)
    }
}

private struct HintWord: View {
    @Environment(\.hala) var c
    let s: Hint.Seg; let size: CGFloat
    @State private var on = false
    var body: some View {
        Button { on.toggle() } label: {
            Text(s.text).font(.naskh(size)).foregroundStyle(c.ink)
                .padding(.bottom, 4)
                .overlay(alignment: .bottom) {
                    if s.g != nil { Line().stroke(c.warp, style: StrokeStyle(lineWidth: 2, dash: [2, 3])).frame(height: 2).padding(.bottom, 2) }
                }
                .background(RoundedRectangle(cornerRadius: 2).fill(on ? c.wool : .clear))
        }
        .buttonStyle(.plain)
        .popover(isPresented: $on, arrowEdge: .bottom) {
            VStack(alignment: .leading, spacing: 2) {
                if let g = s.g { Text(g.en).font(.readex(17, .semibold)); Text(g.tr).font(.readex(14)).foregroundStyle(c.mut) }
                else { Text("No meaning saved for this word yet").font(.readex(14)).foregroundStyle(c.mut) }
                let ls = Hint.letters(s.key)
                if !ls.isEmpty {
                    Rectangle().fill(c.line).frame(height: 1).padding(.top, 8)
                    Flow(spacing: 6, line: 6) {
                        ForEach(ls.indices, id: \.self) { i in
                            VStack(spacing: 0) {
                                Text(ls[i].0).font(.naskh(22))
                                Text(ls[i].1).font(.readex(11)).foregroundStyle(c.mut).multilineTextAlignment(.center).frame(maxWidth: 90)
                            }.frame(minWidth: 34)
                        }
                    }.environment(\.layoutDirection, .rightToLeft).padding(.top, 8)
                }
            }
            .padding(.horizontal, 14).padding(.vertical, 10).frame(maxWidth: 320)
            .presentationCompactAdaptation(.popover)
            .modifier(HalaTheme())
        }
    }
}
private struct Line: Shape { func path(in r: CGRect) -> Path { var p = Path(); p.move(to: CGPoint(x: 0, y: r.midY)); p.addLine(to: CGPoint(x: r.maxX, y: r.midY)); return p } }

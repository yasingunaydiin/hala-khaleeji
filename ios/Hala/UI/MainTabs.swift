import SwiftUI

/* the top bar (streak and XP) and the tabs along the bottom */
struct MainTabs: View {
    @Environment(\.hala) var c
    let start: (LessonRun) -> Void
    @SceneStorage("tab") private var tab = "learn"
    @State private var switching = false
    var body: some View {
        let h = Hala.shared; let _ = h.version
        let r = h.rules
        VStack(spacing: 0) {
            HStack {
                Button { switching.toggle() } label: { Flag(cc: h.store.dial, w: 30, h: 30, r: 5).padding(4) }
                    .popover(isPresented: $switching, attachmentAnchor: .rect(.bounds), arrowEdge: .top) {
                        DialectPop { switching = false }.presentationCompactAdaptation(.popover)
                    }
                Spacer()
                HStack(spacing: 4) { Icons.fire(20); Text("\(r.streakNow())").font(.readex(16, .bold)).foregroundStyle(.white) }
                HStack(spacing: 4) { Icons.star(20); Text("\(Int(Mj.n(h.store["xp"])))").font(.readex(16, .bold)).foregroundStyle(.white) }.padding(.leading, 14)
            }
            .padding(.horizontal, 16).padding(.vertical, 8)
            .background(c.blk.ignoresSafeArea(edges: .top))
            Sadu()
            Group {
                switch tab {
                case "letters": LettersScreen(start: start)
                case "words": WordsScreen()
                case "profile": ProfileScreen()
                default: LearnScreen(start: start)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            HStack(spacing: 0) {
                ForEach([("learn", "Learn"), ("letters", "Letters"), ("words", "Words"), ("profile", "Profile")], id: \.0) { k, t in
                    Button { tab = k } label: {
                        VStack(spacing: 4) {
                            Text(t).font(.readex(16, tab == k ? .bold : .regular)).foregroundStyle(.white.opacity(tab == k ? 1 : 0.6))
                            Rectangle().fill(tab == k ? c.gold : .clear).frame(width: 28, height: 3)
                        }.frame(maxWidth: .infinity).padding(.vertical, 10).contentShape(Rectangle())
                    }.buttonStyle(.plain)
                }
            }
            .padding(.vertical, 2)
            .background(c.blk.ignoresSafeArea(edges: .bottom))
        }
        .onChange(of: tab, initial: true) { _, t in Cards.shared.onLearn = t == "learn" }
        .task { if h.accounts { await Cards.shared.milestone() } }
        .task(id: h.me?.uid) { if let u = h.me?.uid { await Cards.shared.thanks(u) } }
    }
}

/* the flag in the top bar: a white bubble drops down under it with every country's flag and the bands done in each (dialAsk.js) */
private struct DialectPop: View {
    let dismiss: () -> Void
    var body: some View {
        let h = Hala.shared, r = h.rules, total = r.course.flat.count
        let ink = Color(hex: 0x22150F), line = Color(hex: 0xE6D9C6), mut = Color(hex: 0x6F5E54), red = Color(hex: 0xB3261E)
        VStack(alignment: .leading, spacing: 0) {
            Text("Your dialect").font(.readex(16, .bold)).foregroundStyle(ink).padding(.leading, 2).padding(.bottom, 10)
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 3), spacing: 8) {
                ForEach(Questions.GULF, id: \.self) { k in
                    let on = h.store.dial == k, n = r.bandsIn(k)
                    Button { if !on { h.chooseDialect(k) }; dismiss() } label: {
                        VStack(spacing: 2) {
                            Flag(cc: k).overlay(RoundedRectangle(cornerRadius: 3).strokeBorder(line, lineWidth: 1)).padding(.bottom, 4)
                            Text(Content.shared.dialects[k]?.nm ?? k).font(.readex(14, .bold)).foregroundStyle(ink).multilineTextAlignment(.center)
                            Text(n > 0 ? "\(n) of \(total) bands" : "Not started").font(.readex(11.5)).foregroundStyle(mut).multilineTextAlignment(.center)
                        }
                        .frame(maxWidth: .infinity, maxHeight: .infinity).padding(.horizontal, 4).padding(.top, 9).padding(.bottom, 8)
                        .background(RoundedRectangle(cornerRadius: 12).fill(on ? Color(hex: 0xF6EFE3) : .white))
                        .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(on ? red : line, lineWidth: 2))
                        .background(RoundedRectangle(cornerRadius: 12).fill(on ? red : .clear).offset(y: 3))
                    }.buttonStyle(.plain)
                }
            }
            Text("Each dialect has its own rug, so switching never loses anything.").font(.readex(12.5)).foregroundStyle(mut).padding(.leading, 2).padding(.top, 10)
        }
        .padding(14).frame(width: 340).background(Color.white)
    }
}

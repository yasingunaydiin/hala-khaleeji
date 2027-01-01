import SwiftUI

/* A letter's card: the letter, its sound, its four shapes and an example word (cards.js letterCard). */
struct LetterCard: View {
    @Environment(\.hala) var c
    let l: Letter
    var body: some View {
        VStack(spacing: 4) {
            Say(text: l.ar); Ar(t: l.ar, size: 96)
            Text(l.nm).font(.readex(24, .bold)); Text("Sound: \(l.sndLabel)").foregroundStyle(c.mut)
            Text(l.hint).foregroundStyle(c.mut).multilineTextAlignment(.center)
            HStack {
                ForEach(l.forms.indices, id: \.self) { i in
                    VStack(spacing: 0) { Text(l.forms[i].at(1) ?? "").font(.naskh(30)); Text(l.forms[i].at(0) ?? "").font(.readex(12)).foregroundStyle(c.mut) }.frame(maxWidth: .infinity)
                }
            }.padding(.top, 12)
            HStack(spacing: 10) { Text(l.w).font(.naskh(26)); Text("\(l.wt), \(l.we)").foregroundStyle(c.mut) }.padding(.top, 10)
        }.padding(18).frame(maxWidth: .infinity).card(c)
    }
}

/* A short vowel's card: the mark on ب, where it is written, how it sounds, and examples to tap and hear (cards.js harCard). */
struct HarCard: View {
    @Environment(\.hala) var c
    let v: Har
    var body: some View {
        VStack(spacing: 4) {
            Say(text: v.ar); Ar(t: v.ar, size: 96)
            Text(v.nm).font(.readex(24, .bold)); Text("short “\(v.tr)”").foregroundStyle(c.mut)
            Text("Written as \(v.where_). Say \(v.say).").foregroundStyle(c.mut).multilineTextAlignment(.center).padding(.top, 6)
            HStack(spacing: 8) {
                ForEach((Content.shared.hex[v.k] ?? []).indices, id: \.self) { i in
                    let e = Content.shared.hex[v.k]![i]
                    Button { Hala.shared.speaker.say(e.at(0) ?? "") } label: {
                        VStack(spacing: 2) {
                            Text(e.at(0) ?? "").font(.naskh(26)).foregroundStyle(c.ink)
                            Text((e.at(1) ?? "") + ((e.at(2)).flatMap { $0.isEmpty ? nil : " · \($0)" } ?? "")).font(.readex(13)).foregroundStyle(c.mut).multilineTextAlignment(.center)
                        }.frame(maxWidth: .infinity).padding(8).background(RoundedRectangle(cornerRadius: 10).fill(c.wool))
                    }.buttonStyle(.plain)
                }
            }.padding(.top, 12)
        }.padding(18).frame(maxWidth: .infinity).card(c)
    }
}

/* The Letters tab: the alphabet chart (right to left, like Arabic) and the short vowels, each with its practice level. */
struct LettersScreen: View {
    @Environment(\.hala) var c
    let start: (LessonRun) -> Void
    private enum Pick: Identifiable { case letter(Letter), har(Har)
        var id: String { switch self { case .letter(let l): return l.ar; case .har(let h): return "h" + h.k } } }
    @State private var sheet: Pick?
    var body: some View {
        let h = Hala.shared; let _ = h.version
        let r = h.rules, lmax = r.lmax, learned = r.learned()
        let cols = Array(repeating: GridItem(.flexible(), spacing: 8), count: 4)
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Text("The 28 letters").font(.readex(26, .bold))
                Text("Arabic reads right to left, so the chart does too. Tap a letter to see its four shapes, hear it, and practise it. Each practice run fills one step of its bar and makes the next run harder.")
                    .foregroundStyle(c.mut).padding(.top, 6).padding(.bottom, 10)
                HStack(spacing: 6) {
                    RoundedRectangle(cornerRadius: 3).fill(c.wool).frame(width: 14, height: 14).overlay(RoundedRectangle(cornerRadius: 3).strokeBorder(c.warp, lineWidth: 1.5))
                    Text("Learned in a lesson").font(.readex(13)).foregroundStyle(c.mut).padding(.trailing, 10)
                    RoundedRectangle(cornerRadius: 3).fill(c.card).frame(width: 14, height: 14).overlay(RoundedRectangle(cornerRadius: 3).strokeBorder(c.line, lineWidth: 1.5))
                    Text("Still to come").font(.readex(13)).foregroundStyle(c.mut)
                }.padding(.bottom, 12)
                LazyVGrid(columns: cols, spacing: 8) {
                    ForEach(Content.shared.letters, id: \.ar) { l in
                        Tile(on: learned.contains(l.ar), tap: { h.speaker.say(l.ar); sheet = .letter(l) }) {
                            Text(l.ar).font(.naskh(40))
                            Text(l.nm).font(.readex(16, .semibold)).lineLimit(1).minimumScaleFactor(0.7)
                            Text(l.tr).font(.readex(13)).foregroundStyle(c.mut).lineLimit(1)
                            LmBar(n: r.lmOf(l.ar)).padding(.top, 8).padding(.horizontal, 6)
                        }
                    }
                }.environment(\.layoutDirection, .rightToLeft)
                Text("Short vowels").font(.readex(22, .bold)).padding(.top, 26)
                Text("Arabic writes short vowels as small marks above or below a letter. Most everyday text leaves them out, but learner books, the Quran and children's books use them. Tap a mark to see and hear it.")
                    .foregroundStyle(c.mut).padding(.top, 6).padding(.bottom, 12)
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 3), spacing: 8) {
                    ForEach(Content.shared.harakat, id: \.k) { v in
                        Tile(on: false, tap: { h.speaker.say(v.ar); sheet = .har(v) }) {
                            Text(v.ar).font(.naskh(46)); Text(v.nm).font(.readex(16, .semibold)); Text("short “\(v.tr)”").font(.readex(13)).foregroundStyle(c.mut)
                        }
                    }
                }.environment(\.layoutDirection, .rightToLeft)
                let n = r.lmOf("harakat")
                Button { start(LessonRun.drill(h, "harakat")) } label: {
                    VStack(spacing: 0) {
                        Sadu()
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("Practise short vowels").font(.readex(17, .bold))
                                Text(n >= lmax ? "Mastered. Practise any time to stay sharp." : n > 0 ? "Level \(n) of \(lmax) done" : "Read and hear fatha, damma and kasra").font(.readex(14)).foregroundStyle(c.mut)
                                LmBar(n: n).frame(maxWidth: 220).padding(.top, 8)
                            }.frame(maxWidth: .infinity, alignment: .leading)
                            Text((n >= lmax ? "Again" : n > 0 ? "Level \(n + 1)" : "Start") + " →").font(.readex(16, .semibold)).foregroundStyle(c.acc)
                        }.padding(.horizontal, 16).padding(.vertical, 14)
                    }.card(c, radius: 8).clipShape(RoundedRectangle(cornerRadius: 8))
                }.buttonStyle(.plain).padding(.top, 12)
            }
            .padding(18).maxW()
        }
        .background(c.bg)
        .sheet(item: $sheet) { s in
            SheetBox {
                switch s {
                case .letter(let l):
                    let n = r.lmOf(l.ar)
                    LetterCard(l: l)
                    HStack { Text("Your level").foregroundStyle(c.mut); Spacer(); Text(n >= lmax ? "Mastered" : "\(n) of \(lmax)").font(.readex(16, .bold)) }.padding(.top, 6)
                    LmBar(n: n, large: true)
                    HalaButton(n >= lmax ? "Practise again" : n > 0 ? "Practise level \(n + 1)" : "Start practising") { sheet = nil; start(LessonRun.drill(h, l.ar)) }.padding(.top, 8)
                case .har(let v):
                    HarCard(v: v)
                    HalaButton("Practise short vowels") { sheet = nil; start(LessonRun.drill(h, "harakat")) }.padding(.top, 8)
                }
            }
            .modifier(HalaTheme()).presentationDetents([.large])
        }
    }
}

private struct Tile<C: View>: View {
    @Environment(\.hala) var c
    let on: Bool; let tap: () -> Void; @ViewBuilder let content: () -> C
    var body: some View {
        Button(action: tap) {
            ZStack(alignment: .topLeading) {
                VStack(spacing: 0) { content() }.frame(maxWidth: .infinity).padding(.horizontal, 4).padding(.vertical, 10)
                if on { Diamond(on: true, size: 13, color: c.red).padding(7) }
            }
            .foregroundStyle(c.ink)
            .background(RoundedRectangle(cornerRadius: 8).fill(on ? c.wool : c.card))
            .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(on ? c.warp : c.line, lineWidth: 1.5))
            .environment(\.layoutDirection, .leftToRight)
        }.buttonStyle(.plain)
    }
}

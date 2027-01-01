import SwiftUI

/* What the app shows: loading, welcome and sign-in, choosing a dialect, then the tabs; a lesson covers everything */
struct Root: View {
    @Environment(\.hala) var c
    @State private var lesson: LessonRun?
    @State private var authMode = ""
    var body: some View {
        let h = Hala.shared
        let _ = h.version   /* redraw after every change */
        let screen = h.waiting ? "wait"
            : h.accounts && h.me == nil ? (authMode.isEmpty ? "welcome" : "auth")
            : !h.store.dialChosen ? "dialect"
            : lesson != nil ? "lesson" : "main"
        ZStack(alignment: .top) {
            c.bg.ignoresSafeArea()
            Group {
                switch screen {
                case "wait": Loading()
                case "welcome": Welcome { authMode = $0 }
                case "auth": AuthScreen(mode: authMode) { authMode = "" }
                case "dialect": DialectScreen { h.chooseDialect($0) }
                case "lesson": if let run = lesson { LessonScreen(run: run, restart: { lesson = $0 }) { lesson = nil }.id(ObjectIdentifier(run)) }
                default: MainTabs { lesson = $0 }
                }
            }
            .transition(.opacity)
            /* milestone and "fixed" cards, under the top bar, over the tabs */
            if screen == "main" && Cards.shared.onLearn { FestConfetti() }
            if screen == "main" { CardStack().padding(.top, 64).frame(maxWidth: .infinity, alignment: .trailing) }
        }
        .animation(.easeInOut(duration: 0.18), value: screen)
    }
}

/* five sadu diamonds lighting up in turn, as on the website while it checks who you are */
struct Loading: View {
    @Environment(\.hala) var c
    var body: some View {
        TimelineView(.periodic(from: .now, by: 0.3)) { tl in
            let k = Int(tl.date.timeIntervalSinceReferenceDate / 0.3) % 5
            HStack(spacing: 6) { ForEach(0..<5, id: \.self) { i in Diamond(on: true, size: 22, color: c.red).opacity(i == k ? 1 : 0.3) } }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity).background(c.wool.ignoresSafeArea())
    }
}

private struct Welcome: View {
    @Environment(\.hala) var c
    let go: (String) -> Void
    var body: some View {
        VStack(spacing: 0) {
            Spacer()
            Text("هلا").font(.naskh(88)).foregroundStyle(c.red)
            Text("Learn Khaleeji Arabic").font(.readex(26, .bold)).multilineTextAlignment(.center).padding(.top, 4)
            Text("The everyday Arabic of Kuwait, Bahrain, Qatar, the UAE, Oman and Saudi Arabia, a few minutes a day.")
                .foregroundStyle(c.mut).multilineTextAlignment(.center).padding(.top, 8)
            Sadu().frame(width: 220).padding(.top, 20).padding(.bottom, 28)
            HalaButton("Get started") { go("up") }
            HalaButton("I already have an account", ghost: true) { go("in") }.padding(.top, 10)
            Spacer()
        }
        .padding(24).maxW(520)
        .background(c.wool.ignoresSafeArea())
    }
}

/* which dialect to learn (dialAsk.js), asked once and it has to be answered: a page of its own for new learners;
   learners who already had progress get the website's "Choose your dialect" note */
struct DialectScreen: View {
    @Environment(\.hala) var c
    let pick: (String) -> Void
    var body: some View {
        let r = Hala.shared.rules
        let isNew = Mj.n(Hala.shared.store["xp"]) == 0 && !r.course.flat.contains { r.isDone($0) }
        ScrollView {
            VStack(spacing: 0) {
                Sadu().frame(width: 220).padding(.bottom, 28)
                Text(isNew ? "Which Gulf Arabic do you want to learn?" : "Choose your dialect").font(.readex(30, .bold)).multilineTextAlignment(.center)
                Text(isNew ? "Pick a country and every lesson follows its dialect, read by voices from there. You can learn the others too, and change it any time with the flag at the top."
                     : "I hope you’re enjoying the site! It’s still in beta, so new features and changes will happen. You can now choose which Gulf country’s dialect you learn. Your progress isn’t lost: it has shifted to the specific country dialect you have finished.")
                    .font(.readex(17)).foregroundStyle(c.mut).multilineTextAlignment(.center).frame(maxWidth: 560).padding(.top, 12).padding(.bottom, 32)
                LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
                    ForEach(Questions.GULF, id: \.self) { k in
                        let d = Content.shared.dialects[k]
                        Button { pick(k) } label: {
                            VStack(spacing: 2) {
                                Flag(cc: k, w: 60, h: 40, r: 5).overlay(RoundedRectangle(cornerRadius: 5).strokeBorder(c.line, lineWidth: 1)).padding(.bottom, 8)
                                Text(d?.land ?? k).font(.readex(19, .bold)).foregroundStyle(c.ink)
                                Text(d?.nm ?? "").font(.readex(14)).foregroundStyle(c.mut)
                            }
                            .frame(maxWidth: .infinity).padding(.top, 26).padding(.bottom, 20).padding(.horizontal, 12)
                            .background(RoundedRectangle(cornerRadius: 14).fill(c.card)).overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(c.line, lineWidth: 2))
                        }.buttonStyle(.plain)
                    }
                }.frame(maxWidth: 520)
            }
            .padding(.horizontal, 20).padding(.vertical, 28).frame(maxWidth: .infinity)
        }
        .background(c.bg.ignoresSafeArea())
    }
}

import SwiftUI
import UIKit

/* One lesson, test, review or letter practice on screen (src/lessons/screens.js), run by LessonRun */
struct LessonScreen: View {
    @Environment(\.hala) var c
    let run: LessonRun
    let restart: (LessonRun) -> Void
    let close: () -> Void
    @State private var leave = false
    @State private var reporting = false
    @State private var reportedAt = -1
    /* the answer being given: an option, built words, or match progress */
    @State private var sel: Opt?
    @State private var built: [Int] = []
    @State private var matchErr = false

    private var over: Bool { run.state == "end" || run.state == "fail" }
    var body: some View {
        let q: Q? = over ? nil : run.q
        let h = Hala.shared
        ZStack {
            VStack(spacing: 0) {
                TopBar(run: run, reported: reportedAt == run.n || Report.reported(run), onReport: { reporting = true }) { if over { close() } else { leave = true } }
                ScrollView {
                    VStack(alignment: .leading, spacing: 0) {
                        if run.state == "end" { EndCard(run: run) }
                        else if run.state == "fail" { FailCard() }
                        else if let q {
                            Group {
                                switch q.y {
                                case "intro": IntroCard(q: q, run: run)
                                case "mcq": McqCard(q: q, run: run, sel: sel) { o in
                                    guard run.state == "q" else { return }
                                    sel = o; UISelectionFeedbackGenerator().selectionChanged()
                                    if o.ar && !o.mute { h.speaker.say(o.say.isEmpty ? o.a : o.say) } else if !o.say.isEmpty && q.lis.isEmpty { h.speaker.say(o.say) }
                                }
                                case "build": BuildCard(q: q, run: run, built: $built)
                                default: MatchCard(q: q, run: run, onMiss: {
                                    matchErr = true; run.matchMiss(); Sfx.wrong(); UINotificationFeedbackGenerator().notificationOccurred(.error)
                                }) { run.matched(hadError: matchErr); Sfx.right(); UINotificationFeedbackGenerator().notificationOccurred(.success) }
                                }
                            }.id(run.n)
                        }
                    }
                    .padding(.horizontal, 18).padding(.vertical, 10).maxW()
                }
                Footer(run: run, q: q, canCheck: q?.y == "mcq" ? sel != nil : q?.y == "build" ? !built.isEmpty : false,
                       onListenOff: { run.dropListening() }) {
                    switch run.state {
                    case "q":
                        guard let q else { return }
                        let ok = q.y == "mcq" ? run.check(sel!.k) : run.check(words: built.map { q.bank[$0] })
                        UINotificationFeedbackGenerator().notificationOccurred(ok ? .success : .error)
                        if ok { Sfx.right() } else { Sfx.wrong() }
                        let spoke = q.y == "mcq" && (sel.map { ($0.ar && !$0.mute) || (!$0.say.isEmpty && q.lis.isEmpty) } ?? false)
                        if ok && !spoke { h.speaker.say(q.say.isEmpty ? q.lis : q.say) }
                    case "next": h.speaker.stop(); run.next()
                    case "end": close()
                    default: if let a = run.again() { restart(a) } else { close() }
                    }
                }
            }
            if run.state == "end" { EndBurst(run: run) }
        }
        .background(c.bg.ignoresSafeArea())
        .onChange(of: run.n) { sel = nil; built = []; matchErr = false }
        /* intro cards say their word; listening questions play after a moment */
        .task(id: "\(run.n)-\(run.state == "q")") {
            guard let q = over ? nil : run.q, run.state == "q" else { return }
            if q.y == "intro" {
                run.introSeen()
                if let it = q.item { h.speaker.say(it.ar) }; if let l = q.letter { h.speaker.say(l.ar) }; if let v = q.har { h.speaker.say(v.ar) }
            } else if !q.lis.isEmpty { try? await Task.sleep(nanoseconds: 250_000_000); if !Task.isCancelled { h.speaker.say(q.lis) } }
        }
        /* out of lives: the lives go out with soft plucks; a band woven (or threads re-woven): the loom */
        .onChange(of: run.state) { _, s in
            if s == "fail" { Sfx.livesOut() }
            if s == "end" && run.drill == nil && !run.isTest && (run.review == nil || run.end?.rewoven.contains { $0.2 } == true) { Sfx.weave() }
        }
        .sheet(isPresented: $reporting) {
            ReportSheet(run: run, picked: sel.map { $0.a.isEmpty ? $0.k : $0.a } ?? (q.map { qq in built.map { qq.bank[$0] }.joined(separator: " ") } ?? ""),
                        close: { reporting = false }) { reportedAt = run.n }
                .modifier(HalaTheme()).presentationDetents([.large])
        }
        .alert("Leave this lesson?", isPresented: $leave) {
            Button("Keep going", role: .cancel) {}
            Button("Leave lesson", role: .destructive) { h.speaker.stop(); close() }
        } message: { Text("All your progress in this lesson will be lost. You will start it again from the beginning.") }
    }
}

private struct TopBar: View {
    @Environment(\.hala) var c
    let run: LessonRun; let reported: Bool; let onReport: () -> Void; let onClose: () -> Void
    var body: some View {
        HStack(spacing: 6) {
            Button(action: onClose) { Icons.close(c.mut).frame(width: 44, height: 44) }
            GeometryReader { g in
                ZStack(alignment: .leading) {
                    Capsule().fill(c.line)
                    Capsule().fill(c.ok).frame(width: g.size.width * min(1, max(0, run.progress)))
                }
            }.frame(height: 14).animation(.spring(duration: 0.5), value: run.progress)
            /* all sound on or off, like Settings: turning it off drops the listening questions still to come */
            Button {
                let s = Hala.shared.speaker; s.muted.toggle(); if s.muted { run.dropListening() }; Hala.shared.bump()
            } label: { Group { if Prefs.shared.muted { Icons.mute(c.mut, 22) } else { Icons.speaker(c.mut, 22) } }.frame(width: 40, height: 40) }
            if run.isTest { Text("\(min(run.n + 1, run.qs.count)) / \(run.qs.count)").font(.readex(16, .semibold)).foregroundStyle(c.mut) }
            else { HStack(spacing: 1) { ForEach(0..<run.maxHearts, id: \.self) { Diamond(on: $0 < run.hearts, size: 18, color: c.red) } } }
            /* report a problem with this question; once sent, it says so */
            if run.state != "end" && run.state != "fail" {
                if reported { Text("Reported ✓").font(.readex(13, .semibold)).foregroundStyle(c.ok).padding(.horizontal, 6) }
                else { Button(action: onReport) { Icons.flag(c.mut).frame(width: 40, height: 40) } }
            }
        }
        .padding(.horizontal, 12).padding(.vertical, 6)
    }
}

private struct Prompt: View { let t: String
    var body: some View { Text(t).font(.readex(20, .bold)).padding(.vertical, 6).frame(maxWidth: .infinity, alignment: .leading) }
}
/* "Typical in …": where a word is said */
struct Loc: View {
    @Environment(\.hala) var c
    let cs: String; let rg: String
    var body: some View {
        if !cs.isEmpty {
            let names = cs.components(separatedBy: ",").compactMap { Content.shared.dialects[$0]?.land }
            Text("Typical in " + names.joined(separator: ", ") + (rg.isEmpty ? "" : " (\(rg))")).font(.readex(13)).foregroundStyle(c.mut)
                .padding(.horizontal, 8).padding(.vertical, 3).background(RoundedRectangle(cornerRadius: 8).fill(c.wool)).padding(.top, 4)
        }
    }
}

private struct IntroCard: View {
    @Environment(\.hala) var c
    @Environment(\.openURL) var openURL
    let q: Q; let run: LessonRun
    var body: some View {
        if let ex = q.ex {
            Label2(t: "Before you start")
            VStack(alignment: .leading, spacing: 10) {
                Text(run.st.n).font(.readex(22, .bold))
                ForEach(Array(ex.t.components(separatedBy: "\n").enumerated()), id: \.offset) { Text($0.element).lineSpacing(4) }
                ForEach(ex.lk.indices, id: \.self) { i in
                    Button { if let u = URL(string: ex.lk[i].u) { openURL(u) } } label: { Text("\(ex.lk[i].n) ↗").font(.readex(16, .semibold)).foregroundStyle(c.acc) }
                }
            }.padding(18).frame(maxWidth: .infinity, alignment: .leading).card(c)
        } else if let l = q.letter {
            Label2(t: "New letter"); LetterCard(l: l)
        } else if let v = q.har {
            Label2(t: "New mark"); HarCard(v: v)
        } else if let it = q.item {
            let m = run.st.m
            Label2(t: run.st.P == 1 ? "New phrase" : m == "tr" ? "New sound" : m == "az" ? "New message word" : "New word")
            VStack(spacing: 4) {
                Say(text: it.ar)
                if m == "az" { Text(it.az).font(.readex(30, .bold)) }
                Ar(t: it.ar, size: it.ar.jsLen > 6 ? 40 : 64)
                if m != "az" { Text(it.tr).font(.readex(18)).foregroundStyle(c.mut) }
                Text(it.en).font(.readex(22, .bold)).multilineTextAlignment(.center)
                Loc(cs: it.c, rg: it.rg)
                if !it.note.isEmpty { Text(it.note).foregroundStyle(c.mut).multilineTextAlignment(.center).padding(.top, 8) }
            }.padding(18).frame(maxWidth: .infinity).card(c)
        } else if !q.pass.isEmpty {
            Passage(title: q.title, lines: q.pass)
        } else if !q.talk.isEmpty {
            Talk(title: q.title, lines: q.talk, who: q.who, open: true)
        } else if let s = q.six {
            Label2(t: s.forms.values.contains { $0.ar.contains(" ") } ? "One phrase, six countries" : "One word, six countries")
            VStack(alignment: .leading, spacing: 0) {
                Text("“\(s.en)”").font(.readex(22, .bold)).padding(4)
                ForEach(Questions.GULF, id: \.self) { k in
                    if let f = s.forms[k] {
                        Button { Hala.shared.speaker.say(f.ar, c: k) } label: {
                            HStack(spacing: 10) {
                                Flag(cc: k)
                                Text(Questions.CN[k] ?? k).foregroundStyle(c.mut).frame(maxWidth: .infinity, alignment: .leading)
                                VStack(alignment: .trailing, spacing: 0) { Text(f.ar).font(.naskh(24)); Text(f.tr).font(.readex(13)).foregroundStyle(c.mut) }
                            }.padding(8).contentShape(Rectangle())
                        }.buttonStyle(.plain)
                    }
                }
            }.padding(14).card(c)
        }
    }
}

/* a reading passage: tap a line to hear it; English on request */
private struct Passage: View {
    @Environment(\.hala) var c
    let title: String; let lines: [[String]]
    @State private var en = false
    var body: some View {
        Label2(t: "Read")
        VStack(alignment: .leading, spacing: 0) {
            Text(title).font(.readex(20, .bold))
            ForEach(lines.indices, id: \.self) { i in
                let l = lines[i]
                Button { Hala.shared.speaker.say(l.at(0) ?? "") } label: {
                    VStack(alignment: .leading, spacing: 2) {
                        Ar(t: l.at(0) ?? "", size: 24, align: .trailing)
                        Text(l.at(1) ?? "").font(.readex(14)).foregroundStyle(c.mut)
                        if en { Text(l.at(2) ?? "").font(.readex(14)) }
                    }.padding(.vertical, 8).contentShape(Rectangle())
                }.buttonStyle(.plain)
            }
            Button { en.toggle() } label: { Text(en ? "Hide English" : "Show English").font(.readex(16, .semibold)).foregroundStyle(c.acc) }.padding(.top, 8)
        }.padding(16).frame(maxWidth: .infinity, alignment: .leading).card(c)
    }
}
/* a fold-out box under a question: the lines in Arabic (words tappable for their meaning outside tests) with their transliteration */
private struct Again: View {
    @Environment(\.hala) var c
    let label: String; let lines: [(String, String)]; let hint: Bool
    @State var shown: Bool
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Button { shown.toggle() } label: {
                HStack(spacing: 6) { Text(shown ? "▾" : "▸").font(.readex(14)).foregroundStyle(c.mut); Text(label).font(.readex(14, .semibold)) }
                    .frame(maxWidth: .infinity, alignment: .leading).contentShape(Rectangle())
            }.buttonStyle(.plain)
            if shown {
                ForEach(lines.indices, id: \.self) { i in
                    VStack(alignment: .leading, spacing: 2) {
                        if hint { HintLine(text: lines[i].0, size: 20, center: false) } else { Ar(t: lines[i].0, size: 20, align: .trailing) }
                        Text(lines[i].1).font(.readex(13)).foregroundStyle(c.mut)
                    }.padding(.top, 8)
                }
            }
        }
        .padding(.horizontal, 12).padding(.vertical, 8).card(c, radius: 10, fill: c.wool).padding(.bottom, 12)
    }
}
private func voicesOf(_ who: String) -> [String: String] {
    let w = (who.isEmpty ? "kw-m,kw-f" : who).components(separatedBy: ",")
    return ["A": w[0], "B": w.at(1) ?? "kw-f"]
}
/* a conversation: play it all, or tap a line; each speaker has their own voice */
private struct Talk: View {
    @Environment(\.hala) var c
    let title: String; let lines: [TalkLine]; let who: String; let open: Bool
    @State private var now = -1
    @State private var shown: Bool? = nil
    @State private var en = false
    var body: some View {
        let w = voicesOf(who), sp = Hala.shared.speaker
        let isShown = shown ?? (open && sp.muted)
        Label2(t: "Listen")
        VStack(alignment: .leading, spacing: 8) {
            if !title.isEmpty { Text(title).font(.readex(20, .bold)) }
            HalaButton(now >= 0 ? "Stop" : "Play the conversation", color: c.teal) {
                if now >= 0 { sp.stop(); now = -1 } else { sp.sayList(lines.map { ($0.ar, w[$0.sp] ?? "kw-m") }) { now = $0 } }
            }
            Button { shown = !isShown } label: { Text(isShown ? "Hide the words" : "Show the words").font(.readex(16, .semibold)).foregroundStyle(c.acc) }
            if isShown {
                ForEach(lines.indices, id: \.self) { i in
                    let l = lines[i], v = w[l.sp] ?? "kw-m", p = v.components(separatedBy: "-")
                    let vi = Content.shared.voices[p[0]]
                    Button { sp.say(l.ar, v: v) } label: {
                        VStack(alignment: .leading, spacing: 2) {
                            Text(vi.map { p.at(1) == "f" ? $0.f : $0.m } ?? l.sp).font(.readex(13, .bold)).foregroundStyle(l.sp == "A" ? c.acc : c.teal)
                            Ar(t: l.ar, size: 22, align: .trailing)
                            Text(l.tr).font(.readex(13)).foregroundStyle(c.mut)
                            if en { Text(l.en).font(.readex(13)) }
                        }.padding(8).frame(maxWidth: .infinity, alignment: .leading)
                            .background(RoundedRectangle(cornerRadius: 10).fill(now == i ? c.okBg : .clear)).contentShape(Rectangle())
                    }.buttonStyle(.plain)
                }
                Button { en.toggle() } label: { Text(en ? "Hide English" : "Show English").font(.readex(16, .semibold)).foregroundStyle(c.acc) }
            }
        }.padding(16).frame(maxWidth: .infinity, alignment: .leading).card(c)
    }
}

private struct McqCard: View {
    @Environment(\.hala) var c
    let q: Q; let run: LessonRun; let sel: Opt?; let pick: (Opt) -> Void
    @State private var playing = false
    var body: some View {
        let sp = Hala.shared.speaker
        /* the conversation or text the question is about, small (screens.js): play it again, or fold it open to read */
        if !q.talk.isEmpty {
            let w = voicesOf(q.who)
            HalaButton(playing ? "Stop" : "Play the conversation again", ghost: true, wide: false) {
                if playing { sp.stop(); playing = false } else { sp.sayList(q.talk.map { ($0.ar, w[$0.sp] ?? "kw-m") }) { playing = $0 >= 0 } }
            }.frame(maxWidth: .infinity).padding(.bottom, 12)
            Again(label: "Read the conversation", lines: q.talk.map { ($0.ar, $0.tr) }, hint: !run.isTest, shown: sp.muted)
        } else if !q.pass.isEmpty {
            Again(label: "Read the text again", lines: q.pass.map { ($0.at(0) ?? "", $0.at(1) ?? "") }, hint: !run.isTest, shown: false)
        }
        ForEach(q.ctx.indices, id: \.self) { i in
            let b = q.ctx[i]
            HStack(spacing: 10) {
                Say(text: b.ar, size: 40)
                VStack(alignment: .leading, spacing: 2) { Text(b.ar).font(.naskh(22)); Text("\(b.tr) · \(b.en)").font(.readex(13)).foregroundStyle(c.mut) }
                    .padding(12).background(RoundedRectangle(cornerRadius: 16).fill(c.wool))
                Spacer(minLength: 0)
            }.padding(.vertical, 6)
        }
        Prompt(t: q.p)
        if !q.s.isEmpty { Text(q.s).foregroundStyle(c.mut) }
        Loc(cs: q.loc, rg: q.rg)
        if !q.lis.isEmpty { Say(text: q.lis, size: 96).frame(maxWidth: .infinity).padding(.vertical, 14) }
        if !q.big.isEmpty {
            if q.lat {
                Text(q.big).font(.readex(26, .semibold)).multilineTextAlignment(.center).frame(maxWidth: .infinity).padding(14)
                    .background(RoundedRectangle(cornerRadius: 14).fill(c.wool)).padding(.vertical, 12)
            } else if q.gap && !q.hint.isEmpty && !run.isTest { HintLine(text: q.big, size: 30, whole: q.hint != "part").padding(.vertical, 10) }
            else if q.gap {
                let p = q.big.components(separatedBy: "___")
                (Text(p[0]) + Text("\u{2003}\u{2003}\u{2003}").underline(color: c.mut) + Text(p.at(1) ?? ""))
                    .font(.naskh(30)).multilineTextAlignment(.center).frame(maxWidth: .infinity).padding(.vertical, 10).environment(\.layoutDirection, .rightToLeft)
            } else if !q.hint.isEmpty && !run.isTest { HintLine(text: q.big, size: q.ph ? 36 : 56, whole: q.hint != "part") }
            else { Ar(t: q.big, size: !q.bw ? 96 : q.ph ? 36 : 56) }
        }
        Spacer().frame(height: 8)
        let answered = run.state != "q"
        VStack(spacing: 10) {
            ForEach(Array(q.opts.enumerated()), id: \.offset) { i, o in
                let isSel = sel?.k == o.k
                let state = !answered ? (isSel ? 1 : 0) : o.k == q.ans ? 2 : isSel ? 3 : 0
                let border = [c.line, c.ink, c.ok, c.bad][state], fill = [c.card, c.wool, c.okBg, c.badBg][state]
                Button { pick(o) } label: {
                    HStack(spacing: 12) {
                        Text("\(i + 1)").font(.readex(13)).foregroundStyle(c.mut).frame(width: 28, height: 28)
                            .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(c.line, lineWidth: 1.5))
                        VStack(alignment: o.ar ? .trailing : .leading, spacing: 2) {
                            if o.ar { Text(o.a).font(.naskh(o.xl ? 40 : o.sm ? 22 : 30)).foregroundStyle(c.ink).multilineTextAlignment(.trailing) }
                            else { Text(o.a).font(.readex(17)).foregroundStyle(c.ink) }
                            if !o.b.isEmpty { Text(o.b).font(.readex(13)).foregroundStyle(c.mut) }
                        }.frame(maxWidth: .infinity, alignment: o.ar ? .trailing : .leading)
                    }
                    .padding(.horizontal, 14).padding(.vertical, 10).frame(minHeight: 60)
                    .background(RoundedRectangle(cornerRadius: 14).fill(fill)).overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(border, lineWidth: 2))
                    .contentShape(Rectangle())
                }.buttonStyle(.plain).disabled(answered).animation(.easeOut(duration: 0.15), value: state)
            }
        }
    }
}

private struct BuildCard: View {
    @Environment(\.hala) var c
    let q: Q; let run: LessonRun; @Binding var built: [Int]
    var body: some View {
        let answered = run.state != "q"
        Prompt(t: q.p)
        if !q.big.isEmpty { if !q.hint.isEmpty && !run.isTest { HintLine(text: q.big, size: 32, whole: q.hint != "part") } else { Ar(t: q.big, size: 32) } }
        if !q.s.isEmpty { HStack { Text(q.s).foregroundStyle(c.mut).frame(maxWidth: .infinity, alignment: .leading); Say(text: q.say, size: 40) } }
        VStack(spacing: 12) {
            Flow(spacing: 8, line: 8) {
                ForEach(Array(built.enumerated()), id: \.offset) { j, b in tile(q.bank[b], used: false, answered: answered) { built.remove(at: j) } }
            }
            .frame(maxWidth: .infinity, minHeight: 110, alignment: .topLeading).padding(.vertical, 12)
            .overlay(alignment: .bottom) { Rectangle().fill(c.line).frame(height: 1.5) }
            Flow(spacing: 8, line: 8, center: true) {
                ForEach(Array(q.bank.enumerated()), id: \.offset) { j, w in tile(w, used: built.contains(j), answered: answered) { built.append(j); Hala.shared.speaker.stop() } }
            }.frame(maxWidth: .infinity)
        }
        .environment(\.layoutDirection, q.arBuild ? .rightToLeft : .leftToRight)
    }
    private func tile(_ w: String, used: Bool, answered: Bool, tap: @escaping () -> Void) -> some View {
        Button(action: tap) {
            Group { if q.arBuild { Text(w).font(.naskh(22)) } else { Text(w).font(.readex(17)) } }
                .foregroundStyle(used ? .clear : c.ink)
                .padding(.horizontal, 14).padding(.vertical, 10)
                .background(RoundedRectangle(cornerRadius: 12).fill(used ? c.line : c.card)).overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line, lineWidth: 2))
        }.buttonStyle(.plain).disabled(used || answered)
    }
}

private struct MatchCard: View {
    @Environment(\.hala) var c
    let q: Q; let run: LessonRun; let onMiss: () -> Void; let onDone: () -> Void
    @State private var left: [Int] = []
    @State private var right: [Int] = []
    @State private var done = Set<Int>()
    @State private var l: Int?
    @State private var r: Int?
    @State private var bad: (Int, Int)?
    var body: some View {
        Prompt(t: "Match the pairs")
        HStack(alignment: .top, spacing: 12) {
            ForEach([true, false], id: \.self) { isL in
                VStack(spacing: 10) {
                    ForEach(isL ? left : right, id: \.self) { k in
                        let isDone = done.contains(k), on = isL ? l == k : r == k
                        let isBad = bad.map { isL ? $0.0 == k : $0.1 == k } ?? false
                        let t = isL ? q.pairs[k].0 : q.pairs[k].1
                        Button {
                            if isL { l = k; Hala.shared.speaker.say(q.sayL.isEmpty ? q.pairs[k].0 : q.sayL) } else { r = k }
                            tryPair()
                        } label: {
                            Group { if hasAr(t) { Text(t).font(.naskh(22)) } else { Text(t).font(.readex(15)).padding(6) } }
                                .foregroundStyle(isDone ? c.line : c.ink).multilineTextAlignment(.center)
                                .frame(maxWidth: .infinity).frame(height: 64)
                                .background(RoundedRectangle(cornerRadius: 14).fill(isDone || on ? c.wool : isBad ? c.badBg : c.card))
                                .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(isBad ? c.bad : on ? c.ink : c.line, lineWidth: 2))
                        }.buttonStyle(.plain).disabled(isDone || run.state != "q")
                    }
                }
            }
        }
        .onAppear { if left.isEmpty { left = Array(q.pairs.indices).shuffled(); right = Array(q.pairs.indices).shuffled() } }
    }
    private func tryPair() {
        guard let a = l, let b = r else { return }
        if a == b { done.insert(a); l = nil; r = nil; if done.count == q.pairs.count { onDone() } }
        else {
            bad = (a, b); l = nil; r = nil; onMiss()
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.45) { bad = nil }
        }
    }
}

private struct Footer: View {
    @Environment(\.hala) var c
    let run: LessonRun; let q: Q?; let canCheck: Bool; let onListenOff: () -> Void; let go: () -> Void
    var body: some View {
        let st = run.state
        let answered = st == "next" && q?.y != "intro"
        let good = answered && run.right
        let badState = (answered && !run.right) || st == "fail" || (st == "end" && run.end?.pass == false)
        VStack(alignment: .leading, spacing: 0) {
            if answered, let q {
                VStack(alignment: .leading, spacing: 2) {
                    if run.right { Text(run.praise).font(.readex(20, .bold)).foregroundStyle(c.ok) }
                    else {
                        Text("Not quite").font(.readex(20, .bold)).foregroundStyle(c.bad)
                        HStack(spacing: 4) {
                            Text("Correct answer:").foregroundStyle(c.bad)
                            if hasAr(q.show) { Text(q.show).font(.naskh(22)).foregroundStyle(c.bad) } else { Text(q.show).font(.readex(16, .semibold)).foregroundStyle(c.bad) }
                        }
                    }
                    if let m = q.msa {
                        HStack(spacing: 4) { Text("In MSA:").font(.readex(14)); Text(m.ar).font(.naskh(18)); Text(m.tr).font(.readex(14)) }.foregroundStyle(c.mut)
                    }
                }
                .padding(.bottom, 10).transition(.move(edge: .bottom).combined(with: .opacity))
            }
            if st == "fail" { Text("Mafi mushkila. No problem, try again.").font(.readex(16, .bold)).foregroundStyle(c.bad).padding(.bottom, 10) }
            if st == "q" && !(q?.lis.isEmpty ?? true) {
                Button(action: onListenOff) { Text("Can't listen now").font(.readex(16, .semibold)).foregroundStyle(c.acc) }.padding(.bottom, 10)
            }
            HalaButton(st == "q" ? "Check" : st == "fail" ? "Try again" : "Continue", enabled: st != "q" || canCheck,
                       color: badState ? c.bad : good ? c.ok : c.red, action: go)
        }
        .padding(16)
        .background((badState ? c.badBg : good ? c.okBg : c.bg).ignoresSafeArea(edges: .bottom))
        .animation(.easeOut(duration: 0.16), value: st)
    }
}

private struct EndCard: View {
    @Environment(\.hala) var c
    let run: LessonRun
    @State private var shown = 0
    var body: some View {
        if let e = run.end {
            VStack(spacing: 12) {
                Text(e.title).font(.readex(28, .bold)); Text(e.sub).foregroundStyle(c.mut).multilineTextAlignment(.center)
                if e.pct >= 0 {
                    Text("\(e.pct)%").font(.readex(64, .bold)).foregroundStyle(e.pass ? c.ok : c.bad)
                    Text("\(e.ok) of \(e.of) right · \(Content.shared.pass)% to pass").foregroundStyle(c.mut)
                } else {
                    if run.review == nil && run.drill == nil { Pattern(file: Pics.patFile(run.st)).frame(height: 56).clipShape(RoundedRectangle(cornerRadius: 6)) }
                    if run.review == nil {
                        HStack(spacing: 10) {
                            ForEach(0..<3, id: \.self) { i in Diamond(on: i < e.earned, size: 54).scaleEffect(shown > i ? 1 : 0.2).opacity(shown > i ? 1 : 0) }
                        }
                    }
                    if !e.rewoven.isEmpty { Rewoven(rows: e.rewoven) }
                }
                if let d = run.drill {
                    let r = Hala.shared.rules, n = r.lmOf(d)
                    VStack(spacing: 4) {
                        HStack { Text(LessonRun.drillName(d) + (n >= r.lmax ? " mastered" : "")).font(.readex(16, .bold)); Spacer(); Text("Level \(n) of \(r.lmax)").font(.readex(14)).foregroundStyle(c.mut) }
                        LmBar(n: n, large: true, new: e.lvUp)
                    }.frame(maxWidth: 340).padding(.vertical, 6)
                }
                HStack(spacing: 10) {
                    ForEach([("+\(e.gain)", "XP earned"), (e.pct >= 0 ? "\(e.ok)/\(e.of)" : "\(e.accuracy)%", e.pct >= 0 ? "Correct" : "Accuracy"), ("\(e.streak)", "Day streak")], id: \.1) { b, s in
                        VStack(spacing: 2) { Text(b).font(.readex(24, .bold)); Text(s).font(.readex(12)).foregroundStyle(c.mut) }.frame(maxWidth: .infinity).padding(12).card(c)
                    }
                }
                Text(e.note).foregroundStyle(c.mut).multilineTextAlignment(.center)
                if !e.streakNote.isEmpty { HStack(spacing: 6) { Icons.fire(18); Text(e.streakNote).foregroundStyle(c.mut) } }
                if let u = e.unitDone { Text("Unit \(u.li + 1), \(u.t), is fully woven. Its unit test is open.").font(.readex(16, .semibold)).multilineTextAlignment(.center) }
            }
            .frame(maxWidth: .infinity).padding(.top, 20)
            .task { for i in 0..<3 { try? await Task.sleep(nanoseconds: 350_000_000); withAnimation(.spring(response: 0.4, dampingFraction: 0.45)) { shown = i + 1 } } }
        }
    }
}
/* the lesson's confetti (src/ui/confetti.js), as on the website: a drill (big when mastered), a perfect run after the
   third diamond lands, a passed test (big for a new level or a jump), every thread re-woven once they have all pulled straight */
private struct EndBurst: View {
    let run: LessonRun
    var body: some View {
        if let e = run.end {
            if run.drill != nil { Burst(big: e.lvUp == Hala.shared.rules.lmax - 1, delay: 0.25) }
            else if run.isTest { if e.pass { Burst(big: e.big, delay: 0.25) } }
            else if run.review != nil { if e.rewoven.count > 1 && e.rewoven.allSatisfy({ $0.2 }) { Burst(big: false, delay: rwTiming(e.rewoven.count).1) } }
            else if e.earned == 3 { Burst(big: false, delay: 1.7) }
        }
    }
}
/* rewoven.js timing: when each thread starts, and when the last has finished (seconds) */
private func rwTiming(_ n: Int) -> (Double, Double) { let gap = min(0.22, 1.5 / Double(max(1, n))); return (gap, 0.45 + Double(max(0, n - 1)) * gap + 0.75) }

/* the end of a loose-threads review: each word is a loose thread that pulls straight and turns gold, one after another;
   the ones missed stay loose and red, with when they come back */
private struct Rewoven: View {
    let rows: [(String, String, Bool)]
    var body: some View {
        let gap = rwTiming(rows.count).0
        VStack(spacing: 8) { ForEach(rows.indices, id: \.self) { i in RwRow(ar: rows[i].0, en: rows[i].1, ok: rows[i].2, d: 0.45 + Double(i) * gap) } }
            .frame(maxWidth: 520).padding(.top, 10)
    }
}
private struct RwRow: View {
    @Environment(\.hala) var c
    let ar, en: String; let ok: Bool; let d: Double
    @State private var rise = false
    @State private var pull: CGFloat = 0
    @State private var gold = false
    @State private var drop = false
    @State private var nudge: CGFloat = 0
    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 0) {
                Text(ar).font(.naskh(20)).lineLimit(1); Text(en).font(.readex(12.5)).foregroundStyle(c.mut).lineLimit(1)
            }.frame(width: 118, alignment: .leading)
            /* the thread: a wave that flattens as it is pulled straight */
            Thread(a: 1 - pull).stroke(ok ? (gold ? c.gold : c.mut) : c.bad, style: StrokeStyle(lineWidth: 3, lineCap: .round))
                .frame(height: 24).offset(x: nudge)
            ZStack(alignment: .trailing) {
                if ok { Diamond(on: true, size: 24).scaleEffect(drop ? 1 : 0.4).rotationEffect(.degrees(drop ? 0 : -45)).offset(y: drop ? 0 : -26).opacity(drop ? 1 : 0) }
                else { Text("2 days").font(.readex(12)).foregroundStyle(c.mut).lineLimit(1) }
            }.frame(width: 40, alignment: .trailing)
        }
        .padding(.horizontal, 12).padding(.vertical, 8)
        .background(RoundedRectangle(cornerRadius: 10).fill(c.card))
        .overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(gold ? c.gold : c.line, lineWidth: 1.5))
        .opacity(rise ? 1 : 0).offset(y: rise ? 0 : 12)
        .task {
            DispatchQueue.main.asyncAfter(deadline: .now() + max(0, d - 0.25)) { withAnimation(.easeOut(duration: 0.4)) { rise = true } }
            if ok {
                DispatchQueue.main.asyncAfter(deadline: .now() + d) { withAnimation(.timingCurve(0.5, 0, 0.25, 1, duration: 0.7)) { pull = 1 } }
                DispatchQueue.main.asyncAfter(deadline: .now() + d + 0.25) { withAnimation(.easeInOut(duration: 0.5)) { gold = true } }
                DispatchQueue.main.asyncAfter(deadline: .now() + d + 0.55) { withAnimation(.spring(response: 0.45, dampingFraction: 0.45)) { drop = true } }
            } else {
                DispatchQueue.main.asyncAfter(deadline: .now() + d + 0.15) {
                    withAnimation(.easeInOut(duration: 0.11)) { nudge = -6 }
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.11) { withAnimation(.easeInOut(duration: 0.11)) { nudge = 5 } }
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.22) { withAnimation(.easeInOut(duration: 0.11)) { nudge = -3 } }
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.33) { withAnimation(.easeInOut(duration: 0.11)) { nudge = 0 } }
                }
            }
        }
    }
    private struct Thread: Shape {
        var a: CGFloat
        var animatableData: CGFloat { get { a } set { a = newValue } }
        func path(in r: CGRect) -> Path {
            let k = r.width / 200, sy = r.height / 24
            func y(_ v: CGFloat) -> CGFloat { (12 + (v - 12) * a) * sy }
            var p = Path(); p.move(to: CGPoint(x: 0, y: y(12)))
            p.addCurve(to: CGPoint(x: 66 * k, y: y(12)), control1: CGPoint(x: 22 * k, y: y(-2)), control2: CGPoint(x: 44 * k, y: y(26)))
            p.addCurve(to: CGPoint(x: 132 * k, y: y(12)), control1: CGPoint(x: 88 * k, y: y(-2)), control2: CGPoint(x: 110 * k, y: y(-2)))
            p.addCurve(to: CGPoint(x: 200 * k, y: y(12)), control1: CGPoint(x: 154 * k, y: y(26)), control2: CGPoint(x: 178 * k, y: y(26)))
            return p
        }
    }
}

private struct FailCard: View {
    @Environment(\.hala) var c
    var body: some View {
        VStack(spacing: 14) {
            Text("Out of lives").font(.readex(28, .bold))
            HStack { ForEach(0..<5, id: \.self) { _ in Diamond(on: false, size: 30) } }
            Text("No problem. Every mistake teaches you something. Try the stage again; you keep nothing you have not finished.").foregroundStyle(c.mut).multilineTextAlignment(.center)
        }.frame(maxWidth: .infinity).padding(.top, 40)
    }
}

/* Report a problem (src/lessons/report.js): what kind, a note, sent for the admin; the lesson stays where it is */
private struct ReportSheet: View {
    @Environment(\.hala) var c
    let run: LessonRun; let picked: String; let close: () -> Void; let sent: () -> Void
    @State private var kind = Report.KINDS[0].0
    @State private var note = ""
    @State private var msg = ""
    @State private var err = false
    @State private var busy = false
    var body: some View {
        SheetBox {
            Text("Report a problem").font(.readex(22, .bold))
            Text("Tell us what went wrong with this question. Your lesson stays where it is.").foregroundStyle(c.mut).padding(.bottom, 6)
            ForEach(Report.KINDS, id: \.0) { k, t in
                let on = kind == k
                Button { kind = k } label: {
                    HStack(spacing: 10) {
                        Circle().strokeBorder(on ? c.red : c.mut, lineWidth: 2).frame(width: 20, height: 20)
                            .overlay { if on { Circle().fill(c.red).frame(width: 10, height: 10) } }
                        Text(t).foregroundStyle(c.ink); Spacer()
                    }.padding(12).background(RoundedRectangle(cornerRadius: 8).fill(on ? c.wool : c.bg))
                        .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(on ? c.ink : c.line, lineWidth: 1.5))
                }.buttonStyle(.plain)
            }
            Text("Details (optional)").foregroundStyle(c.mut).padding(.top, 8)
            TextField("", text: $note, axis: .vertical).lineLimit(3...8).padding(10)
                .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(c.line, lineWidth: 1.5))
                .onChange(of: note) { _, v in if v.count > 1000 { note = String(v.prefix(1000)) } }
            if !msg.isEmpty { Text(msg).font(.readex(14)).foregroundStyle(err ? c.bad : c.mut) }
            HStack(spacing: 10) {
                HalaButton("Cancel", ghost: true, action: close)
                HalaButton("Send report", enabled: !busy) {
                    if Hala.shared.auth == nil { msg = "Thanks. Reports are only sent when accounts are set up."; err = false; return }
                    busy = true; msg = "Sending…"; err = false
                    Task { @MainActor in
                        do { try await Report.send(run, kind: kind, note: note, picked: picked); sent(); msg = "Thanks, your report was sent."
                            try? await Task.sleep(nanoseconds: 1_200_000_000); close() }
                        catch { busy = false; msg = "Could not send the report. Check your connection and try again."; err = true }
                    }
                }
            }.padding(.top, 4)
        }
    }
}

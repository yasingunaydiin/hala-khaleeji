import SwiftUI

/* the Learn tab (src/ui/learn.js): today's goal and what's next, loose threads, then the level's units as rugs */
private enum Sheet: Identifiable {
    case band(Int), test(CourseUnit), jump(CourseUnit), levels
    var id: String { switch self { case .band(let i): return "b\(i)"; case .test(let u): return "t" + u.key; case .jump(let u): return "j" + u.key; case .levels: return "lv" } }
}

struct LearnScreen: View {
    @Environment(\.hala) var c
    let start: (LessonRun) -> Void
    @State private var viewLv: String?
    @State private var sheet: Sheet?
    var body: some View {
        let h = Hala.shared; let _ = h.version
        let r = h.rules
        let lv = viewLv ?? r.curLevel(), units = r.lvUnits(lv)
        let nx = r.nextStep(), ci = r.curIdx()
        let lvInfo = Content.shared.levels.first { $0.id == lv }
        ScrollView {
            LazyVStack(spacing: 0) {
                FestBanner()
                NextCard(r: r, nx: nx, ci: ci, start: start)
                let due = r.dueKeys().count, all = r.looseKeys().count
                if due > 0 {
                    Button { if let run = LessonRun.review(h) { start(run) } } label: {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("\(due) loose thread\(due > 1 ? "s" : "") to re-weave").font(.readex(16, .bold))
                                Text("Words you missed earlier. Get them right to weave them back in.").font(.readex(14)).foregroundStyle(c.mut)
                            }.frame(maxWidth: .infinity, alignment: .leading)
                            Text("Re-weave").font(.readex(16, .bold)).foregroundStyle(c.acc)
                        }.padding(14).card(c, fill: c.wool)
                    }.buttonStyle(.plain).padding(.horizontal, 16).padding(.vertical, 6).maxW()
                } else if all > 0 {
                    Text("\(all) loose thread\(all > 1 ? "s" : "") will come back for review in a few days.").font(.readex(14)).foregroundStyle(c.mut)
                        .frame(maxWidth: .infinity, alignment: .leading).padding(.horizontal, 20).padding(.vertical, 6).maxW()
                }
                Button { sheet = .levels } label: {
                    HStack(spacing: 12) {
                        Text(lv).font(.readex(16, .bold)).foregroundStyle(.white).frame(width: 44, height: 44).background(RoundedRectangle(cornerRadius: 12).fill(c.blk))
                        VStack(alignment: .leading, spacing: 2) {
                            Text(lvInfo?.nm ?? lv).font(.readex(16, .bold))
                            Text("\(r.lvDone(lv)) of \(r.lvSteps(lv)) lessons completed").font(.readex(13)).foregroundStyle(c.mut)
                        }.frame(maxWidth: .infinity, alignment: .leading)
                        Text("▾").font(.readex(20)).foregroundStyle(c.mut)
                    }.padding(14).card(c)
                }.buttonStyle(.plain).padding(.horizontal, 16).padding(.vertical, 10).maxW()
                if units.isEmpty {
                    VStack(alignment: .leading) {
                        Text("\(lv) · \(lvInfo?.nm ?? "") is coming soon").font(.readex(16, .bold))
                        Text(lvInfo?.d ?? "").foregroundStyle(c.mut)
                    }.padding(20).maxW()
                }
                ForEach(units, id: \.key) { u in
                    UnitRug(r: r, u: u, ci: ci, nx: nx, onBand: { sheet = .band($0) }, onTest: { sheet = .test(u) }, onJump: { sheet = .jump(u) })
                }
            }.padding(.bottom, 24)
        }
        .background(c.bg)
        .sheet(item: $sheet) { s in
            SheetBox {
                switch s {
                case .band(let i): BandInfo(r: r, i: i) { pr in sheet = nil; start(LessonRun.lesson(h, i, practice: pr)) }
                case .test(let u): TestInfo(r: r, u: u) { sheet = nil; if let run = LessonRun.unitTest(h, kind: "unit", key: u.key) { start(run) } }
                case .jump(let u): JumpInfo(r: r, u: u) { sheet = nil; if let run = LessonRun.unitTest(h, kind: "jump", key: u.key) { start(run) } }
                case .levels: Levels(r: r, shown: lv) { viewLv = $0 == r.curLevel() ? nil : $0; sheet = nil }
                }
            }
            .modifier(HalaTheme())
            .presentationDetents([.medium, .large])
        }
    }
}

private struct NextCard: View {
    @Environment(\.hala) var c
    let r: Rules; let nx: Rules.Next?; let ci: Int; let start: (LessonRun) -> Void
    var body: some View {
        let h = Hala.shared, course = r.course
        let doneN = course.flat.filter { r.isDone($0) }.count
        let head: String, sub: String
        switch nx {
        case nil: head = "Every test passed. Mabrook!"; sub = "Practise any band to keep it fresh. More levels are on the way."
        case .test(let u)?: head = "Unit test: \(u.t)"; sub = "Score \(r.pass)% to open the next unit. You can retake it any time."
        case .band(_, let u)?: head = doneN > 0 ? "Your rug has \(doneN) of \(course.flat.count) bands" : "Weave your first band"
            sub = "Next band: \(course.flat[ci].n), \(u.lv) unit \(u.li + 1), \(u.t.lowercased())"
        }
        let dx = r.todayXp(), goal = r.goal()
        return VStack(alignment: .leading, spacing: 10) {
            Text(head).font(.readex(22, .bold)); Text(sub).foregroundStyle(c.mut)
            switch nx {
            case .test(let u)?: HalaButton(r.testBest(u) != nil ? "Retake the test" : "Take the test") { if let run = LessonRun.unitTest(h, kind: "unit", key: u.key) { start(run) } }
            case .band?: HalaButton(doneN > 0 ? "Continue weaving" : "Start") { start(LessonRun.lesson(h, ci, practice: false)) }
            case nil: EmptyView()
            }
            HStack(spacing: 10) {
                Text("Today").font(.readex(14)).foregroundStyle(c.mut)
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(c.line)
                        Capsule().fill(c.gold).frame(width: g.size.width * min(1, max(0, CGFloat(dx) / CGFloat(goal))))
                    }
                }.frame(height: 12)
                Text(dx >= goal ? "Goal met ✓" : "\(dx) / \(goal) XP").font(.readex(14)).foregroundStyle(c.mut)
            }
        }
        .padding(18).card(c, radius: 20).padding(16).maxW()
    }
}

private struct UnitRug: View {
    @Environment(\.hala) var c
    let r: Rules; let u: CourseUnit; let ci: Int; let nx: Rules.Next?
    let onBand: (Int) -> Void; let onTest: () -> Void; let onJump: () -> Void
    var body: some View {
        let course = r.course
        let open = r.unitOpen(u), dn = u.st.filter { r.isDone($0) }.count
        VStack(spacing: 0) {
            let ju = r.jumpUnits(u)
            if !open && (course.units.firstIndex { $0 === u } ?? 0) > 0 && !ju.isEmpty {
                let span = ju[0].lv != u.lv ? "all of \(ju[0].lv)" : ju.count > 1 ? "units \(ju[0].li + 1) to \(ju.last!.li + 1)" : "unit \(ju[0].li + 1)"
                Button(action: onJump) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Jump here?").font(.readex(16, .bold))
                        Text("Already know \(span)? Pass a test to start at unit \(u.li + 1).").font(.readex(14)).foregroundStyle(c.mut)
                    }.frame(maxWidth: .infinity, alignment: .leading).padding(14)
                        .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(c.line, lineWidth: 1.5))
                }.buttonStyle(.plain).padding(.bottom, 10)
            }
            VStack(spacing: 0) {
                Sadu()
                VStack(alignment: .leading, spacing: 2) {
                    HStack {
                        Text(u.t).font(.readex(22, .bold)).foregroundStyle(.white).frame(maxWidth: .infinity, alignment: .leading)
                        Text(u.ar).font(.naskh(22)).foregroundStyle(.white.opacity(0.85))
                    }
                    Text("\(u.lv) · Unit \(u.li + 1) · \(dn) of \(u.st.count) bands woven").font(.readex(13)).foregroundStyle(.white.opacity(0.85))
                }
                .padding(.horizontal, 16).padding(.vertical, 14).background(Color(css: u.c))
                Sadu()
                ForEach(u.st, id: \.id) { b in
                    let i = course.index(of: b), lk = !r.unlocked(i), d = r.isDone(b), cur = i == ci
                    Button { onBand(i) } label: {
                        HStack(spacing: 0) {
                            /* learn.css .sw: a woven band shows its pattern; the others bare warp threads, the next one being woven in
                               (its pattern swaying over part of the threads), a locked one with a lock */
                            ZStack(alignment: .leading) {
                                if d { Pattern(file: Pics.patFile(b)) }
                                else {
                                    Warp()
                                    if cur { Weaving(file: Pics.patFile(b)) }
                                    if lk { Icons.lock(c.mut).frame(maxWidth: .infinity) }
                                }
                            }.frame(width: 76).clipped()
                            VStack(alignment: .leading, spacing: 2) {
                                Text(b.n).font(.readex(16, .semibold)).foregroundStyle(lk ? c.mut : c.ink).lineLimit(1)
                                Text(meta(b)).font(.readex(13)).foregroundStyle(c.mut).lineLimit(1)
                            }.padding(.horizontal, 14).frame(maxWidth: .infinity, alignment: .leading)
                            Group {
                                if d { Diamonds(n: r.stars(b)) } else if cur { Text("Weave next").font(.readex(13, .bold)).foregroundStyle(c.acc) }
                            }.padding(.trailing, 14)
                        }
                        .frame(height: 64).background(cur ? c.card : c.wool).contentShape(Rectangle())
                    }.buttonStyle(.plain)
                    Rectangle().fill(c.line).frame(height: 1)
                }
                let tb = r.testBest(u), ok = r.testOk(u), to = r.testOpen(u)
                let tcur: Bool = { if case .test(let x)? = nx { return x === u }; return false }()
                Button(action: onTest) {
                    HStack(spacing: 0) {
                        /* open: gold on black; passed: black on gold; locked: a lock */
                        ZStack { (ok ? c.gold : to ? c.blk : c.line); if to || ok { Icons.test(ok ? c.blk : c.gold) } else { Icons.lock(c.mut) } }.frame(width: 72)
                        VStack(alignment: .leading, spacing: 2) {
                            Text("Unit test").font(.readex(16, .semibold))
                            Text(ok ? "Passed · best \(tb ?? 0)%" : tb != nil ? "Best \(tb!)% · \(r.pass)% to pass" : to ? "Score \(r.pass)% to open the next unit" : "Weave every band above first")
                                .font(.readex(13)).foregroundStyle(c.mut)
                        }.padding(.horizontal, 14).frame(maxWidth: .infinity, alignment: .leading)
                    }.frame(height: 64).background(tcur ? c.card : c.wool).contentShape(Rectangle())
                }.buttonStyle(.plain)
                Sadu()
            }
            .background(c.wool).clipShape(RoundedRectangle(cornerRadius: 6))
        }
        .padding(.horizontal, 16).padding(.vertical, 10).maxW()
    }
}
/* the band being woven: its pattern sways over part of the warp */
private struct Weaving: View {
    let file: String
    @State private var f: CGFloat = 0.28
    var body: some View {
        GeometryReader { g in Pattern(file: file).frame(width: g.size.width * f) }
            .onAppear { withAnimation(.easeInOut(duration: 2.6).repeatForever(autoreverses: true)) { f = 0.6 } }
    }
}

/* the line under a band's name (cards.js meta) */
func meta(_ b: Band) -> String {
    if !b.mot.isEmpty { return "\(b.arn) · \(b.items.count) local words" }
    if b.isLetters { return b.rev == 1 ? "28 letters, mixed" : b.letters.joined(separator: " ") }
    return "\(b.items.count) " + (b.P == 1 ? "phrases" : b.m == "tr" ? "sounds" : "words")
}

private struct BandInfo: View {
    @Environment(\.hala) var c
    let r: Rules; let i: Int; let start: (Bool) -> Void
    var body: some View {
        let b = r.course.flat[i], lk = !r.unlocked(i), d = r.isDone(b)
        Pattern(file: Pics.patFile(b)).frame(height: 40).clipShape(RoundedRectangle(cornerRadius: 6))
        Text(b.n).font(.readex(22, .bold))
        Text("Unit \(b.unit.li + 1): \(b.unit.t)" + (d ? " · best \(r.stars(b)) of 3 diamonds" : "")).foregroundStyle(c.mut)
        if b.rev == 1 { Text("A mixed test of all 28 letters: names, sounds and first letters of words.") }
        let chips: [(String, String)] = b.isLetters ? (b.rev == 1 ? [] : b.letters.compactMap { Content.letterBy[$0].map { ($0.ar, $0.nm) } }) : b.items.map { ($0.ar, $0.field(b.m)) }
        LazyVGrid(columns: [GridItem(.flexible(), spacing: 8), GridItem(.flexible(), spacing: 8)], spacing: 8) {
            ForEach(chips.indices, id: \.self) { k in
                HStack(spacing: 8) {
                    Text(chips[k].0).font(.naskh(18))
                    Text(chips[k].1).font(.readex(13)).foregroundStyle(c.mut).lineLimit(2)
                    Spacer(minLength: 0)
                }.padding(8).background(RoundedRectangle(cornerRadius: 10).fill(c.wool))
            }
        }
        if lk { Text("Locked. " + (b.si == 0 ? "Pass the previous unit's test first, or use “Jump here?”." : "Finish “\(r.course.flat[i - 1].n)” first.")).foregroundStyle(c.mut) }
        else { HalaButton(d ? "Practise again" : "Start lesson") { start(d) } }
    }
}
private struct TestInfo: View {
    @Environment(\.hala) var c
    let r: Rules; let u: CourseUnit; let start: () -> Void
    var body: some View {
        let tb = r.testBest(u)
        Text("Unit test: \(u.t)").font(.readex(22, .bold))
        Text("\(u.lv) · Unit \(u.li + 1)" + (tb.map { " · best score \($0)%" } ?? "")).foregroundStyle(c.mut)
        Text("15 questions from every band in this unit, then a matching round. No hints and no second tries. Score \(r.pass)% or more to pass. You can retake it as often as you like.")
        if r.testOpen(u) { HalaButton(tb != nil ? "Retake the test" : "Start the test", action: start) }
        else { Text("Weave every band in this unit first.").foregroundStyle(c.mut) }
    }
}
private struct JumpInfo: View {
    let r: Rules; let u: CourseUnit; let start: () -> Void
    var body: some View {
        let ju = r.jumpUnits(u), bands = ju.reduce(0) { $0 + $1.st.count }
        let span = ju.isEmpty ? "" : ju[0].lv != u.lv ? "everything in level \(ju[0].lv)" : ju.count > 1 ? "units \(ju[0].li + 1) to \(ju.last!.li + 1)" : "unit \(ju[0].li + 1)"
        Text("Jump to unit \(u.li + 1)?").font(.readex(22, .bold))
        Text("Already know some Arabic? Take a 20-question test on \(span) (\(bands) bands). Score \(r.pass)% or more and you start at unit \(u.li + 1); the bands you skip count as woven. If it doesn't go well, nothing is lost and you can try again later.")
        HalaButton("Start the jump test", action: start)
    }
}
/* the levels (learn.js levelsSheet): a dot on a line for each, a ring of lessons done, and on a level not written yet,
   "Soon" to say you're waiting for it (a thumbs up; tap again to take it back) */
private struct Levels: View {
    @Environment(\.hala) var c
    let r: Rules; let shown: String; let pick: (String) -> Void
    @State private var wants: Set<String> = []
    @State private var busy = ""
    @State private var msg = ""
    var body: some View {
        let cur = r.curLevel(), uid = Hala.shared.me?.uid
        let soon = Content.shared.levels.contains { r.lvUnits($0.id).isEmpty }
        Text("Levels").font(.readex(22, .bold))
        Text("From your first letters to fluent Gulf Arabic. Pass every unit test in a level to open the next one." +
             (soon && uid != nil ? " Waiting for a level? Tap Soon to let us know." : "")).foregroundStyle(c.mut).padding(.bottom, 6)
        VStack(spacing: 0) {
            ForEach(Content.shared.levels, id: \.id) { l in
                let n = r.lvUnits(l.id).count, t = r.lvSteps(l.id), d = r.lvDone(l.id), on = l.id == shown
                let full = d > 0 && d >= t
                HStack(spacing: 14) {
                    Circle().fill(full ? c.gold : c.bg).frame(width: 20, height: 20)
                        .overlay(Circle().strokeBorder(full ? c.gold : l.id == cur ? c.red : c.line, lineWidth: 3))
                    VStack(alignment: .leading, spacing: 2) {
                        Text("\(l.id) · \(l.nm)").font(.readex(16, .semibold)).foregroundStyle(n > 0 ? c.ink : c.mut)
                        Text(n > 0 ? "\(t) lessons · \(d) completed" : "Coming soon").font(.readex(13)).foregroundStyle(c.mut)
                    }.frame(maxWidth: .infinity, alignment: .leading)
                    if n > 0 { Ring(d: d, t: t) }
                    else if let uid {
                        let w = wants.contains(l.id)
                        Button {
                            let to = !w; busy = l.id; msg = ""
                            if to { wants.insert(l.id) } else { wants.remove(l.id) }
                            Task { @MainActor in
                                do { try await Account.setWant(uid, l.id, to); msg = to ? "Thanks! We know you’re waiting for \(l.id)." : "" }
                                catch { if to { wants.remove(l.id) } else { wants.insert(l.id) }; msg = "Couldn’t save that. Check your connection and try again." }
                                busy = ""
                            }
                        } label: {
                            Group { if w { Icons.thumb(Color(hex: 0x1B1410)) } else { Text("Soon").font(.readex(13, .semibold)) } }
                                .padding(.horizontal, 10).frame(minWidth: 52, minHeight: 30)
                                .background(Capsule().fill(w ? c.gold : c.card)).overlay(Capsule().strokeBorder(w ? c.gold : c.line, lineWidth: 1.5))
                        }.buttonStyle(.plain).disabled(!busy.isEmpty)
                    } else {
                        Text("Soon").font(.readex(12, .semibold)).foregroundStyle(c.mut).padding(.horizontal, 10).padding(.vertical, 2)
                            .overlay(Capsule().strokeBorder(c.line, lineWidth: 1))
                    }
                }
                .padding(.horizontal, 10).padding(.vertical, 12)
                .background(RoundedRectangle(cornerRadius: 8).fill(on ? c.wool : .clear))
                .overlay(alignment: .leading) { if on { Rectangle().fill(c.gold).frame(width: 3) } }
                .contentShape(Rectangle())
                .onTapGesture { if n > 0 { pick(l.id) } }
            }
        }
        .background(alignment: .leading) { Rectangle().fill(c.line).frame(width: 2).padding(.leading, 19).padding(.vertical, 22) }
        if !msg.isEmpty { Text(msg).font(.readex(14)).foregroundStyle(c.mut).padding(.top, 10) }
        Color.clear.frame(height: 0).task { if let uid { wants = (try? await Account.myWants(uid)) ?? [] } }
    }
}
/* lessons done in a level, as a ring that fills red, then gold when complete */
private struct Ring: View {
    @Environment(\.hala) var c
    let d: Int, t: Int
    var body: some View {
        let f = t > 0 ? CGFloat(d) / CGFloat(t) : 0
        ZStack {
            Circle().stroke(c.line, lineWidth: 4)
            if f > 0 { Circle().trim(from: 0, to: min(1, f)).stroke(f >= 1 ? c.gold : c.red, style: StrokeStyle(lineWidth: 4, lineCap: .round)).rotationEffect(.degrees(-90)) }
        }.frame(width: 30, height: 30).padding(2)
    }
}

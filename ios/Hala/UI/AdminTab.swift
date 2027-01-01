import SwiftUI

/* The admin tab (profile.js, for the admin only): special days coming up, totals from everyone's progress, and the
   problem reports from lessons. Loaded once, then again only with Refresh: each load reads one document per learner. */
@Observable private final class AdminState {
    static let shared = AdminState()
    struct Totals { let t: Stats.Totals; let w: [String: Int]; let a: Admin.Asks; let j: Stats.Joins; let o: [Stats.Source] }
    var data: Totals?; var err = ""; var reps: [Admin.Rep]?; var repErr = false
    @MainActor func load() async {
        err = ""
        do {
            let d = try await Admin.data()
            let t = Stats.totals(d.states, course: Hala.shared.course, pass: Content.shared.pass, today: Days.epochDay(Date()))
            data = Totals(t: t, w: Stats.wantTally(d.votes), a: Admin.askTally(d.asks), j: Stats.joinTally(d.made), o: Stats.sourceTally(d.visits, d.signups))
            await Admin.noteMilestone(t.n)
        } catch { err = "Couldn’t load the totals. Check that the latest firestore.rules are published." }
        do { reps = try await Admin.reports(); repErr = false } catch { repErr = true }
    }
}
private let UK = Locale(identifier: "en_GB")
private func fmt(_ p: String, _ d: Date) -> String { let f = DateFormatter(); f.locale = UK; f.dateFormat = p; return f.string(from: d) }

struct AdminTab: View {
    @Environment(\.hala) var c
    var body: some View {
        let s = AdminState.shared
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text("Admin").font(.readex(20, .semibold)).frame(maxWidth: .infinity, alignment: .leading)
                HalaButton("Refresh", ghost: true, small: true, wide: false) { s.data = nil; s.reps = nil; Task { await s.load() } }
            }
            Text("How far learners get, live from everyone’s saved progress, and the problems they report. Only you see this.")
                .font(.readex(14)).foregroundStyle(c.mut).padding(.top, 4).padding(.bottom, 14)
            if !s.err.isEmpty { Meta2(t: s.err) }
            else if let d = s.data { TotalsView(d: d) }
            else { Meta2(t: "Loading…") }
            Reports()
        }
        .padding(.top, 30)
        .task { if s.data == nil { await s.load() } }
        ComingUp()
    }
}

private struct TotalsView: View {
    @Environment(\.hala) var c
    let d: AdminState.Totals
    var body: some View {
        let t = d.t, j = d.j, a = d.a
        let pc = { (n: Int) in t.n > 0 ? Int((Double(n) * 100 / Double(t.n)).rounded()) : 0 }
        let tiles: [(String, String, String)] = [
            ("\(t.n)", "Learners", j.total > 0 ? "+\(j.today) today · +\(j.week) this week" : ""),
            ("\(t.started)", "Started", "\(pc(t.started))% finished a band"),
            ("\(t.active1)", "Active today", "or yesterday"), ("\(t.active7)", "Active this week", ""),
            ("\(t.medXP)", "Median XP", "highest \(t.maxXP)"), ("\(t.medBands)", "Median bands", "of \(t.bandsTotal)")]
        LazyVGrid(columns: [GridItem(.flexible(), spacing: 10), GridItem(.flexible(), spacing: 10)], spacing: 10) {
            ForEach(tiles, id: \.1) { b, l, sub in
                let up = l == "Learners"
                VStack(alignment: .leading, spacing: 0) {
                    Text(b).font(.readex(22, .bold)); Text(l).font(.readex(13)).foregroundStyle(c.mut)
                    if !sub.isEmpty { Text(sub).font(.readex(13, up ? .semibold : .regular)).foregroundStyle(up ? c.ok : c.mut) }
                    Spacer(minLength: 0)
                }
                .padding(.horizontal, 12).padding(.vertical, 10).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
                .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line, lineWidth: 1.5))
            }
        }
        /* new learners, the last two weeks */
        H3(t: "New learners"); Meta2(t: "Accounts made each day, the last two weeks. Yesterday +\(j.yesterday) · last 30 days +\(j.month).")
        let top = max(1, j.days.map(\.n).max() ?? 1)
        HStack(alignment: .bottom, spacing: 4) {
            ForEach(j.days.indices, id: \.self) { i in
                let x = j.days[i], last = i == j.days.count - 1
                VStack(spacing: 3) {
                    Spacer(minLength: 0)
                    if x.n > 0 { Text("\(x.n)").font(.readex(12, .bold)).fixedSize() }
                    UnevenRoundedRectangle(topLeadingRadius: 3, topTrailingRadius: 3).fill(c.gold).frame(height: max(2, 64 * CGFloat(x.n) / CGFloat(top)))
                    Text(last ? "Today" : fmt("d", x.d)).font(.readex(last ? 10 : 11)).foregroundStyle(c.mut).fixedSize()
                }.frame(maxWidth: .infinity)
            }
        }.frame(height: 124).padding(.vertical, 6)
        H3(t: "Where learners come from")
        Meta2(t: "Visits from a tagged link, like the QR on the printed cards, and the accounts made in that visit. Counted by Hala itself, so people who decline cookies count too; counted from when this was added.")
        if d.o.isEmpty { Meta2(t: "Nobody has come from a tagged link yet.") }
        else {
            VStack(spacing: 6) {
                HStack(spacing: 0) { Spacer(); Text("Visits").frame(width: 64, alignment: .trailing); Text("Sign-ups").frame(width: 64, alignment: .trailing) }
                    .font(.readex(12)).foregroundStyle(c.mut)
                ForEach(d.o, id: \.src) { o in
                    HStack(spacing: 0) {
                        Text(Stats.sourceName(o.src)).font(.readex(14)).lineLimit(1).frame(maxWidth: .infinity, alignment: .leading)
                        Text("\(o.visits)").font(.readex(14, .bold)).frame(width: 64, alignment: .trailing)
                        Text("\(o.signups)").font(.readex(14, .bold)).frame(width: 64, alignment: .trailing)
                    }
                }
            }.padding(.top, 8)
        }
        H3(t: "Where learners are"); Meta2(t: "Each learner’s furthest finished band, by unit.")
        if t.furthest.isEmpty { Meta2(t: "Nobody has finished a band yet.") }
        else { Rows(rows: t.furthest.map { ((($0.lv.isEmpty ? "" : $0.lv + " · ") + $0.t), $0.n) }, of: max(1, t.furthest.map(\.n).max() ?? 1)) }
        H3(t: "Units"); Meta2(t: "Started, wove every band, passed the test. Open a unit to see each band.")
        VStack(spacing: 0) {
            ForEach(t.units.indices, id: \.self) { i in
                let u = t.units[i]
                Fold(line: i > 0, title: "\(u.lv) · \(u.t)", nums: [u.started, u.woven, u.test].map { "\($0)" }) { Rows(rows: u.bands.map { ($0.n, $0.done) }, of: t.n) }
            }
            Fold(line: true, title: "Around the Gulf (side trips)", nums: ["\(t.sideStarted)", "", ""]) { Rows(rows: t.side.map { ($0.n, $0.done) }, of: t.n) }
        }
        .clipShape(RoundedRectangle(cornerRadius: 12)).overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line, lineWidth: 1.5)).padding(.top, 8)
        H3(t: "Waiting for"); Meta2(t: "Learners who tapped Soon on a level.")
        let soon = Content.shared.levels.filter { l in !Hala.shared.course.units.contains { $0.lv == l.id } }
        Rows(rows: soon.map { ("\($0.id) · \($0.nm)", d.w[$0.id] ?? 0) }, of: t.n)
        H3(t: "Home screen and phone apps")
        Meta2(t: "Counted from now on: earlier taps are only in Firebase Analytics. Taps on iPhone can’t be counted, since Safari has no Add button.")
        Rows(rows: [("Tapped Add", a.tapped), ("Then added it", a.accepted), ("Then cancelled", a.dismissed), ("Opened Hala from the home screen", a.home),
                    ("Asked for an iPhone app", a.ios), ("Asked for an Android app", a.android), ("Asked for either", a.either)], of: t.n)
        H3(t: "Settings")
        let dn = Content.shared.dialects, vs = Content.shared.voices
        Sub(t: "Dialect"); Rows(rows: t.dialects.map { (dn[$0.0]?.nm ?? $0.0, $0.1) } + [("Not chosen yet", t.noDialect), ("Learning a second dialect", t.twoDialects)], of: t.n)
        Sub(t: "Voice"); Rows(rows: t.voices.map { k, n in
            let p = k.components(separatedBy: "-"), cc = p[0], sx = p.at(1) ?? ""
            let who = vs[cc].map { sx == "f" ? $0.f : $0.m }
            return (who.map { "\($0), \(dn[cc]?.nm ?? cc) \(sx == "f" ? "woman" : "man")" } ?? k, n)
        }, of: t.n)
        Sub(t: "Daily goal"); Rows(rows: t.goals, of: t.n)
        Sub(t: "Habits"); Rows(rows: [("Streaks of 3+ days", t.streak3)], of: t.n)
        HStack { Text("Loose threads waiting, median").font(.readex(14)).frame(maxWidth: .infinity, alignment: .leading); Text("\(t.looseMed)").font(.readex(14, .bold)) }.padding(.top, 6)
    }
}
private struct Sub: View { @Environment(\.hala) var c; let t: String
    var body: some View { Text(t.uppercased()).font(.readex(12, .semibold)).kerning(0.6).foregroundStyle(c.mut).padding(.top, 12) }
}
/* label, a bar, the number */
private struct Rows: View {
    @Environment(\.hala) var c
    let rows: [(String, Int)]; let of: Int
    var body: some View {
        VStack(spacing: 6) {
            ForEach(rows.indices, id: \.self) { i in
                let (l, n) = rows[i]
                HStack(spacing: 10) {
                    Text(l).font(.readex(14)).frame(maxWidth: .infinity, alignment: .leading).layoutPriority(1.4)
                    GeometryReader { g in
                        ZStack(alignment: .leading) {
                            RoundedRectangle(cornerRadius: 4).fill(c.line)
                            if of > 0 && n > 0 { RoundedRectangle(cornerRadius: 4).fill(c.gold).frame(width: g.size.width * max(0.02, min(1, CGFloat(n) / CGFloat(of)))) }
                        }
                    }.frame(height: 8).frame(maxWidth: .infinity)
                    Text("\(n)").font(.readex(14, .bold)).frame(width: 34, alignment: .trailing)
                }
            }
        }.padding(.top, 8)
    }
}
private struct Fold<C: View>: View {
    @Environment(\.hala) var c
    let line: Bool; let title: String; let nums: [String]; @ViewBuilder let content: () -> C
    @State private var open = false
    var body: some View {
        if line { Rectangle().fill(c.line).frame(height: 1) }
        Button { open.toggle() } label: {
            HStack(spacing: 0) {
                Text(title).lineLimit(1).frame(maxWidth: .infinity, alignment: .leading)
                ForEach(nums.indices, id: \.self) { Text(nums[$0]).frame(width: 40, alignment: .trailing) }
            }.font(.readex(14)).foregroundStyle(c.ink).padding(.horizontal, 12).padding(.vertical, 9).background(open ? c.wool : .clear).contentShape(Rectangle())
        }.buttonStyle(.plain)
        if open { content().padding(.horizontal, 12).padding(.bottom, 12) }
    }
}

/* problem reports, newest first; learners type the notes, so they are shown only as text */
private struct Reports: View {
    @Environment(\.hala) var c
    var body: some View {
        let s = AdminState.shared, kinds = Dictionary(uniqueKeysWithValues: Report.KINDS.map { ($0.0, $0.1) })
        VStack(alignment: .leading, spacing: 0) {
            if s.repErr { H3(t: "Problem reports"); Meta2(t: "Couldn’t load the reports. Check that the latest firestore.rules are published.") }
            else if let reps = s.reps {
                HStack(alignment: .lastTextBaseline, spacing: 0) { H3(t: "Problem reports"); Text(" (\(reps.count)\(reps.count >= 50 ? "+" : ""))").font(.readex(14)).foregroundStyle(c.mut) }
                Meta2(t: "Newest first. Tap Done once you have dealt with one; it is deleted, and a learner who was signed in gets a “Fixed, thank you!” card next time they open Hala.")
                if reps.isEmpty { Meta2(t: "No reports. All clear.") }
                else { VStack(spacing: 10) { ForEach(reps) { RepCard(r: $0, kind: kinds[$0.kind] ?? $0.kind) } }.padding(.top, 8) }
            }
        }.padding(.top, 8)
    }
}
private struct RepCard: View {
    @Environment(\.hala) var c
    let r: Admin.Rep; let kind: String
    @State private var busy = false
    @State private var label = "Done"
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline) {
                Text(kind).font(.readex(16, .bold)).frame(maxWidth: .infinity, alignment: .leading)
                Text((r.at.map { fmt("d MMM, HH:mm", $0) } ?? "") + (r.uid.isEmpty ? " · not signed in" : "")).font(.readex(13)).foregroundStyle(c.mut)
            }.padding(.bottom, 6)
            if !r.note.isEmpty { Text("“\(r.note)”").font(.readex(16)).italic().padding(.bottom, 8) }
            ForEach([("Lesson", r.lesson), ("Question", r.question), ("Right answer", r.answer), ("They picked", r.picked)].filter { $0.0 != "They picked" || !$0.1.isEmpty }, id: \.0) { k, v in
                HStack(alignment: .firstTextBaseline, spacing: 0) {
                    Text(k).foregroundStyle(c.mut).frame(width: 112, alignment: .leading); Text(v).frame(maxWidth: .infinity, alignment: .leading)
                }.font(.readex(14)).padding(.bottom, 3)
            }
            HalaButton(label, enabled: !busy, ghost: true, small: true, wide: false) {
                busy = true
                Task { @MainActor in
                    do { try await Admin.reportDone(r); AdminState.shared.reps?.removeAll { $0.id == r.id } }
                    catch { busy = false; label = "Couldn’t delete, try again" }
                }
            }.padding(.top, 8)
        }
        .padding(.horizontal, 14).padding(.vertical, 12).frame(maxWidth: .infinity, alignment: .leading)
        .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line, lineWidth: 1.5))
    }
}

/* ---- "Coming up" (src/ui/gulfdays.js): the next year's special days in the Gulf, soonest first, for posts ---- */
private struct Ev: Identifiable { let start, end: Date; let name: String; let c: [String]; let idea: String; let est: Bool; var id: String { "\(start.timeIntervalSince1970)\(name)" } }
private func upcoming() -> [Ev] {
    let cal = Calendar.current, t0 = cal.startOfDay(for: Date())
    let from = cal.date(byAdding: .day, value: -1, to: t0)!, to = cal.date(byAdding: .day, value: 370, to: t0)!
    var out: [Ev] = []
    func add(_ s: Date, _ e: Date, _ g: GulfDay, _ est: Bool) { if e >= t0 && s <= to { out.append(Ev(start: s, end: e, name: g.name, c: g.c, idea: g.idea, est: est)) } }
    func day(_ y: Int, _ m: Int, _ d: Int) -> Date? {
        let dc = DateComponents(year: y, month: m, day: d)
        guard dc.isValidDate(in: cal), let x = cal.date(from: dc) else { return nil }; return x
    }
    func parse(_ s: String) -> Date? { let p = s.split(separator: "-").compactMap { Int($0) }; return p.count == 3 ? day(p[0], p[1], p[2]) : nil }
    let gulf = Content.shared.gulf, y0 = cal.component(.year, from: t0)
    for y in [y0, y0 + 1] { for g in gulf.yearly { if let s = day(y, g.m, g.d) { add(s, cal.date(byAdding: .day, value: g.len - 1, to: s)!, g, false) } } }
    for g in gulf.events { if let s = parse(g.from), let e = parse(g.to) { add(s, e, g, false) } }
    /* Islamic dates: walk the days ahead through the Umm al-Qura calendar */
    var want: [String: GulfDay] = [:]; for g in gulf.hijri { want["\(g.m)-\(g.d)"] = g }
    let hc = Calendar(identifier: .islamicUmmAlQura)
    var d = from
    while d <= to {
        let noon = cal.date(bySettingHour: 12, minute: 0, second: 0, of: d) ?? d
        let x = hc.dateComponents([.month, .day], from: noon)
        if let g = want["\(x.month ?? 0)-\(x.day ?? 0)"] { add(d, d, g, true) }
        d = cal.date(byAdding: .day, value: 1, to: d)!
    }
    return out.sorted { ($0.start, $0.name) < ($1.start, $1.name) }
}
private struct ComingUp: View {
    @Environment(\.hala) var c
    @State private var list = upcoming()
    @State private var all = false
    var body: some View {
        let cal = Calendar.current, t0 = cal.startOfDay(for: Date())
        VStack(alignment: .leading, spacing: 0) {
            Text("Coming up").font(.readex(20, .semibold))
            Text("Special days in the Gulf, for posts and reels. Post a day or two before. Dates marked ≈ follow the moon and can move by a day.")
                .font(.readex(14)).foregroundStyle(c.mut).padding(.top, 4).padding(.bottom, 14)
            if list.isEmpty { Meta2(t: "Nothing in the next year.") }
            else {
                VStack(spacing: 8) {
                    ForEach(all ? list : Array(list.prefix(8))) { e in
                        let now = e.start <= t0 && e.end >= t0, n = cal.dateComponents([.day], from: t0, to: e.start).day ?? 0, soon = !now && n <= 7
                        HStack(alignment: .top, spacing: 12) {
                            VStack(spacing: 0) {
                                Text(fmt("d", e.start)).font(.readex(20, .bold)).foregroundStyle(now ? .white : c.ink)
                                Text(fmt("MMM", e.start).uppercased()).font(.readex(12)).kerning(0.7).foregroundStyle((now ? Color.white : c.ink).opacity(0.8))
                            }.frame(width: 46).padding(.top, 5).padding(.bottom, 4).background(RoundedRectangle(cornerRadius: 8).fill(now ? c.red : c.wool))
                            VStack(alignment: .leading, spacing: 0) {
                                Text(e.name).font(.readex(15, .bold))
                                Flow(spacing: 6, line: 4) {
                                    let w = now ? "Today" : n == 1 ? "Tomorrow" : n < 14 ? "In \(n) days" : n < 60 ? "In \(Int((Double(n) / 7).rounded())) weeks" : "In \(Int((Double(n) / 30.4).rounded())) months"
                                    Text(w).font(.readex(12, .bold)).foregroundStyle(now ? c.acc : c.ink)
                                    if e.c.contains("all") { Text("All Gulf").font(.readex(12, .semibold)).foregroundStyle(c.mut) }
                                    else { ForEach(e.c, id: \.self) { Flag(cc: $0, w: 21, h: 14, r: 2).overlay(RoundedRectangle(cornerRadius: 2).strokeBorder(c.line, lineWidth: 1)) } }
                                    if e.end != e.start { Text("\(fmt("d MMM", e.start)) to \(fmt("d MMM", e.end))").font(.readex(12)).foregroundStyle(c.mut) }
                                    if e.est { Text("≈ moon").font(.readex(12)).foregroundStyle(c.mut) }
                                }.padding(.top, 3)
                                Text(e.idea).font(.readex(13)).foregroundStyle(c.mut).padding(.top, 4)
                            }.frame(maxWidth: .infinity, alignment: .leading)
                        }
                        .padding(.horizontal, 12).padding(.vertical, 10)
                        .background(RoundedRectangle(cornerRadius: 12).fill(now ? c.wool : c.card))
                        .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(now ? c.red : soon ? c.gold : c.line, lineWidth: 1.5))
                    }
                }
                if list.count > 8 { HalaButton(all ? "Show fewer" : "Show the whole year (\(list.count))", ghost: true, small: true) { all.toggle() }.padding(.top, 10) }
            }
        }.padding(.top, 30)
    }
}

private struct H3: View { let t: String; var body: some View { Text(t).font(.readex(17, .semibold)).padding(.top, 18).padding(.bottom, 2) } }
private struct Meta2: View { @Environment(\.hala) var c; let t: String
    var body: some View { Text(t).font(.readex(14)).foregroundStyle(c.mut).frame(maxWidth: .infinity, alignment: .leading) }
}

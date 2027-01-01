import SwiftUI
import FirebaseAuth
import AuthenticationServices

/* The profile (src/ui/profile.js): header, then tabs. Progress: stats, the rug a level at a time, landmarks and
   the weaving circle. Settings: daily goal, dialect, voice, look and sound. Account: name, email, password, reset and delete.
   The admin also gets an Admin tab. */
private enum PSheet: Identifiable {
    case header, pw, mail, del, note(String, String), friend(Account.Friend)
    var id: String { switch self { case .header: return "h"; case .pw: return "p"; case .mail: return "m"; case .del: return "d"
        case .note(let t, _): return "n" + t; case .friend(let f): return "f" + f.uid } }
}
private func edgeOf(_ c: HalaColors) -> Color { c.dark ? Color(hex: 0x3A2C25) : Color(hex: 0x1D1512) }

struct ProfileScreen: View {
    @Environment(\.hala) var c
    @SceneStorage("ptab") private var ptab = "prog"
    @State private var sheet: PSheet?
    var body: some View {
        let h = Hala.shared; let _ = h.version
        let r = h.rules
        let admin = Admin.isAdmin(h.me?.uid)
        let tabs = [("prog", "Progress"), ("set", "Settings"), ("acc", "Account")] + (admin ? [("adm", "Admin")] : [])
        ScrollView {
            VStack(spacing: 0) {
                Hero(r: r) { sheet = .header }
                /* the tabs */
                HStack(spacing: 0) {
                    ForEach(tabs, id: \.0) { k, n in
                        let on = ptab == k
                        Button { ptab = k } label: {
                            Text(n).font(.readex(16, .semibold)).foregroundStyle(on ? c.ink : c.mut).lineLimit(1).fixedSize()
                                .padding(.horizontal, tabs.count > 3 ? 2 : 18).padding(.vertical, 12)
                                .frame(maxWidth: tabs.count > 3 ? .infinity : nil)
                                .overlay(alignment: .bottom) { if on { Rectangle().fill(c.acc).frame(height: 3) } }
                        }.buttonStyle(.plain)
                    }
                    if tabs.count <= 3 { Spacer() }
                }
                .overlay(alignment: .bottom) { Rectangle().fill(c.line).frame(height: 2).offset(y: 1) }
                .padding(.horizontal, 16)
                VStack(alignment: .leading, spacing: 0) {
                    switch ptab {
                    case "set": SettingsTab(r: r)
                    case "acc": AccountTab { sheet = $0 }
                    case "adm": if admin { AdminTab() }
                    default: ProgressTab(r: r) { sheet = .friend($0) }
                    }
                }
                .padding(.horizontal, 16).padding(.bottom, 40).maxW()
            }
        }
        .background(c.bg)
        .sheet(item: $sheet) { s in
            SheetBox {
                switch s {
                case .header: HeaderSheet(r: r) { sheet = nil }
                case .pw: PasswordSheet(close: { sheet = nil }) { sheet = .note($0, $1) }
                case .mail: EmailSheet(close: { sheet = nil }) { sheet = .note($0, $1) }
                case .del: DeleteSheet(close: { sheet = nil }) { sheet = .note($0, $1) }
                case .note(let t, let x): Text(t).font(.readex(22, .bold)); Meta(t: x); HalaButton("Done") { sheet = nil }.padding(.top, 16)
                case .friend(let f): FriendCard(f: f) { sheet = nil }
                }
            }
            .modifier(HalaTheme()).presentationDetents([.large])
        }
    }
}

/* ---------- header: the chosen (or latest) band, the sadu stripe, the avatar and name ---------- */
private struct Hero: View {
    @Environment(\.hala) var c
    let r: Rules; let pick: () -> Void
    var body: some View {
        let me = Hala.shared.me, last = r.hdrStage()
        VStack(alignment: .leading, spacing: 0) {
            ZStack(alignment: .topTrailing) {
                Group { if let last { Pattern(file: Pics.patFile(last)) } else { Warp() } }.padding(.horizontal, 10).background(edgeOf(c))
                if me != nil {
                    Button(action: pick) {
                        HStack(spacing: 6) { Icon(box: 24, parts: [.init(d: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4", stroke: c.cream, width: 2.2)], size: 16)
                            Text("Header").font(.readex(13, .semibold)).foregroundStyle(c.cream) }
                            .padding(.horizontal, 12).padding(.vertical, 9).background(RoundedRectangle(cornerRadius: 8).fill(Color(hex: 0x140C08, alpha: 0.78)))
                            .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(.white.opacity(0.25), lineWidth: 1))
                    }.buttonStyle(.plain).padding(10)
                }
            }.frame(height: 120)
            Sadu()
            VStack(alignment: .leading, spacing: 0) {
                Avatar(size: 88, ring: 3).overlay(Circle().strokeBorder(c.bg, lineWidth: 5).padding(-5)).padding(.top, -44)
                Text("هلا والله").font(.naskh(18)).foregroundStyle(c.acc).padding(.top, 10)
                Text(Hala.shared.myName).font(.readex(28, .bold))
                let since = me?.metadata.creationDate.map { d -> String in let f = DateFormatter(); f.locale = Locale(identifier: "en_GB"); f.dateFormat = "MMMM yyyy"; return "Weaving since " + f.string(from: d) }
                let sub = [me?.email.flatMap { $0.isEmpty ? nil : $0 }, since].compactMap { $0 }.joined(separator: " · ")
                if !sub.isEmpty { Text(sub).font(.readex(14)).foregroundStyle(c.mut).padding(.top, 4) }
            }.padding(.horizontal, 18).padding(.bottom, 18)
        }
        .background(c.wool)
    }
}

/* the learner's Google photo, or the first letter of their name on red, in a gold ring */
struct Avatar: View {
    @Environment(\.hala) var c
    let size: CGFloat; var ring: CGFloat = 2
    var body: some View {
        let url = Hala.shared.me?.photoURL
        ZStack {
            Circle().fill(c.red)
            AsyncImage(url: url) { img in img.resizable().scaledToFill() } placeholder: {
                Text(String(Hala.shared.myName.prefix(1)).uppercased()).font(.readex(size * 0.44, .bold)).foregroundStyle(.white)
            }
        }
        .frame(width: size - ring * 2, height: size - ring * 2).clipShape(Circle())
        .padding(ring).overlay(Circle().strokeBorder(c.gold, lineWidth: ring))
    }
}
/* the loose threads under a rug, fading out */
private struct Fringe: View {
    @Environment(\.hala) var c
    var body: some View {
        Canvas { ctx, sz in
            var x: CGFloat = 0
            while x < sz.width {
                ctx.fill(Path(CGRect(x: x, y: 0, width: 3, height: sz.height)),
                         with: .linearGradient(Gradient(stops: [.init(color: c.warp, location: 0), .init(color: c.warp, location: 0.3), .init(color: c.warp.opacity(0), location: 1)]),
                                               startPoint: .zero, endPoint: CGPoint(x: 0, y: sz.height)))
                x += 10
            }
        }.frame(height: 30).padding(.horizontal, 10)
    }
}

/* ---------- Progress ---------- */
private struct ProgressTab: View {
    @Environment(\.hala) var c
    let r: Rules; let openFriend: (Account.Friend) -> Void
    @State private var rugLv: String?
    var body: some View {
        let h = Hala.shared, flat = r.course.flat
        let doneN = flat.filter(r.isDone).count, dia = flat.reduce(0) { $0 + r.stars($1) }, ln = r.learned().count, sk = r.streakNow()
        VStack(spacing: 10) {
            HStack(spacing: 10) {
                StatTile(t: Color(hex: 0xE9A21B), icon: AnyView(Icons.star(24)), n: Int(Mj.n(h.store["xp"])), of: 0, label: "Total XP")
                StatTile(t: Color(hex: 0xE8590C), icon: AnyView(Icons.fire(24)), n: sk, of: 0, label: sk == 1 ? "Day streak" : "Days in a row")
            }
            HStack(spacing: 10) {
                StatTile(t: c.red, icon: AnyView(Diamond(on: true, size: 22, color: c.red)), n: doneN, of: flat.count, label: "Bands woven")
                StatTile(t: c.teal, icon: AnyView(Text("ع").font(.naskh(20)).foregroundStyle(c.dark ? Color(hex: 0x62D0D8) : c.teal)), n: ln, of: 28, label: "Letters learned")
            }
        }.padding(.top, 20)
        /* the rug, a level at a time: the learner's current level first */
        let lv = rugLv ?? r.curLevel()
        Sec(title: h.store.dialChosen ? "Your \(Content.shared.dialects[h.store.dial]?.nm ?? "") rug" : "Your rug",
            sub: "\(dia) of \(flat.count * 3) diamonds earned. Every band you finish is woven in here.") {
            Flow(spacing: 8, line: 8) {
                ForEach(Content.shared.levels.filter { !r.lvUnits($0.id).isEmpty }, id: \.id) { l in
                    let st = r.lvUnits(l.id).flatMap { $0.st }, on = l.id == lv
                    Button { rugLv = l.id } label: {
                        HStack(alignment: .lastTextBaseline, spacing: 6) { Text(l.id).font(.readex(14, .bold)); Text("\(st.filter(r.isDone).count)/\(st.count)").font(.readex(12)).opacity(0.75) }
                            .foregroundStyle(on ? c.bg : c.ink).padding(.horizontal, 14).padding(.vertical, 8)
                            .background(Capsule().fill(on ? c.ink : c.card)).overlay(Capsule().strokeBorder(on ? c.ink : c.line, lineWidth: 1.5))
                    }.buttonStyle(.plain)
                }
            }.padding(.bottom, 12)
            MiniRug(rows: r.lvUnits(lv).map { u in (u, u.st.filter(r.isDone).count, u.st.map(r.isDone)) })
        }
        .onChange(of: h.store.dial) { rugLv = nil }
        /* the six landmarks of the dialect being learned, earned in A0 */
        let lmu = r.course.units.filter { !$0.sc.isEmpty && $0.lv == "A0" }
        Sec(title: "Landmarks", sub: "\(lmu.filter(r.unitDone).count) of \(lmu.count) coloured in. Finish a unit to bring its landmark to life.") {
            LazyVGrid(columns: [GridItem(.flexible(), spacing: 10), GridItem(.flexible(), spacing: 10)], spacing: 10) {
                ForEach(lmu, id: \.key) { Landmark(r: r, u: $0) }
            }
        }
        if h.me != nil { CircleSection(openFriend: openFriend) }
    }
}

/* a stat tile: coloured icon, the number, and a bar when there is a total */
struct StatTile: View {
    @Environment(\.hala) var c
    let t: Color; let icon: AnyView; let n: Int; let of: Int; let label: String
    var body: some View {
        HStack(spacing: 12) {
            icon.frame(width: 42, height: 42).background(RoundedRectangle(cornerRadius: 12).fill(t.opacity(0.18)))
            VStack(alignment: .leading, spacing: 0) {
                HStack(alignment: .lastTextBaseline, spacing: 0) {
                    Text("\(n)").font(.readex(24, .bold))
                    if of > 0 { Text(" / \(of)").font(.readex(13, .semibold)).foregroundStyle(c.mut) }
                }
                Text(label).font(.readex(13)).foregroundStyle(c.mut)
            }
            Spacer(minLength: 0)
        }
        .padding(.leading, 14).padding(.trailing, 10).padding(.top, 14).padding(.bottom, 18)
        .overlay(alignment: .bottom) {
            if of > 0 {
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Capsule().fill(c.line.mix(t, 0.15))
                        Capsule().fill(t).frame(width: g.size.width * min(1, CGFloat(n) / CGFloat(of)))
                    }
                }.frame(height: 4).padding(.horizontal, 14).padding(.bottom, 8)
            }
        }
        .frame(maxWidth: .infinity)
        .background(RoundedRectangle(cornerRadius: 14).fill(LinearGradient(stops: [.init(color: c.card.mix(t, 0.12), location: 0), .init(color: c.card, location: 0.7)],
                                                                            startPoint: .topLeading, endPoint: .bottomTrailing)))
        .overlay(RoundedRectangle(cornerRadius: 14).strokeBorder(c.line, lineWidth: 1.5))
    }
}

/* a small rug: a row per unit with its title and its bands, woven or bare */
private struct MiniRug: View {
    @Environment(\.hala) var c
    let rows: [(CourseUnit, Int, [Bool])]
    var body: some View {
        VStack(spacing: 0) {
            VStack(spacing: 0) {
                Sadu()
                ForEach(rows.indices, id: \.self) { i in
                    let (u, dn, cells) = rows[i]
                    if i > 0 { Rectangle().fill(c.line).frame(height: 1) }
                    HStack(spacing: 0) {
                        VStack(alignment: .leading, spacing: 0) {
                            Text(u.t).font(.readex(14, .semibold)); Text("\(dn) of \(u.st.count)").font(.readex(12)).foregroundStyle(c.mut)
                        }.padding(.horizontal, 12).padding(.vertical, 9).frame(width: 118, alignment: .leading).frame(maxHeight: .infinity)
                            .overlay(alignment: .trailing) { Rectangle().fill(Color(css: u.c)).frame(width: 4) }
                        HStack(spacing: 0) {
                            ForEach(u.st.indices, id: \.self) { k in
                                HStack(spacing: 0) {
                                    Rectangle().fill(c.line).frame(width: 1)
                                    Group { if cells[k] { Pattern(file: Pics.patFile(u.st[k]), tile: 23) } else { Warp(gap: 7) } }
                                }
                            }
                        }.frame(minHeight: 46)
                    }.fixedSize(horizontal: false, vertical: true)
                }
                Sadu()
            }
            .background(c.wool).padding(.horizontal, 10).background(edgeOf(c))
            Fringe()
        }
    }
}

/* a landmark: grey until its unit is finished, then in the country's colour (lmArt in profile.js) */
private struct Landmark: View {
    @Environment(\.hala) var c
    let r: Rules; let u: CourseUnit
    var body: some View {
        let d = r.unitDone(u), dial = Hala.shared.store.dial, sh = Content.shared, idx = r.lmIndex(u)
        let sc = Color(css: sh.scc[dial] ?? "#0f7c8c")
        VStack(alignment: .leading, spacing: 0) {
            ZStack {
                (d ? sc : c.wool)
                if let img = Pics.image("lm/\(dial)-\(idx).png") {
                    /* white shapes tinted the warp colour while still to do; black shade stays black */
                    Image(uiImage: img).resizable().renderingMode(.original).colorMultiply(d ? .white : c.warp)
                }
            }.aspectRatio(200 / 120, contentMode: .fit)
            VStack(alignment: .leading, spacing: 0) {
                Text(sh.scenes[dial]?.at(idx) ?? "").font(.readex(14, .semibold))
                Text(d ? sh.dialects[dial]?.land ?? "" : "Finish unit \((r.course.units.firstIndex { $0 === u } ?? 0) + 1)").font(.readex(13)).foregroundStyle(c.mut)
            }.padding(.horizontal, 10).padding(.top, 8).padding(.bottom, 10)
        }
        .background(c.card).clipShape(RoundedRectangle(cornerRadius: 10))
        .overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(d ? sc : c.line, lineWidth: 1.5))
    }
}

/* ---------- the weaving circle (src/ui/circle.js) ---------- */
@Observable private final class CircleState { static let shared = CircleState(); var code = ""; var list: [Account.Friend] = []; var uid = "" }
private let WHY = ["bad": "That doesn't look like an invite code. Codes have 8 letters and numbers, like ABCD-2345.",
    "none": "No one has that code. Check it with your friend; they may have made a new one.",
    "self": "That's your own code. Share it with a friend instead.",
    "already": "You're already in a circle together.",
    "full": "Your circle is full: it holds up to \(Account.MAXF) friends."]
/* a friend's streak as it stands today (missed days covered by their streak savers) */
private func fStreak(_ f: Account.Friend) -> Int {
    if f.last.isEmpty { return 0 }
    let g = Days.between(f.last, Days.today())
    return g <= 1 || g - 1 <= Int64(min(2, f.sav)) ? f.streak : 0
}
private func order(_ l: [Account.Friend]) -> [Account.Friend] { l.sorted { (fStreak($0), $0.xp) > (fStreak($1), $1.xp) } }
private func nameOf(_ f: Account.Friend) -> String { f.empty ? "New weaver" : f.name.isEmpty ? "Weaver" : f.name }
private func latestOf(_ f: Account.Friend, _ flat: [Band]) -> Band? { flat.first { $0.id == f.hdr && f.done[$0.id] != nil } ?? flat.last { f.done[$0.id] != nil } }

private struct CircleSection: View {
    @Environment(\.hala) var c
    let openFriend: (Account.Friend) -> Void
    @State private var msg = ""
    @State private var err = false
    @State private var input = ""
    var body: some View {
        let cs = CircleState.shared, flat = Hala.shared.course.flat
        if let uid = Hala.shared.me?.uid {
            Sec(title: "Your weaving circle", sub: "Weave alongside friends and keep each other going. Friends in your circle see your name, streak, XP and rug, never your email.") {
                VStack(spacing: 2) {
                    Text("Your invite code").font(.readex(13)).foregroundStyle(c.mut)
                    Text(cs.code.isEmpty ? "…" : Account.pretty(cs.code)).font(.system(size: 24, weight: .bold, design: .monospaced)).kerning(2)
                    if !cs.code.isEmpty {
                        ShareLink(item: "Learn Gulf Arabic with me on Hala! My invite code is \(Account.pretty(cs.code)). https://learnkhaleeji.com/#join=\(cs.code)",
                                  subject: Text("Weave with me on Hala")) {
                            Text("INVITE A FRIEND").font(.readex(15, .bold)).kerning(1).foregroundStyle(.white).frame(maxWidth: .infinity).padding(.vertical, 14)
                                .background(RoundedRectangle(cornerRadius: 14).fill(c.red)).background(RoundedRectangle(cornerRadius: 14).fill(c.red.mix(.black, 0.28)).offset(y: 4))
                        }.padding(.top, 10).padding(.bottom, 4)
                    }
                }
                .frame(maxWidth: .infinity).padding(.horizontal, 16).padding(.vertical, 14)
                .background(RoundedRectangle(cornerRadius: 12).fill(c.wool)).overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line, lineWidth: 2))
                HStack(spacing: 10) {
                    PField(text: $input, hint: "A friend's code, like ABCD-2345").textInputAutocapitalization(.characters)
                        .onChange(of: input) { _, v in let u = String(v.uppercased().prefix(12)); if u != v { input = u } }
                    HalaButton("Add", ghost: true, wide: false) {
                        if Account.clean(input).isEmpty { return }
                        let code = input
                        Task { @MainActor in
                            do {
                                let f = try await Account.addFriend(uid, code); cs.list = order(try await Account.friends(uid)); input = ""
                                msg = "You and \(cs.list.first { $0.uid == f }.map(nameOf) ?? "your friend") are now in each other's circle."; err = false
                            } catch let e as Account.Why { msg = WHY[e.code] ?? ""; err = true }
                            catch { msg = "Couldn't add them. Check your connection and try again."; err = true }
                        }
                    }
                }.padding(.top, 12)
                if !msg.isEmpty { Text(msg).font(.readex(14)).foregroundStyle(err ? c.bad : c.ok).padding(.top, 6) }
                if cs.list.isEmpty {
                    Text("No one in your circle yet. Send a friend your code, or add theirs above.").font(.readex(14)).foregroundStyle(c.mut).multilineTextAlignment(.center)
                        .frame(maxWidth: .infinity).padding(14).overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line, style: StrokeStyle(lineWidth: 1.5, dash: [6, 4]))).padding(.top, 12)
                } else {
                    VStack(spacing: 10) {
                        ForEach(cs.list) { f in
                            let sk = fStreak(f), b = flat.filter { f.done[$0.id] != nil }.count
                            Button { openFriend(f) } label: {
                                HStack(spacing: 14) {
                                    FriendAvatar(f: f, l: latestOf(f, flat), size: 48)
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(nameOf(f)).font(.readex(16, .bold))
                                        if f.empty { Text("Just joined").font(.readex(13)).foregroundStyle(c.mut) }
                                        else { HStack(spacing: 2) { Icons.fire(14); Text("\(sk)-day streak · \(f.xp) XP · \(b) bands").font(.readex(13)).foregroundStyle(c.mut) } }
                                    }.frame(maxWidth: .infinity, alignment: .leading)
                                    if f.last == Days.today() {
                                        Text("Wove today").font(.readex(12, .bold)).foregroundStyle(c.teal).padding(.horizontal, 9).padding(.vertical, 3)
                                            .overlay(Capsule().strokeBorder(c.teal, lineWidth: 1.5))
                                    }
                                }
                                .foregroundStyle(c.ink).padding(.horizontal, 14).padding(.vertical, 10).card(c, radius: 12)
                            }.buttonStyle(.plain)
                        }
                    }.padding(.top, 12)
                }
            }
            .task(id: uid) {
                if cs.uid != uid { cs.code = ""; cs.list = []; cs.uid = uid }
                do { cs.code = try await Account.myCode(uid); cs.list = order(try await Account.friends(uid)) }
                catch { msg = "Couldn't load your circle. Check your connection and try again."; err = true }
            }
        }
    }
}
private struct FriendAvatar: View {
    @Environment(\.hala) var c
    let f: Account.Friend; let l: Band?; let size: CGFloat
    var body: some View {
        ZStack {
            Circle().fill(c.red)
            if let l { Pattern(file: Pics.patFile(l), tile: size / 2) }
            Text(String(nameOf(f).prefix(1)).uppercased()).font(.readex(size * 0.42, .bold)).foregroundStyle(.white)
                .frame(width: size * 0.67, height: size * 0.67).background(Circle().fill(c.red))
        }
        .frame(width: size, height: size).clipShape(Circle()).overlay(Circle().strokeBorder(c.gold, lineWidth: 2))
    }
}
private struct FriendCard: View {
    @Environment(\.hala) var c
    let f: Account.Friend; let close: () -> Void
    @State private var sure = false
    @State private var busy = false
    @State private var label = "Remove from circle"
    var body: some View {
        let course = Hala.shared.course, flat = course.flat
        let sk = fStreak(f), b = flat.filter { f.done[$0.id] != nil }.count, dia = flat.reduce(0) { $0 + (f.done[$1.id] ?? 0) }, l = latestOf(f, flat)
        Group { if let l { Pattern(file: Pics.patFile(l)) } else { Warp() } }.frame(height: 90).clipShape(RoundedRectangle(cornerRadius: 12))
        FriendAvatar(f: f, l: l, size: 84).overlay(Circle().strokeBorder(c.bg, lineWidth: 4).padding(-4)).padding(.leading, 16).padding(.top, -52)
        Text(nameOf(f)).font(.readex(22, .bold)).padding(.top, 8).padding(.bottom, 10)
        HStack(spacing: 10) {
            StatTile(t: Color(hex: 0xE8590C), icon: AnyView(Icons.fire(24)), n: sk, of: 0, label: "Day streak")
            StatTile(t: Color(hex: 0xE9A21B), icon: AnyView(Icons.star(24)), n: f.xp, of: 0, label: "Total XP")
        }
        StatTile(t: c.red, icon: AnyView(Diamond(on: true, size: 22, color: c.red)), n: b, of: flat.count, label: "Bands woven")
        Meta(t: "\(dia) of \(flat.count * 3) diamonds in their rug.")
        let rows = course.units.filter { u in u.st.contains { f.done[$0.id] != nil } }.map { u in (u, u.st.filter { f.done[$0.id] != nil }.count, u.st.map { f.done[$0.id] != nil }) }
        if rows.isEmpty {
            Text("No bands woven yet.").font(.readex(14)).foregroundStyle(c.mut).frame(maxWidth: .infinity).padding(14)
                .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line, style: StrokeStyle(lineWidth: 1.5, dash: [6, 4])))
        } else { MiniRug(rows: rows) }
        HStack(spacing: 10) {
            HalaButton("Close", ghost: true, action: close)
            HalaButton(label, enabled: !busy, ghost: true, ink: c.bad) {
                if !sure { sure = true; label = "Tap again to remove"; return }
                busy = true
                Task { @MainActor in
                    do { try await Account.removeFriend(Hala.shared.me!.uid, f.uid); CircleState.shared.list.removeAll { $0.uid == f.uid }; close() }
                    catch { busy = false; label = "Couldn't remove. Try again" }
                }
            }
        }.padding(.top, 8)
    }
}

/* ---------- header picker: any band of a finished unit ---------- */
private struct HeaderSheet: View {
    @Environment(\.hala) var c
    let r: Rules; let done: () -> Void
    var body: some View {
        let h = Hala.shared; let _ = h.version
        let cur = r.course.flat.first { $0.id == Mj.s(h.store["hdr"]) && r.unitDone($0.unit) }
        Text("Your header").font(.readex(22, .bold))
        Meta(t: "Finish a whole unit to unlock its bands for your header.")
        H4(t: "Default", small: nil)
        Swatch(on: cur == nil, pick: { h.setHeader("") }) { ZStack { Warp(); Text("Latest band").font(.readex(12)).foregroundStyle(c.mut) } }.frame(width: 110)
        ForEach(Array(r.course.units.enumerated()), id: \.offset) { ui, u in
            H4(t: u.t, small: "Unit \(ui + 1)")
            if r.unitDone(u) {
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 8), count: 3), spacing: 8) {
                    ForEach(u.st, id: \.id) { b in Swatch(on: cur === b, pick: { h.setHeader(b.id) }) { Pattern(file: Pics.patFile(b), tile: 29) } }
                }
            } else {
                HStack(spacing: 10) {
                    Icons.lock(c.mut, 16)
                    Text("Finish all \(u.st.count) bands to unlock (\(u.st.filter(r.isDone).count) of \(u.st.count) done)").font(.readex(14)).foregroundStyle(c.mut)
                }.frame(maxWidth: .infinity, alignment: .leading).padding(12)
                    .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line, style: StrokeStyle(lineWidth: 1.5, dash: [6, 4])))
            }
        }
        HalaButton("Done", ghost: true, action: done).padding(.top, 18)
    }
}
private struct H4: View { @Environment(\.hala) var c; let t: String; let small: String?
    var body: some View { HStack(spacing: 0) { Text(t).font(.readex(15, .semibold)); if let small { Text(" · \(small)").font(.readex(15)).foregroundStyle(c.mut) } }.padding(.top, 16).padding(.bottom, 8) }
}
private struct Swatch<C: View>: View {
    @Environment(\.hala) var c
    let on: Bool; let pick: () -> Void; @ViewBuilder let content: () -> C
    var body: some View {
        Button(action: pick) {
            content().clipShape(RoundedRectangle(cornerRadius: 5)).padding(on ? 4 : 2).frame(height: 58)
                .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(on ? c.gold : c.line, lineWidth: on ? 4 : 2))
                .overlay(alignment: .bottomTrailing) {
                    if on { Text("✓").font(.readex(13, .bold)).foregroundStyle(Color(hex: 0x1B1414)).frame(width: 20, height: 20).background(Circle().fill(c.gold)).padding(2) }
                }
        }.buttonStyle(.plain)
    }
}

/* ---------- Settings ---------- */
private struct POpt { let k, name: String; var sub = ""; var flag: String? = nil }
private struct SettingsTab: View {
    @Environment(\.hala) var c
    let r: Rules
    var body: some View {
        let h = Hala.shared, s = h.store, sh = Content.shared, total = r.course.flat.count, p = Prefs.shared
        Sec(title: "Daily goal", sub: "How much XP you aim for each day. A new band gives about 25 XP, practice about 15.") {
            PGrid(opts: [(15, "Casual"), (30, "Regular"), (50, "Serious"), (80, "Intense")].map { POpt(k: "\($0.0)", name: $0.1, sub: "\($0.0) XP a day") }, cur: "\(r.goal())", cols: 2) { h.setGoal(Int($0) ?? 30) }
            HStack(spacing: 12) {
                Icons.fire(28)
                VStack(alignment: .leading, spacing: 2) {
                    Text("\(s["sav"] == nil ? 0 : Int(Mj.n(s["sav"]))) of 2 streak savers").font(.readex(16, .bold))
                    Text("A streak saver keeps your streak going if you miss a day. You earn one for every 7 days in a row.").font(.readex(14)).foregroundStyle(c.mut)
                }
            }.padding(.horizontal, 14).padding(.vertical, 12).frame(maxWidth: .infinity, alignment: .leading)
                .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line, lineWidth: 1.5)).padding(.top, 14)
        }
        Sec(title: "Dialect", sub: "Which Gulf Arabic you’re learning. Each dialect has its own rug, so switching never loses anything. The alphabet and reading count in every dialect.") {
            PGrid(opts: Questions.GULF.map { k in let n = r.bandsIn(k); return POpt(k: k, name: sh.dialects[k]?.nm ?? k, sub: n > 0 ? "\(n) of \(total) bands" : "Not started", flag: k) },
                  cur: s.dialChosen ? s.dial : "", cols: 3) { if !(s.dialChosen && $0 == s.dial) { h.chooseDialect($0) } }
        }
        let vp = s.voice.components(separatedBy: "-"), vi = sh.voices[vp[0]]
        Sec(title: "Voice", sub: "Who reads the Arabic to you, in the voice of your dialect’s country. Words typical of another country are read in that country’s voice.") {
            PGrid(opts: [POpt(k: "m", name: "Man", sub: vi?.m ?? ""), POpt(k: "f", name: "Woman", sub: vi?.f ?? "")], cur: vp.at(1) ?? "m", cols: 2) { h.setSex($0); h.speaker.say("أهلاً وسهلاً") }
        }
        Sec(title: "Appearance", sub: "Light or dark, on this device.") {
            PGrid(opts: [POpt(k: "auto", name: "Automatic", sub: "Like your device"), POpt(k: "light", name: "Light", sub: "Always light"), POpt(k: "dark", name: "Dark", sub: "Always dark")],
                  cur: p.theme, cols: 3) { p.changeTheme($0) }
        }
        Sec(title: "Sound", sub: "All sound on this device: the Arabic recordings and the effects. The speaker at the top of a lesson does the same. With sound off, lessons leave out the listening questions.") {
            PGrid(opts: [POpt(k: "1", name: "On"), POpt(k: "0", name: "Off")], cur: p.muted ? "0" : "1", cols: 2) { h.speaker.muted = $0 == "0"; h.bump() }
        }
        Sec(title: "Sound effects", sub: "The oud for right and wrong answers and the loom when a band is woven, on this device.") {
            PGrid(opts: [POpt(k: "1", name: "On"), POpt(k: "0", name: "Off")], cur: p.sfx ? "1" : "0", cols: 2) { p.changeSfx($0 == "1") }
        }
    }
}
/* the website's radio buttons (.goals): a grid of cards, the picked one raised in red */
private struct PGrid: View {
    @Environment(\.hala) var c
    let opts: [POpt]; let cur: String; let cols: Int; let pick: (String) -> Void
    var body: some View {
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 10), count: cols), spacing: 10) {
            ForEach(opts, id: \.k) { o in
                let on = o.k == cur
                Button { pick(o.k) } label: {
                    VStack(spacing: 2) {
                        if let f = o.flag { Flag(cc: f).overlay(RoundedRectangle(cornerRadius: 3).strokeBorder(c.line, lineWidth: 1)).padding(.bottom, 4) }
                        Text(o.name).font(.readex(15, .bold)).foregroundStyle(c.ink).multilineTextAlignment(.center)
                        if !o.sub.isEmpty { Text(o.sub).font(.readex(13)).foregroundStyle(c.mut).multilineTextAlignment(.center) }
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity).padding(.horizontal, 6).padding(.vertical, 12)
                    .background(RoundedRectangle(cornerRadius: 12).fill(on ? c.wool : c.card))
                    .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(on ? c.acc : c.line, lineWidth: 2))
                    .background(RoundedRectangle(cornerRadius: 12).fill(on ? c.acc : .clear).offset(y: 3))
                    .padding(.bottom, 3)
                }.buttonStyle(.plain)
            }
        }
    }
}

/* ---------- Account ---------- */
private struct AccountTab: View {
    @Environment(\.hala) var c
    let open: (PSheet) -> Void
    @State private var name: String?
    @State private var msg = ""
    @State private var err = false
    @State private var armed = false
    @State private var wiping = false
    @State private var wipeMsg = ""
    var body: some View {
        if let me = Hala.shared.me {
            let pw = Account.hasPassword, google = Account.hasGoogle, apple = Account.hasApple
            let nameB = Binding(get: { name ?? me.displayName ?? "" }, set: { name = String($0.prefix(60)) })
            Sec(title: "Profile", sub: "Your name is what friends in your weaving circle see.") {
                PCard {
                    PRow(k: "Name") {
                        HStack(spacing: 8) {
                            PField(text: nameB, hint: "")
                            HalaButton("Save", ghost: true, small: true, wide: false) {
                                let v = nameB.wrappedValue.trimmingCharacters(in: .whitespaces)
                                if v.isEmpty { msg = "Enter a name."; err = true; return }
                                Task { @MainActor in do { try await Account.setName(v); msg = "Name saved."; err = false } catch { msg = errText(error); err = true } }
                            }
                        }.padding(.top, 4)
                    }
                    PRow(k: "Email", v: me.email ?? "", note: pw ? nil : apple ? "From your Apple ID" : "From your Google account", btn: pw ? ("Change", { open(.mail) }) : nil)
                    PRow(k: "Sign-in", v: [google ? "Google" : nil, apple ? "Apple" : nil, pw ? "password" : nil].compactMap { $0 }.joined(separator: " and ").capitalizedFirst,
                         note: pw ? nil : "Your email and password are managed by \(apple ? "Apple" : "Google")", btn: pw ? ("Change password", { open(.pw) }) : nil, last: true)
                }
                if !msg.isEmpty { Text(msg).font(.readex(14)).foregroundStyle(err ? c.bad : c.ok).padding(.top, 8) }
            }
            Sec(title: "Your progress", sub: nil) {
                PCard {
                    let bad = Hala.shared.syncState == "error"
                    HStack(alignment: .top, spacing: 8) {
                        Circle().fill(bad ? c.bad : c.ok).frame(width: 9, height: 9).padding(.top, 6)
                        Text(bad ? "Not synced yet. It is kept on this device and syncs after your next lesson." : "Saved to your account and synced across devices").font(.readex(15))
                        Spacer(minLength: 0)
                    }.padding(.horizontal, 16).padding(.vertical, 14)
                }
            }
            Sec(title: "Start over", sub: "These can’t be undone.") {
                PCard {
                    PRow(k: "Reset progress", v: "Erase your bands, XP and streak in every dialect, and start again", note: "Your account stays. You’ll be asked to tap twice.") {
                        HalaButton(armed ? "Tap again to erase everything" : "Reset progress", enabled: !wiping, ghost: !armed, small: true, ink: c.bad, wide: false) {
                            if !armed { armed = true; DispatchQueue.main.asyncAfter(deadline: .now() + 4) { armed = false }; return }
                            armed = false; wiping = true
                            Task { @MainActor in
                                wipeMsg = await Hala.shared.resetProgress() ? "Your progress is reset." : "Couldn’t reset. Check your connection and try again."
                                wiping = false
                            }
                        }.padding(.top, 8)
                        if !wipeMsg.isEmpty { Text(wipeMsg).font(.readex(14)).foregroundStyle(c.mut) }
                    }
                    PRow(k: "Delete account", v: "Remove your account and everything saved in it", last: true) {
                        HalaButton("Delete", ghost: true, small: true, ink: c.bad, wide: false) { open(.del) }.padding(.top, 8)
                    }
                }
            }
            Sec(title: "Signed in", sub: nil) {
                PCard {
                    HStack(spacing: 14) {
                        Avatar(size: 52)
                        VStack(alignment: .leading, spacing: 2) { Text(Hala.shared.myName).font(.readex(16, .bold)); Text(me.email ?? "").font(.readex(13)).foregroundStyle(c.mut) }
                            .frame(maxWidth: .infinity, alignment: .leading)
                        HalaButton("Sign out", ghost: true, small: true, wide: false) { Hala.shared.signOut() }
                    }.padding(.horizontal, 16).padding(.vertical, 14).background(c.wool)
                }
                Text("Signing out keeps your progress safe in your account.").font(.readex(13)).foregroundStyle(c.mut).padding(.top, 8)
            }
        } else {
            Sec(title: "Account", sub: "Sign in to keep your rug, XP and streak on every device.") {
                Text(Hala.shared.auth == nil ? "Accounts aren’t set up in this build yet." : "You're using Hala without an account on this device.").foregroundStyle(c.mut)
            }
        }
    }
}
extension String { var capitalizedFirst: String { prefix(1).uppercased() + dropFirst() } }
private struct PCard<C: View>: View {
    @Environment(\.hala) var c
    @ViewBuilder let content: () -> C
    var body: some View { VStack(spacing: 0) { content() }.background(c.card).clipShape(RoundedRectangle(cornerRadius: 12)).overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line, lineWidth: 1.5)) }
}
/* a row of the account card: a small label, its value and a note, and a button at the side, or more below */
private struct PRow<M: View>: View {
    @Environment(\.hala) var c
    let k: String; var v: String? = nil; var note: String? = nil; var btn: (String, () -> Void)? = nil; var last = false
    @ViewBuilder var more: () -> M
    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 0) {
                Text(k.uppercased()).font(.readex(13, .semibold)).kerning(0.6).foregroundStyle(c.mut)
                if let v { Text(v).font(.readex(15)).padding(.top, 4) }
                if let note { Text(note).font(.readex(13)).foregroundStyle(c.mut) }
                more()
            }.frame(maxWidth: .infinity, alignment: .leading)
            if let btn { HalaButton(btn.0, ghost: true, small: true, wide: false, action: btn.1) }
        }
        .padding(.horizontal, 16).padding(.vertical, 14)
        .overlay(alignment: .bottom) { if !last { Rectangle().fill(c.line).frame(height: 1) } }
    }
}
extension PRow where M == EmptyView {
    init(k: String, v: String? = nil, note: String? = nil, btn: (String, () -> Void)? = nil, last: Bool = false) {
        self.k = k; self.v = v; self.note = note; self.btn = btn; self.last = last; self.more = { EmptyView() }
    }
}
struct PField: View {
    @Environment(\.hala) var c
    @Binding var text: String; let hint: String; var secure = false
    var body: some View {
        Group { if secure { SecureField(hint, text: $text) } else { TextField(hint, text: $text) } }
            .font(.readex(15)).autocorrectionDisabled()
            .padding(.horizontal, 12).padding(.vertical, 11)
            .background(RoundedRectangle(cornerRadius: 10).fill(c.bg)).overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(c.line, lineWidth: 1.5))
    }
}
private struct Labeled<C: View>: View { let label: String; @ViewBuilder let content: () -> C
    var body: some View { VStack(alignment: .leading, spacing: 6) { Text(label).font(.readex(14, .semibold)); content() }.padding(.top, 12) }
}

/* ---------- password, email and delete (src/ui/accountEdit.js) ---------- */
private func why(_ e: Error) -> String {
    let n = e as NSError
    if n.domain == AuthErrorDomain, let code = AuthErrorCode(rawValue: n.code) {
        switch code {
        case .invalidCredential, .wrongPassword: return "That isn’t your current password."
        case .emailAlreadyInUse: return "That email already has a Hala account."
        case .userMismatch: return "That’s a different account. Choose the one you use for Hala."
        case .requiresRecentLogin: return "For your safety, sign out and sign in again, then try once more."
        default: break
        }
    }
    return errText(e)
}
private struct EditFoot: View {
    @Environment(\.hala) var c
    let label: String; let busy: Bool; let msg: String; let err: Bool; let setMsg: (String, Bool) -> Void; let cancel: () -> Void; let go: () -> Void
    var body: some View {
        if !msg.isEmpty { Text(msg).font(.readex(14)).foregroundStyle(err ? c.bad : c.ok).padding(.top, 10) }
        HStack(spacing: 10) { HalaButton("Cancel", ghost: true, action: cancel); HalaButton(label, enabled: !busy, action: go) }.padding(.top, 14)
        Button {
            Task { @MainActor in do { try await Account.sendReset(); setMsg("We sent a link to \(Hala.shared.me?.email ?? "") to choose a new password.", false) } catch { setMsg(why(error), true) } }
        } label: { Text("Forgot your current password?").font(.readex(14)).foregroundStyle(c.acc) }.padding(.top, 10)
    }
}
private struct PasswordSheet: View {
    let close: () -> Void; let done: (String, String) -> Void
    @State private var cur = ""
    @State private var np = ""
    @State private var msg = ""
    @State private var err = false
    @State private var busy = false
    var body: some View {
        Text("Change your password").font(.readex(22, .bold)); Meta(t: "Use at least 8 characters.")
        Labeled(label: "Current password") { PField(text: $cur, hint: "", secure: true).textContentType(.password) }
        Labeled(label: "New password") { PField(text: $np, hint: "", secure: true).textContentType(.newPassword) }
        EditFoot(label: "Change password", busy: busy, msg: msg, err: err, setMsg: { msg = $0; err = $1 }, cancel: close) {
            if np.count < 8 { msg = "Your new password needs at least 8 characters."; err = true; return }
            if np == cur { msg = "Choose a password different from your current one."; err = true; return }
            if cur.isEmpty { msg = "Enter your current password."; err = true; return }
            busy = true; msg = ""
            Task { @MainActor in do { try await Account.changePassword(cur, np); done("Password changed", "Use your new password next time you sign in.") } catch { busy = false; msg = why(error); err = true } }
        }
    }
}
private struct EmailSheet: View {
    let close: () -> Void; let done: (String, String) -> Void
    @State private var to = ""
    @State private var cur = ""
    @State private var msg = ""
    @State private var err = false
    @State private var busy = false
    var body: some View {
        let now = Hala.shared.me?.email ?? ""
        Text("Change your email").font(.readex(22, .bold))
        Meta(t: "You sign in with \(now) now. We’ll send a link to the new address to check it’s yours.")
        Labeled(label: "New email") { PField(text: $to, hint: "").keyboardType(.emailAddress).textInputAutocapitalization(.never) }
        Labeled(label: "Current password") { PField(text: $cur, hint: "", secure: true).textContentType(.password) }
        EditFoot(label: "Send link", busy: busy, msg: msg, err: err, setMsg: { msg = $0; err = $1 }, cancel: close) {
            let t = to.trimmingCharacters(in: .whitespaces)
            if !t.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$") { msg = "Enter a valid email address."; err = true; return }
            if t.lowercased() == now.lowercased() { msg = "That’s already your email."; err = true; return }
            if cur.isEmpty { msg = "Enter your current password."; err = true; return }
            busy = true; msg = ""
            Task { @MainActor in
                do { try await Account.changeEmail(cur, t)
                    done("Check your inbox", "We sent a link to \(t). Your email changes when you click it, and then you sign in with the new address. Until then, keep using \(now).")
                } catch { busy = false; msg = why(error); err = true }
            }
        }
    }
}
private struct DeleteSheet: View {
    @Environment(\.hala) var c
    let close: () -> Void; let done: (String, String) -> Void
    @State private var cur = ""
    @State private var msg = ""
    @State private var err = false
    @State private var busy = false
    var body: some View {
        let pw = Account.hasPassword, apple = Account.hasApple && !Account.hasGoogle
        Text("Delete your account?").font(.readex(22, .bold))
        Meta(t: "This deletes your account and everything in it: your progress and rug, XP, streak and weaving circle. Friends will no longer see you. This can’t be undone.")
        Meta(t: "Problem reports you sent from lessons are kept, so we can still fix the course.")
        if pw { Labeled(label: "Type your password to confirm") { PField(text: $cur, hint: "", secure: true).textContentType(.password) } }
        else if apple { Meta(t: "To confirm it’s you, sign in with Apple once more.") }
        else { Meta(t: "To confirm it’s you, sign in with Google once more.") }
        if !msg.isEmpty { Text(msg).font(.readex(14)).foregroundStyle(err ? c.bad : c.ok).padding(.top, 10) }
        VStack(spacing: 6) {
            if !pw && apple {
                SignInWithAppleButton(.continue) { SignIn.apple.prepare($0) } onCompletion: { r in
                    busy = true; msg = ""
                    Task { @MainActor in
                        do { guard let cred = try SignIn.apple.credential(r) else { busy = false; return }
                            msg = "Deleting your account…"; err = false
                            try await Account.delete(password: nil, credential: cred)
                            done("Your account is deleted", "Everything is gone. Thanks for weaving with Hala. You’re always welcome back.")
                        } catch { busy = false; msg = why(error); err = true }
                    }
                }
                .signInWithAppleButtonStyle(c.dark ? .white : .black).frame(height: 50).clipShape(RoundedRectangle(cornerRadius: 14)).disabled(busy)
            } else {
                HalaButton(pw ? "Delete my account" : "Confirm with Google and delete", enabled: !busy) {
                    if pw && cur.isEmpty { msg = "Type your password to confirm."; err = true; return }
                    busy = true; msg = ""
                    Task { @MainActor in
                        do {
                            var g: AuthCredential? = nil
                            if !pw { g = try await SignIn.google(); if g == nil { busy = false; return } }
                            msg = "Deleting your account…"; err = false
                            try await Account.delete(password: pw ? cur : nil, credential: g)
                            done("Your account is deleted", "Everything is gone. Thanks for weaving with Hala. You’re always welcome back.")
                        } catch { busy = false; msg = why(error); err = true }
                    }
                }
            }
            HalaButton("Keep my account", ghost: true, action: close)
        }.padding(.top, 14)
    }
}

/* ---------- small pieces ---------- */
struct Sec<C: View>: View {
    @Environment(\.hala) var c
    let title: String; let sub: String?; @ViewBuilder let content: () -> C
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(title).font(.readex(20, .semibold)).padding(.bottom, 4)
            if let sub { Text(sub).font(.readex(14)).foregroundStyle(c.mut).padding(.bottom, 14) }
            content()
        }.padding(.top, 30).frame(maxWidth: .infinity, alignment: .leading)
    }
}
struct Meta: View { @Environment(\.hala) var c; let t: String
    var body: some View { Text(t).font(.readex(15)).foregroundStyle(c.mut).padding(.top, 6).frame(maxWidth: .infinity, alignment: .leading) }
}

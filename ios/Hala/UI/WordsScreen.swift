import SwiftUI

/* The Words tab: every word and phrase from the bands you have woven, searchable, with its recording (src/ui/words.js). */
private struct Word: Identifiable { let ar, tr, en: String; var c = "", rg = ""; var let_: Letter? = nil; var loose = false
    var id: String { ar + "|" + en } }
private struct WGroup: Identifiable { let u: CourseUnit; let ws: [Word]; var id: String { u.key } }

/* words from woven bands, grouped by unit, without repeats */
private func learnedWords(_ r: Rules) -> [WGroup] {
    var seen = Set<String>(); var groups: [WGroup] = []
    let loose = Set(r.looseKeys().map { k in k.jsDrop(k.jsIndex(of: "~") + 1) })
    for u in r.course.units {
        var ws: [Word] = []
        for st in u.st {
            /* alphabet bands teach letters, each with an example word (أسد, lion for ا): those words count too */
            if !st.L.isEmpty && r.isDone(st) {
                for ch in st.letters { guard let l = Content.letterBy[ch], !l.w.isEmpty, seen.insert(l.w + "|" + l.we).inserted else { continue }
                    ws.append(Word(ar: l.w, tr: l.wt, en: l.we, let_: l)) }
                continue
            }
            if st.items.isEmpty || st.m == "tr" || !r.isDone(st) { continue }
            let six = !st.six.isEmpty
            for it in st.items where seen.insert(it.ar + "|" + it.en).inserted {
                ws.append(Word(ar: it.ar, tr: st.m == "az" ? it.az : it.tr, en: six ? "\(it.en) (\(it.cs.count) of 6 countries)" : it.en,
                               c: six ? it.cs.joined(separator: ",") : it.c, rg: six ? "" : it.rg, loose: loose.contains(it.ar)))
            }
        }
        if !ws.isEmpty { groups.append(WGroup(u: u, ws: ws)) }
    }
    return groups
}
/* the woven words whose Arabic, sounds, English or letter name contain the search */
private func matches(_ all: [WGroup], _ q: String) -> [Word] {
    var out: [Word] = []
    for g in all { for w in g.ws {
        var text: String = w.ar + " " + w.tr + " " + w.en
        if let l = w.let_ { text += " " + l.nm }
        if norm(text).contains(q) { out.append(w) }
    } }
    return out
}
private func norm(_ s: String) -> String {
    s.lowercased().decomposedStringWithCanonicalMapping.replacing("[\\u0300-\\u036f\\u064b-\\u0652ʿ’'-]", with: "")
}

struct WordsScreen: View {
    @Environment(\.hala) var c
    @State private var query = ""
    @State private var lvPick = ""
    @State private var open: Set<String>? = nil
    var body: some View {
        let h = Hala.shared; let _ = h.version
        let r = h.rules
        let all = learnedWords(r)
        let total = all.reduce(0) { $0 + $1.ws.count }
        let lvs = Content.shared.levels.filter { l in all.contains { $0.u.lv == l.id } }
        let lv = lvs.contains { $0.id == lvPick } ? lvPick : (lvs.contains { $0.id == r.curLevel() } ? r.curLevel() : lvs.last?.id ?? "")
        let q = norm(query.trimmingCharacters(in: .whitespaces))
        /* the newest unit with words starts open */
        let opened = open ?? Set(all.last.map { [$0.u.key] } ?? [])
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 0) {
                Text("Your words").font(.readex(26, .bold))
                if total > 0 { Text("\(total) word\(total > 1 ? "s" : "") and phrases woven so far.").foregroundStyle(c.mut).padding(.top, 4) }
                TextField("Search in English, Arabic or transliteration", text: $query).font(.readex(16)).autocorrectionDisabled().textInputAutocapitalization(.never)
                    .padding(.horizontal, 16).padding(.vertical, 14)
                    .background(RoundedRectangle(cornerRadius: 12).fill(c.card)).overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(c.line, lineWidth: 2))
                    .padding(.vertical, 14)
                if q.isEmpty && lvs.count > 1 {
                    HStack(spacing: 8) {
                        ForEach(lvs, id: \.id) { l in
                            let on = l.id == lv
                            Button { lvPick = l.id } label: {
                                HStack(alignment: .lastTextBaseline, spacing: 6) {
                                    Text(l.id).font(.readex(14, .bold))
                                    Text("\(all.filter { $0.u.lv == l.id }.reduce(0) { $0 + $1.ws.count })").font(.readex(12)).opacity(0.75)
                                }.foregroundStyle(on ? c.bg : c.ink).padding(.horizontal, 14).padding(.vertical, 8)
                                    .background(Capsule().fill(on ? c.ink : c.card)).overlay(Capsule().strokeBorder(on ? c.ink : c.line, lineWidth: 1.5))
                            }.buttonStyle(.plain)
                        }
                    }.padding(.bottom, 12)
                }
                if total == 0 { Empty(t: "Finish your first band and its words will appear here.") }
                else if !q.isEmpty {
                    let hits = matches(all, q)
                    if hits.isEmpty { Empty(t: "No woven word matches “\(query.trimmingCharacters(in: .whitespaces))”.") }
                    else { VStack(spacing: 0) { ForEach(hits.indices, id: \.self) { WordRow(w: hits[$0], line: $0 < hits.count - 1) } }.padding(.horizontal, 16).card(c, radius: 12) }
                } else {
                    ForEach(all.filter { $0.u.lv == lv || lvs.count < 2 }) { g in
                        let isOpen = opened.contains(g.u.key)
                        HStack(spacing: 0) {
                            Rectangle().fill(Color(css: g.u.c)).frame(width: 6)
                            VStack(spacing: 0) {
                                Button {
                                    var o = opened; if isOpen { o.remove(g.u.key) } else { o.insert(g.u.key) }
                                    withAnimation(.easeInOut(duration: 0.2)) { open = o }
                                } label: {
                                    HStack(spacing: 10) {
                                        VStack(alignment: .leading, spacing: 2) { Text(g.u.t).font(.readex(16, .bold)); Text("\(g.u.lv) · Unit \(g.u.li + 1)").font(.readex(13)).foregroundStyle(c.mut) }
                                            .frame(maxWidth: .infinity, alignment: .leading)
                                        if !g.u.ar.isEmpty { Text(g.u.ar).font(.naskh(18)).foregroundStyle(c.mut) }
                                        Text("\(g.ws.count)").font(.readex(13, .semibold)).foregroundStyle(c.mut).padding(.horizontal, 10).padding(.vertical, 2)
                                            .overlay(Capsule().strokeBorder(c.line, lineWidth: 1))
                                        Text("▾").foregroundStyle(c.mut).rotationEffect(.degrees(isOpen ? 180 : 0))
                                    }.padding(.horizontal, 16).padding(.vertical, 12).contentShape(Rectangle())
                                }.buttonStyle(.plain)
                                if isOpen {
                                    VStack(spacing: 0) {
                                        Rectangle().fill(c.line).frame(height: 1)
                                        ForEach(g.ws.indices, id: \.self) { WordRow(w: g.ws[$0], line: $0 < g.ws.count - 1) }
                                    }.padding(.horizontal, 16)
                                }
                            }
                        }
                        .card(c, radius: 12).clipShape(RoundedRectangle(cornerRadius: 12)).padding(.bottom, 10)
                    }
                }
            }
            .padding(18).maxW()
        }
        .background(c.bg)
        .scrollDismissesKeyboard(.immediately)
    }
}

private struct Empty: View { @Environment(\.hala) var c; let t: String
    var body: some View { Text(t).foregroundStyle(c.mut).multilineTextAlignment(.center).frame(maxWidth: .infinity).padding(.vertical, 30).padding(.horizontal, 10) }
}
private struct WordRow: View {
    @Environment(\.hala) var c
    let w: Word; let line: Bool
    var body: some View {
        VStack(spacing: 0) {
            Button { Hala.shared.speaker.say(w.ar) } label: {
                HStack(spacing: 12) {
                    Icons.speaker(c.ink, 19).frame(width: 36, height: 36).background(Circle().fill(c.wool))
                    VStack(alignment: .leading, spacing: 1) {
                        HStack(alignment: .lastTextBaseline, spacing: 0) {
                            Text(w.en).font(.readex(16, .semibold))
                            if let l = w.let_ { Text(" · \(l.nm) \(l.ar)").font(.readex(14)).foregroundStyle(c.mut) }
                        }
                        Text(w.tr).font(.readex(14)).foregroundStyle(c.acc)
                        if w.loose { Text("LOOSE THREAD").font(.readex(12, .bold)).kerning(0.6).foregroundStyle(c.acc) }
                        if !w.c.isEmpty { Loc(cs: w.c, rg: w.rg) }
                    }.frame(maxWidth: .infinity, alignment: .leading)
                    Text(w.ar).font(.naskh(22)).multilineTextAlignment(.trailing).frame(maxWidth: 170, alignment: .trailing)
                }
                .foregroundStyle(c.ink).padding(.vertical, 8).padding(.horizontal, 2).contentShape(Rectangle())
                .background(w.loose ? LinearGradient(colors: [c.wool, .clear], startPoint: .leading, endPoint: .trailing) : nil)
            }.buttonStyle(.plain)
            if line { Rectangle().fill(c.line).frame(height: 1) }
        }
    }
}

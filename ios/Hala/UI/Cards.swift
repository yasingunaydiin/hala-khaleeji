import SwiftUI
import Observation
import FirebaseFirestore

/* Achievement-style cards that slide in at the top, under the top bar (src/ui/toast.js):
   learner milestones (src/ui/milestone.js) and "Fixed, thank you!" for a reported problem (src/ui/thanks.js). */
@Observable
final class Cards {
    static let shared = Cards()
    struct Card: Identifiable { let id, icon, title, text: String; let onClose: () -> Void }
    var list: [Card] = []
    /* the milestone shows on the Learn tab only, like the website's homepage and Learn page */
    var onLearn = false
    @ObservationIgnored private let d = UserDefaults.standard
    private var db: Firestore { Firestore.firestore() }

    /* ---- milestones: 100 is built in; later ones from milestones/learners {n, at}, read at most every 6 hours ---- */
    private let WEEK: Double = 7 * 86_400_000
    private let FIRST_AT: Double = Calendar.current.date(from: DateComponents(year: 2026, month: 12, day: 6))!.timeIntervalSince1970 * 1000
    private var now: Double { Date().timeIntervalSince1970 * 1000 }
    @MainActor func milestone() async {
        var n = d.integer(forKey: "m-n"); var at = d.double(forKey: "m-at")
        if now - d.double(forKey: "m-t") > 6 * 3_600_000, let doc = try? await db.collection("milestones").document("learners").getDocument() {
            n = (doc.get("n") as? NSNumber)?.intValue ?? 0
            at = ((doc.get("at") as? Timestamp)?.dateValue().timeIntervalSince1970 ?? 0) * 1000
            d.set(n, forKey: "m-n"); d.set(at, forKey: "m-at"); d.set(now, forKey: "m-t")
        }
        let (xn, xat) = n > 100 && at > 0 ? (n, at) : (100, FIRST_AT)
        if now > xat + WEEK || xn <= d.integer(forKey: "closed") { return }
        let id = "m\(xn)"
        if list.contains(where: { $0.id == id }) { return }
        list.removeAll { $0.id.hasPrefix("m") }
        list.append(Card(id: id, icon: "trophy", title: "Achievement unlocked!", text: "\(xn) learners: welcome to Hala, and enjoy learning Gulf Arabic!") { [d] in
            d.set(max(xn, d.integer(forKey: "closed")), forKey: "closed")
        })
    }

    /* ---- "Fixed, thank you!": fixed/{uid}/notes/{reportId} = {lesson}; closing deletes them ---- */
    private func seen() -> [String] { d.stringArray(forKey: "fixed-seen") ?? [] }
    @MainActor func thanks(_ uid: String) async {
        if list.contains(where: { $0.id == "fixed" }) { return }
        guard let notes = try? await db.collection("fixed").document(uid).collection("notes").getDocuments().documents else { return }
        let n = notes.filter { !seen().contains($0.documentID) }; if n.isEmpty { return }
        let ids = n.map { $0.documentID }
        let one = n.count == 1 ? ((n[0].get("lesson") as? String) ?? "").replacing("\\s*\\([^)]*\\)\\s*$", with: "").trimmingCharacters(in: .whitespaces) : ""
        let text = n.count > 1 ? "The \(n.count) problems you reported are fixed. Thanks for helping make Hala better!"
            : !one.isEmpty ? "The problem you reported in “\(one)” is fixed. Thanks for helping make Hala better!"
            : "The problem you reported is fixed. Thanks for helping make Hala better!"
        list.append(Card(id: "fixed", icon: "wrench", title: "Fixed, thank you!", text: text) { [self] in
            d.set(Array((seen() + ids).suffix(50)), forKey: "fixed-seen")
            for id in ids { db.collection("fixed").document(uid).collection("notes").document(id).delete() }
        })
    }
    /* signed out: take the card away */
    func dropThanks() { list.removeAll { $0.id == "fixed" } }
}

struct CardStack: View {
    var body: some View {
        VStack(spacing: 10) {
            ForEach(Cards.shared.list.filter { Cards.shared.onLearn || !$0.id.hasPrefix("m") }) { CardView(card: $0) }
        }
        .frame(maxWidth: 380).padding(.horizontal, 16)
    }
}
private struct CardView: View {
    let card: Cards.Card
    @State private var shown = false
    var body: some View {
        HStack(spacing: 12) {
            Icon(box: 24, parts: card.icon == "trophy"
                 ? [.init(d: "M7 4h10v4a5 5 0 0 1-10 0z", fill: .white), .init(d: "M7 6H4.5a2.5 2.5 0 0 0 2.6 3.3M17 6h2.5a2.5 2.5 0 0 1-2.6 3.3", stroke: .white, width: 1.8),
                    .init(d: "M12 13v4M8.5 20h7", stroke: .white, width: 2)]
                 : [.init(d: "M14.7 6.3a4 4 0 0 0-5.2 5.2l-5.3 5.3a1.6 1.6 0 0 0 2.3 2.3l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.4 2.4-2.2-.6-.6-2.2z", fill: .white),
                    .init(d: "M15.5 15.5l2 2 3.5-4", stroke: Color(hex: 0xE9A21B), width: 2)], size: 30)
                .frame(width: 44, height: 44).background(RoundedRectangle(cornerRadius: 9).fill(Color(hex: 0xB3261E)))
            VStack(alignment: .leading, spacing: 2) {
                Text(card.title).font(.readex(15, .bold)).foregroundStyle(Color(hex: 0xE9A21B))
                Text(card.text).font(.readex(14)).foregroundStyle(Color(hex: 0xF3EAE0).opacity(0.9))
            }.frame(maxWidth: .infinity, alignment: .leading)
            Button { withAnimation(.easeIn(duration: 0.25)) { shown = false }; card.onClose()
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.26) { Cards.shared.list.removeAll { $0.id == card.id } }
            } label: { Text("×").font(.readex(22)).foregroundStyle(Color(hex: 0xF3EAE0).opacity(0.7)).frame(width: 32, height: 32) }
                .frame(maxHeight: .infinity, alignment: .top)
        }
        .fixedSize(horizontal: false, vertical: true)
        .padding(.leading, 12).padding(.vertical, 12).padding(.trailing, 6)
        .background(RoundedRectangle(cornerRadius: 12).fill(Color(hex: 0x1D1512)))
        .overlay(RoundedRectangle(cornerRadius: 12).strokeBorder(Color(hex: 0xE9A21B), lineWidth: 2))
        .offset(x: shown ? 0 : 440).opacity(shown ? 1 : 0)
        .task { try? await Task.sleep(nanoseconds: 600_000_000); withAnimation(.easeOut(duration: 0.5)) { shown = true } }
    }
}

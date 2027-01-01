import SwiftUI

/* Hala's colours, from the website's src/styles/base.css (light and dark) */
struct HalaColors {
    let bg, ink, mut, wool, card, line, warp, acc, ok, okBg, bad, badBg: Color
    let dark: Bool
    let red = Color(hex: 0xB3261E), redD = Color(hex: 0x8A1A14), blk = Color(hex: 0x1D1512)
    let gold = Color(hex: 0xE9A21B), teal = Color(hex: 0x0F6F78), cream = Color(hex: 0xF6EFE3)

    static let light = HalaColors(bg: .white, ink: Color(hex: 0x22150F), mut: Color(hex: 0x6F5E54), wool: Color(hex: 0xF6EFE3), card: .white,
        line: Color(hex: 0xE6D9C6), warp: Color(hex: 0xD6C4AA), acc: Color(hex: 0xB3261E), ok: Color(hex: 0x0B5F67), okBg: Color(hex: 0xE3F2F0),
        bad: Color(hex: 0xA3231B), badBg: Color(hex: 0xFBE5E0), dark: false)
    static let darkSet = HalaColors(bg: Color(hex: 0x130E0C), ink: Color(hex: 0xF3EAE0), mut: Color(hex: 0xB3A297), wool: Color(hex: 0x1D1512),
        card: Color(hex: 0x19120F), line: Color(hex: 0x3A2C25), warp: Color(hex: 0x4A3A30), acc: Color(hex: 0xFF9A8C), ok: Color(hex: 0x62D0D8),
        okBg: Color(hex: 0x0F2729), bad: Color(hex: 0xFF8F83), badBg: Color(hex: 0x321511), dark: true)
}

private struct HalaKey: EnvironmentKey { static let defaultValue = HalaColors.light }
extension EnvironmentValues { var hala: HalaColors { get { self[HalaKey.self] } set { self[HalaKey.self] = newValue } } }

/* light or dark, following the phone unless the learner picked one in Settings */
struct HalaTheme: ViewModifier {
    @Environment(\.colorScheme) private var sys
    func body(content: Self.Content) -> some View {
        let t = Prefs.shared.theme
        let dark = t == "dark" || (t == "auto" && sys == .dark)
        content
            .environment(\.hala, dark ? .darkSet : .light)
            .font(.readex(16))
            .foregroundStyle(dark ? HalaColors.darkSet.ink : HalaColors.light.ink)
            .tint(HalaColors.light.red)
    }
}

extension Color {
    init(hex: UInt32, alpha: Double = 1) {
        self.init(.sRGB, red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255, blue: Double(hex & 0xFF) / 255, opacity: alpha)
    }
    /* "#b3261e" or "#fff" from the course files */
    init(css s: String) {
        var h = s.trimmingCharacters(in: .whitespaces); if h.hasPrefix("#") { h.removeFirst() }
        if h.count == 3 { h = h.map { "\($0)\($0)" }.joined() }
        self.init(hex: UInt32(h.prefix(6), radix: 16) ?? 0xB3261E)
    }
}

/* Readex Pro for English, Noto Naskh Arabic for Arabic, as on the website */
extension Font {
    static func readex(_ size: CGFloat, _ w: Font.Weight = .regular) -> Font { .custom("Readex Pro", size: size).weight(w) }
    static func naskh(_ size: CGFloat) -> Font { .custom("NotoNaskhArabic-Bold", size: size) }
}

extension View {
    /* Arabic text: Naskh, right to left */
    func ar(_ size: CGFloat) -> some View { font(.naskh(size)).environment(\.layoutDirection, .rightToLeft) }
    func card(_ c: HalaColors, radius: CGFloat = 16, fill: Color? = nil) -> some View {
        background(RoundedRectangle(cornerRadius: radius).fill(fill ?? c.card))
            .overlay(RoundedRectangle(cornerRadius: radius).strokeBorder(c.line, lineWidth: 1.5))
    }
    func maxW(_ w: CGFloat = 640) -> some View { frame(maxWidth: w).frame(maxWidth: .infinity) }
    @ViewBuilder func `if`<V: View>(_ c: Bool, _ f: (Self) -> V) -> some View { if c { f(self) } else { self } }
}

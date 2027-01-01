import SwiftUI
import GoogleSignIn

@main
struct HalaApp: App {
    @Environment(\.scenePhase) private var phase
    init() {
        Hala.shared.start()
        Festive.shared.start()
        #if DEBUG
        Admin.preview = UserDefaults.standard.bool(forKey: "admin")
        #endif
    }
    var body: some Scene {
        WindowGroup {
            Root()
                .modifier(HalaTheme())
                .preferredColorScheme(Prefs.shared.theme == "light" ? .light : Prefs.shared.theme == "dark" ? .dark : nil)
                .onOpenURL { GIDSignIn.sharedInstance.handle($0) }
        }
        .onChange(of: phase) { _, p in if p == .active { Hala.shared.refresh() } }
    }
}

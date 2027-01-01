import SwiftUI
import AuthenticationServices
import CryptoKit
import FirebaseAuth
import FirebaseCore
import GoogleSignIn

/* Sign in and create account (src/account/authView.js): email and password, Google, or Apple
   (Apple asks apps that offer Google sign-in to offer theirs too) */
func errText(_ e: Error) -> String {
    let n = e as NSError
    if n.domain == AuthErrorDomain, let code = AuthErrorCode(rawValue: n.code) {
        switch code {
        case .invalidCredential, .wrongPassword, .userNotFound: return "That email and password don’t match. Try again or reset your password."
        case .emailAlreadyInUse: return "That email already has an account. Sign in instead."
        case .invalidEmail: return "Enter a valid email address."
        case .weakPassword: return "Choose a longer password."
        case .tooManyRequests: return "Too many tries. Wait a minute, then try again."
        case .networkError: return "Could not reach the sign-in server. Check your connection."
        default: break
        }
    }
    return "Something went wrong. Try again."
}

struct AuthScreen: View {
    @Environment(\.hala) var c
    let mode0: String; let back: () -> Void
    init(mode: String, back: @escaping () -> Void) { mode0 = mode; self.back = back }
    @State private var mode: String?   /* in, up, forgot */
    @State private var name = ""
    @State private var email = ""
    @State private var pw = ""
    @State private var msg = ""
    @State private var bad = false
    @State private var busy = false
    var body: some View {
        let m = mode ?? mode0
        let auth = Hala.shared.auth
        ScrollView {
            VStack(spacing: 8) {
                HStack { Button(action: back) { Text("‹ Back").font(.readex(16, .semibold)).foregroundStyle(c.acc) }; Spacer() }
                Text("هلا").font(.naskh(56)).foregroundStyle(c.red)
                VStack(alignment: .leading, spacing: 12) {
                    if m != "forgot" {
                        HStack(spacing: 0) {
                            ForEach([("up", "Create account"), ("in", "Sign in")], id: \.0) { k, t in
                                Button { mode = k; say("") } label: {
                                    Text(t).font(.readex(16, m == k ? .bold : .regular)).foregroundStyle(m == k ? c.ink : c.mut)
                                        .frame(maxWidth: .infinity).padding(12).background(RoundedRectangle(cornerRadius: 12).fill(m == k ? c.card : c.wool))
                                }.buttonStyle(.plain)
                            }
                        }.background(RoundedRectangle(cornerRadius: 12).fill(c.wool))
                    }
                    Text(m == "up" ? "Create your account" : m == "forgot" ? "Reset your password" : "Welcome back").font(.readex(24, .bold))
                    Text(m == "up" ? "Save your rug, XP and streak, and pick up on any device." : m == "forgot" ? "We will email you a link to set a new password."
                         : "Sign in to keep your rug, XP and streak on every device.").foregroundStyle(c.mut)
                    if m == "up" { Field(label: "Your name", text: $name).textContentType(.name) }
                    Field(label: "Email", text: $email).textContentType(.emailAddress).keyboardType(.emailAddress)
                    if m != "forgot" { Field(label: "Password", text: $pw, secure: true).textContentType(m == "up" ? .newPassword : .password) }
                    if !msg.isEmpty { Text(msg).font(.readex(14)).foregroundStyle(bad ? c.bad : c.ok) }
                    HalaButton(m == "up" ? "Create account" : m == "forgot" ? "Send reset link" : "Sign in", enabled: !busy && auth != nil) { submit(m) }
                    if m == "in" { Button { mode = "forgot"; say("") } label: { Text("Forgot your password?").font(.readex(16, .semibold)).foregroundStyle(c.acc) } }
                    if m == "forgot" { Button { mode = "in"; say("") } label: { Text("Back to sign in").font(.readex(16, .semibold)).foregroundStyle(c.acc) } }
                    if m != "forgot" {
                        Text("or").foregroundStyle(c.mut).frame(maxWidth: .infinity)
                        SignInWithAppleButton(.continue) { SignIn.apple.prepare($0) } onCompletion: { r in
                            Task { @MainActor in
                                busy = true
                                do { if let cred = try SignIn.apple.credential(r) { try await Auth.auth().signIn(with: cred); say("") } else { say("") } }
                                catch { say("Apple sign-in didn’t work. Try again, or use your email.", true) }
                                busy = false
                            }
                        }
                        .signInWithAppleButtonStyle(c.dark ? .white : .black).frame(height: 50).clipShape(RoundedRectangle(cornerRadius: 14)).disabled(busy || auth == nil)
                        HalaButton("Continue with Google", enabled: !busy && auth != nil, ghost: true) {
                            busy = true; say("Opening Google…")
                            Task { @MainActor in
                                do { if let cred = try await SignIn.google() { try await Auth.auth().signIn(with: cred) }; say("") }
                                catch { say((error as NSError).domain == AuthErrorDomain ? errText(error) : "Google sign-in didn’t work. Try again, or use your email.", true) }
                                busy = false
                            }
                        }
                    }
                    if auth == nil { Text("Accounts aren’t set up in this build yet (GoogleService-Info.plist is missing).").font(.readex(13)).foregroundStyle(c.mut) }
                }
                .padding(20).card(c).frame(maxWidth: 460)
            }
            .padding(20).frame(maxWidth: .infinity)
        }
        .background(c.wool.ignoresSafeArea())
        .scrollDismissesKeyboard(.interactively)
    }
    private func say(_ t: String, _ err: Bool = false) { msg = t; bad = err }
    private func submit(_ m: String) {
        let em = email.trimmingCharacters(in: .whitespaces)
        guard em.matches("^\\S+@\\S+\\.\\S+$") else { say("Enter a valid email address.", true); return }
        if m != "forgot" && pw.count < 8 { say("Passwords need at least 8 characters.", true); return }
        busy = true; say(m == "up" ? "Creating your account…" : m == "forgot" ? "Sending…" : "Signing in…")
        Task { @MainActor in
            do {
                switch m {
                case "in": try await Auth.auth().signIn(withEmail: em, password: pw)
                case "up":
                    let r = try await Auth.auth().createUser(withEmail: em, password: pw)
                    if !name.isBlank { let ch = r.user.createProfileChangeRequest(); ch.displayName = name.trimmingCharacters(in: .whitespaces); try? await ch.commitChanges() }
                    try? await r.user.sendEmailVerification()
                default:
                    try? await Auth.auth().sendPasswordReset(withEmail: em)
                    say("If that email has an account, a reset link is on its way. After you set a new password, sign in here.")
                }
            } catch { say(errText(error), true) }
            busy = false
        }
    }
}

struct Field: View {
    @Environment(\.hala) var c
    let label: String; @Binding var text: String; var secure = false
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label).font(.readex(13, .semibold)).foregroundStyle(c.mut)
            Group { if secure { SecureField("", text: $text) } else { TextField("", text: $text) } }
                .font(.readex(16)).textInputAutocapitalization(label == "Your name" ? .words : .never).autocorrectionDisabled()
                .padding(.horizontal, 12).padding(.vertical, 12)
                .background(RoundedRectangle(cornerRadius: 10).fill(c.card)).overlay(RoundedRectangle(cornerRadius: 10).strokeBorder(c.line, lineWidth: 1.5))
        }
    }
}

/* Google's and Apple's own sign-in sheets give credentials for Firebase, to sign in or to confirm it's you */
enum SignIn {
    /* nil if the learner closed the sheet */
    @MainActor static func google() async throws -> AuthCredential? {
        guard let clientID = FirebaseApp.app()?.options.clientID,
              let root = UIApplication.shared.connectedScenes.compactMap({ ($0 as? UIWindowScene)?.keyWindow }).first?.rootViewController else { return nil }
        var top = root; while let p = top.presentedViewController { top = p }
        GIDSignIn.sharedInstance.configuration = GIDConfiguration(clientID: clientID)
        do {
            let r = try await GIDSignIn.sharedInstance.signIn(withPresenting: top)
            guard let id = r.user.idToken?.tokenString else { return nil }
            return GoogleAuthProvider.credential(withIDToken: id, accessToken: r.user.accessToken.tokenString)
        } catch let e as NSError where e.domain == kGIDSignInErrorDomain && e.code == GIDSignInError.canceled.rawValue { return nil }
    }

    static let apple = Apple()
    final class Apple {
        private var nonce = ""
        func prepare(_ req: ASAuthorizationAppleIDRequest) {
            nonce = Apple.random()
            req.requestedScopes = [.fullName, .email]
            req.nonce = SHA256.hash(data: Data(nonce.utf8)).map { String(format: "%02x", $0) }.joined()
        }
        /* nil if the learner closed the sheet */
        func credential(_ r: Result<ASAuthorization, Error>) throws -> AuthCredential? {
            switch r {
            case .failure(let e): if (e as? ASAuthorizationError)?.code == .canceled { return nil }; throw e
            case .success(let a):
                guard let id = a.credential as? ASAuthorizationAppleIDCredential, let tok = id.identityToken, let s = String(data: tok, encoding: .utf8) else { return nil }
                return OAuthProvider.appleCredential(withIDToken: s, rawNonce: nonce, fullName: id.fullName)
            }
        }
        private static func random() -> String {
            let cs = Array("0123456789ABCDEFGHIJKLMNOPQRSTUVXYZabcdefghijklmnopqrstuvwxyz-._")
            return String((0..<32).map { _ in cs[Int.random(in: 0..<cs.count)] })
        }
    }
}

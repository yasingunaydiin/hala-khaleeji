import Foundation
import AVFoundation
import Observation

/* This device's look and sound (src/core/prefs.js): light or dark, the sound effects, and all sound off.
   Kept on the device only, not with the learner's progress, so a phone and a laptop can differ. */
@Observable
final class Prefs {
    static let shared = Prefs()
    private let d = UserDefaults.standard
    /* "auto" follows the phone; "light" and "dark" override it */
    private(set) var theme: String
    /* the oud and loom sounds; the Arabic recordings play either way */
    private(set) var sfx: Bool
    /* all sound off: the recordings and the effects */
    private(set) var muted: Bool
    private init() {
        theme = d.string(forKey: "theme") ?? "auto"
        sfx = d.object(forKey: "sfx") as? Bool ?? true
        muted = d.bool(forKey: "mute")
    }
    func changeTheme(_ t: String) { theme = t == "light" || t == "dark" ? t : "auto"; d.set(theme, forKey: "theme") }
    func changeSfx(_ on: Bool) { sfx = on; d.set(on, forKey: "sfx") }
    func changeMuted(_ on: Bool) { muted = on; d.set(on, forKey: "mute") }
}

/* Plays the recorded clips packed into the app (the website's public/audio), as src/core/audio.js does:
   audio/<voice>/<id>.m4a, where id is a hash of the Arabic text. Text typical of some countries plays in one of
   their voices. A missing clip tries the default voice. */
final class Speaker: NSObject, AVAudioPlayerDelegate {
    static let DEFAULT_VOICE = "kw-m"
    /* FNV-1a over the text's UTF-16 units, the same numbers as audioId in audio.js */
    static func audioId(_ t: String) -> String {
        var h: UInt32 = 0x811c9dc5
        for ch in t.utf16 { h ^= UInt32(ch); h = h &* 0x01000193 }
        let s = String(h, radix: 16); return String(repeating: "0", count: max(0, 8 - s.count)) + s
    }
    var mine = DEFAULT_VOICE
    var textCountries: [String: [String]] = [:]
    /* all sound off, kept on this device (Prefs); turning it on stops what is playing */
    var muted: Bool {
        get { Prefs.shared.muted }
        set { Prefs.shared.changeMuted(newValue); if newValue { stop() } }
    }
    private var player: AVAudioPlayer?
    private var n = 0   /* a newer say() stops an older one */
    private var done: (() -> Void)?
    private let base = Bundle.main.resourceURL!.appendingPathComponent("audio")

    override init() {
        super.init()
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio, options: [.duckOthers])
    }

    private func voiceFor(_ t: String, _ c: String?) -> String {
        guard let cs = textCountries[t], !cs.isEmpty else { return mine }
        let p = mine.components(separatedBy: "-"); let uc = p[0], sx = p.count > 1 ? p[1] : "m"
        return (c.flatMap { cs.contains($0) ? $0 : nil } ?? (cs.contains(uc) ? uc : cs[0])) + "-" + sx
    }

    func stop() { n += 1; player?.stop(); player = nil; done = nil }

    /* say(text): c picks a country for text typical of several; v plays one voice exactly */
    func say(_ t: String, c: String? = nil, v: String? = nil, done: @escaping () -> Void = {}) { stop(); clip(t, c, v, n, done) }

    /* one clip, as part of playback number my (a newer say() or stop() ends it) */
    private func clip(_ t: String, _ c: String?, _ v: String?, _ my: Int, _ done: @escaping () -> Void) {
        if t.isEmpty || muted { done(); return }
        let id = Speaker.audioId(t)
        let voices = [v ?? voiceFor(t, c), Speaker.DEFAULT_VOICE].uniqued()
        guard let url = voices.map({ base.appendingPathComponent("\($0)/\(id).m4a") }).first(where: { FileManager.default.fileExists(atPath: $0.path) }),
              let p = try? AVAudioPlayer(contentsOf: url) else { done(); return }
        try? AVAudioSession.sharedInstance().setActive(true)
        p.delegate = self; player = p; self.done = { if my == self.n { done() } }
        p.play()
    }
    func audioPlayerDidFinishPlaying(_ p: AVAudioPlayer, successfully: Bool) {
        guard p === player else { return }
        let d = done; done = nil; d?()
    }

    /* a conversation: each line in its own voice, one after another with a short pause; at(i) says which line plays (-1 at the end) */
    func sayList(_ lines: [(String, String)], at: @escaping (Int) -> Void = { _ in }) {
        stop(); let my = n
        func play(_ i: Int) {
            guard my == n else { return }
            if i >= lines.count { at(-1); return }
            at(i)
            clip(lines[i].0, nil, lines[i].1, my) { DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) { play(i + 1) } }
        }
        play(0)
    }
}

/* Small sound effects, made in code like the website's (src/core/sfx.js): no files.
   right(): two plucked oud-like strings stepping up. wrong(): two low strings stepping down, a nudge rather than a buzzer.
   livesOut(): a soft plucked thread for each life as it goes out. weave(): the loom as a new band is woven in:
   the shuttle swishes across and the beater packs the weft down with soft wooden knocks.
   Each sound is rendered into a buffer off the main thread, then played once. */
enum Sfx {
    private static let SR = 44100.0
    private static let engine = AVAudioEngine()
    private static let format = AVAudioFormat(standardFormatWithSampleRate: SR, channels: 1)!
    private static var nodes: [AVAudioPlayerNode] = []
    private static func on() -> Bool { Prefs.shared.sfx && !Prefs.shared.muted }

    static func right() { if on() { play(1.3) { twoStrings(&$0, 392, 523.3, 0.11, 0.6, 0.996) } } }
    static func wrong() { if on() { play(1.3) { twoStrings(&$0, 196, 164.8, 0.15, 0.7, 0.99) } } }
    static func livesOut() { if on() { play(2.4) { b in
        for (i, hz) in [523.3, 440, 392, 329.6, 261.6].enumerated() { pluck(&b, 0.35 + Double(i) * 0.25 + 0.15, hz, (0.5 - Double(i) * 0.04) * 0.45) }
        knock(&b, 1.35 + 0.45, 0.35 * 0.45)
    } } }
    static func weave(delay: Double = 0.35, dur: Double = 1.1) { if on() { play(delay + dur + 0.3) { b in
        swish(&b, delay, dur, 0.5)
        for (i, k) in [0.28, 0.55, 0.82, 1.06].enumerated() { knock(&b, delay + dur * k * 0.95, (i == 3 ? 0.9 : 0.6) * 0.5) }
    } } }

    private static func play(_ sec: Double, _ draw: @escaping (inout [Float]) -> Void) {
        DispatchQueue.global(qos: .userInitiated).async {
            var buf = [Float](repeating: 0, count: Int(sec * SR)); draw(&buf)
            for i in buf.indices { buf[i] = min(1, max(-1, buf[i])) }
            DispatchQueue.main.async {
                guard let pcm = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(buf.count)) else { return }
                pcm.frameLength = pcm.frameCapacity
                buf.withUnsafeBufferPointer { pcm.floatChannelData![0].update(from: $0.baseAddress!, count: buf.count) }
                let node = AVAudioPlayerNode()
                engine.attach(node); engine.connect(node, to: engine.mainMixerNode, format: format)
                if !engine.isRunning { try? engine.start() }
                nodes.append(node)
                node.scheduleBuffer(pcm) { DispatchQueue.main.async { engine.detach(node); nodes.removeAll { $0 === node } } }
                node.play()
            }
        }
    }

    /* a value that moves exponentially from a to b between t0 and t1, like Web Audio's exponentialRampToValueAtTime */
    private static func ramp(_ t: Double, _ t0: Double, _ a: Double, _ t1: Double, _ b: Double) -> Double {
        t <= t0 ? a : t >= t1 ? b : a * pow(b / a, (t - t0) / (t1 - t0))
    }
    /* a plucked string (Karplus-Strong): noise round a delay line one wavelength long, softened on every pass */
    private static func string(_ b: inout [Float], _ at: Double, _ hz: Double, _ v: Double, _ damp: Double, _ bright: Double, _ out: Double) {
        let n = Int((SR / hz).rounded()), len = Int((SR * 1.2).rounded()), start = Int(at * SR)
        var line = (0..<n).map { _ in Double.random(in: -1...1) }; var prev = 0.0
        for i in 0..<len {
            let k = i % n, x = line[k]; line[k] = damp * (bright * x + (1 - bright) * prev); prev = x
            let j = start + i; if j >= b.count { break }
            b[j] += Float(x * ramp(Double(i) / SR, 0, v, 1.1, 0.0001) * out)
        }
    }
    private static func twoStrings(_ b: inout [Float], _ h1: Double, _ h2: Double, _ gap: Double, _ v: Double, _ damp: Double) {
        string(&b, 0.01, h1, v, damp, 0.5, 0.45); string(&b, 0.01 + gap, h2, v, damp, 0.5, 0.45)
    }
    /* a two-pole filter whose cutoff can move: RBJ lowpass or bandpass */
    private struct Biquad {
        let band: Bool, q: Double
        var x1 = 0.0, x2 = 0.0, y1 = 0.0, y2 = 0.0
        mutating func step(_ x: Double, _ f: Double) -> Double {
            let w = 2 * Double.pi * f / SR, al = sin(w) / (2 * q), cw = cos(w)
            let (b0, b1, b2) = band ? (al, 0.0, -al) : ((1 - cw) / 2, 1 - cw, (1 - cw) / 2)
            let a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al
            let y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
            x2 = x1; x1 = x; y2 = y1; y1 = y; return y
        }
    }
    /* one soft pluck, like a loose thread: a quick triangle note with a fast fade, and a hint of the octave */
    private static func pluck(_ b: inout [Float], _ at: Double, _ hz: Double, _ v: Double) {
        for (m, tri, vol) in [(1.0, true, v), (2.0, false, v * 0.25)] {
            var f = Biquad(band: false, q: 1); var ph = 0.0; let start = Int(at * SR)
            for i in 0..<Int(0.45 * SR) {
                let t = Double(i) / SR, fr = ramp(t, 0, hz * m, 0.35, hz * m * 0.985)
                ph += fr / SR; let p = ph - floor(ph)
                let osc = tri ? 4 * abs(p - 0.5) - 1 : sin(2 * Double.pi * p)
                let g = t < 0.008 ? ramp(t, 0, 0.0001, 0.008, vol) : ramp(t, 0.008, vol, 0.42, 0.0001)
                let y = f.step(osc, ramp(t, 0, 3000, 0.3, 600)) * g
                let j = start + i; if j < b.count { b[j] += Float(y) }
            }
        }
    }
    /* the beater: a short low knock, like wood on packed wool */
    private static func knock(_ b: inout [Float], _ at: Double, _ v: Double) {
        let start = Int(at * SR); var ph = 0.0; var f = Biquad(band: false, q: 1)
        for i in 0..<Int(0.18 * SR) {
            let t = Double(i) / SR; ph += ramp(t, 0, 190, 0.09, 70) / SR
            let g = t < 0.006 ? ramp(t, 0, 0.0001, 0.006, v) : ramp(t, 0.006, v, 0.16, 0.0001)
            var y = sin(2 * Double.pi * ph) * g
            if t < 0.05 { y += f.step(Double.random(in: -1...1), 1800) * ramp(t, 0, v * 0.5, 0.04, 0.0001) }
            let j = start + i; if j < b.count { b[j] += Float(y) }
        }
    }
    /* the shuttle: soft noise through a sweeping band filter */
    private static func swish(_ b: inout [Float], _ at: Double, _ dur: Double, _ out: Double) {
        let start = Int(at * SR); var f = Biquad(band: true, q: 1.4)
        for i in 0..<Int(dur * SR) {
            let t = Double(i) / SR
            let fr = t < dur * 0.55 ? ramp(t, 0, 700, dur * 0.55, 2600) : ramp(t, dur * 0.55, 2600, dur, 1200)
            let g = t < dur * 0.25 ? ramp(t, 0, 0.0001, dur * 0.25, 0.35) : t < dur * 0.7 ? 0.35 : ramp(t, dur * 0.7, 0.35, dur, 0.0001)
            let j = start + i; if j < b.count { b[j] += Float(f.step(Double.random(in: -1...1), fr) * g * out) }
        }
    }
}

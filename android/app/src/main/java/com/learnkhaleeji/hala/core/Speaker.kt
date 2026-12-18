package com.learnkhaleeji.hala.core

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.os.Handler
import android.os.Looper

/* Plays the recorded clips packed into the app (the website's public/audio), as src/core/audio.js does:
   audio/<voice>/<id>.m4a, where id is a hash of the Arabic text. Text typical of some countries plays in one of
   their voices. A missing clip tries the default voice. */
class Speaker(private val ctx: Context) {
    companion object {
        const val DEFAULT_VOICE = "kw-m"
        /* FNV-1a over the text's UTF-16 units, the same numbers as audioId in audio.js */
        fun audioId(t: String): String {
            var h = 0x811c9dc5.toInt()
            for (ch in t) { h = h xor ch.code; h *= 0x01000193 }
            return Integer.toUnsignedString(h, 16).padStart(8, '0')
        }
    }
    var mine = DEFAULT_VOICE
    var textCountries: Map<String, List<String>> = emptyMap()
    /* all sound off, kept on this device (Prefs); turning it on stops what is playing */
    var muted: Boolean
        get() = Prefs.muted
        set(v) { Prefs.changeMuted(v); if (v) stop() }
    private var player: MediaPlayer? = null
    private var n = 0   /* a newer say() stops an older one */
    private val main = Handler(Looper.getMainLooper())
    private val have = HashMap<String, Boolean>()

    private fun voiceFor(t: String, c: String?): String {
        val cs = textCountries[t] ?: return mine
        val (uc, sx) = mine.split("-").let { it[0] to it.getOrElse(1) { "m" } }
        return (if (c != null && c in cs) c else if (uc in cs) uc else cs[0]) + "-" + sx
    }
    private fun exists(path: String) = have.getOrPut(path) { try { ctx.assets.openFd(path).close(); true } catch (_: Exception) { false } }

    fun stop() { n++; player?.let { try { it.stop() } catch (_: Exception) {}; it.release() }; player = null }

    /* say(text): c picks a country for text typical of several; v plays one voice exactly */
    fun say(t: String, c: String? = null, v: String? = null, done: () -> kotlin.Unit = {}) { stop(); clip(t, c, v, n, done) }

    /* one clip, as part of playback number my (a newer say() or stop() ends it) */
    private fun clip(t: String, c: String?, v: String?, my: Int, done: () -> kotlin.Unit) {
        if (t.isEmpty() || muted) { done(); return }
        val id = audioId(t)
        val path = listOf(v ?: voiceFor(t, c), DEFAULT_VOICE).distinct().map { "audio/$it/$id.m4a" }.firstOrNull { exists(it) }
        if (path == null) { done(); return }
        try {
            player?.release()
            val mp = MediaPlayer(); player = mp
            mp.setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
            ctx.assets.openFd(path).use { fd -> mp.setDataSource(fd.fileDescriptor, fd.startOffset, fd.length) }
            mp.setOnPreparedListener { if (my == n) it.start() }
            mp.setOnCompletionListener { if (my == n) done() }
            mp.setOnErrorListener { _, _, _ -> if (my == n) done(); true }
            mp.prepareAsync()
        } catch (_: Exception) { done() }
    }

    /* a conversation: each line in its own voice, one after another with a short pause; at(i) says which line plays (-1 at the end) */
    fun sayList(lines: List<Pair<String, String>>, at: (Int) -> kotlin.Unit = {}) {
        stop(); val my = n
        fun play(i: Int) {
            if (my != n) return
            if (i >= lines.size) { at(-1); return }
            at(i)
            clip(lines[i].first, null, lines[i].second, my) { main.postDelayed({ play(i + 1) }, 350) }
        }
        play(0)
    }
}

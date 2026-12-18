package com.learnkhaleeji.hala.core

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.random.Random

/* Small sound effects, made in code like the website's (src/core/sfx.js): no files.
   right(): two plucked oud-like strings stepping up. wrong(): two low strings stepping down, a nudge rather than a buzzer.
   livesOut(): a soft plucked thread for each life as it goes out. weave(): the loom as a new band is woven in:
   the shuttle swishes across and the beater packs the weft down with soft wooden knocks.
   Each sound is rendered into a buffer off the main thread, then played once. */
object Sfx {
    private const val SR = 44100
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private fun on() = Prefs.sfx && !Prefs.muted

    fun right() { if (on()) play(1.3) { twoStrings(it, 392.0, 523.3, .11, .6, .996) } }
    fun wrong() { if (on()) play(1.3) { twoStrings(it, 196.0, 164.8, .15, .7, .99) } }
    fun livesOut() { if (on()) play(2.4) { b ->
        listOf(523.3, 440.0, 392.0, 329.6, 261.6).forEachIndexed { i, hz -> pluck(b, .35 + i * .25 + .15, hz, (.5 - i * .04) * .45) }
        knock(b, 1.35 + .45, .35 * .45)
    } }
    fun weave(delay: Double = .35, dur: Double = 1.1) { if (on()) play(delay + dur + .3) { b ->
        swish(b, delay, dur, .5)
        listOf(.28, .55, .82, 1.06).forEachIndexed { i, k -> knock(b, delay + dur * k * .95, (if (i == 3) .9 else .6) * .5) }
    } }

    private fun play(sec: Double, draw: (FloatArray) -> Unit) = scope.launch {
        val buf = FloatArray((sec * SR).toInt()); draw(buf)
        for (i in buf.indices) buf[i] = buf[i].coerceIn(-1f, 1f)
        try {
            val t = AudioTrack.Builder()
                .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                .setAudioFormat(AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_FLOAT).setSampleRate(SR).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
                .setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(buf.size * 4).build()
            t.write(buf, 0, buf.size, AudioTrack.WRITE_BLOCKING); t.play()
            kotlinx.coroutines.delay((sec * 1000).toLong() + 200); t.release()
        } catch (_: Exception) {}
    }

    /* a value that moves exponentially from a to b between t0 and t1, like Web Audio's exponentialRampToValueAtTime */
    private fun ramp(t: Double, t0: Double, a: Double, t1: Double, b: Double) =
        if (t <= t0) a else if (t >= t1) b else a * (b / a).pow((t - t0) / (t1 - t0))

    /* a plucked string (Karplus-Strong): noise round a delay line one wavelength long, softened on every pass */
    private fun string(b: FloatArray, at: Double, hz: Double, v: Double, damp: Double, bright: Double, out: Double) {
        val n = (SR / hz).roundToInt(); val len = (SR * 1.2).roundToInt(); val start = (at * SR).toInt()
        val line = DoubleArray(n) { Random.nextDouble() * 2 - 1 }; var prev = 0.0
        for (i in 0 until len) {
            val k = i % n; val x = line[k]; line[k] = damp * (bright * x + (1 - bright) * prev); prev = x
            val j = start + i; if (j >= b.size) break
            b[j] += (x * ramp(i.toDouble() / SR, 0.0, v, 1.1, .0001) * out).toFloat()
        }
    }
    private fun twoStrings(b: FloatArray, h1: Double, h2: Double, gap: Double, v: Double, damp: Double) {
        string(b, .01, h1, v, damp, .5, .45); string(b, .01 + gap, h2, v, damp, .5, .45)
    }

    /* a two-pole filter whose cutoff can move: RBJ lowpass or bandpass */
    private class Biquad(val band: Boolean, val q: Double) {
        var x1 = 0.0; var x2 = 0.0; var y1 = 0.0; var y2 = 0.0
        fun step(x: Double, f: Double): Double {
            val w = 2 * PI * f / SR; val al = sin(w) / (2 * q); val cw = cos(w)
            val b0: Double; val b1: Double; val b2: Double
            if (band) { b0 = al; b1 = 0.0; b2 = -al } else { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2 }
            val a0 = 1 + al; val a1 = -2 * cw; val a2 = 1 - al
            val y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
            x2 = x1; x1 = x; y2 = y1; y1 = y; return y
        }
    }

    /* one soft pluck, like a loose thread: a quick triangle note with a fast fade, and a hint of the octave */
    private fun pluck(b: FloatArray, at: Double, hz: Double, v: Double) {
        for ((m, tri, vol) in listOf(Triple(1, true, v), Triple(2, false, v * .25))) {
            val f = Biquad(false, 1.0); var ph = 0.0; val start = (at * SR).toInt()
            for (i in 0 until (.45 * SR).toInt()) {
                val t = i.toDouble() / SR; val fr = ramp(t, 0.0, hz * m, .35, hz * m * .985)
                ph += fr / SR; val p = ph - kotlin.math.floor(ph)
                val osc = if (tri) 4 * abs(p - .5) - 1 else sin(2 * PI * p)
                val g = if (t < .008) ramp(t, 0.0, .0001, .008, vol) else ramp(t, .008, vol, .42, .0001)
                val y = f.step(osc, ramp(t, 0.0, 3000.0, .3, 600.0)) * g
                val j = start + i; if (j < b.size) b[j] += y.toFloat()
            }
        }
    }
    /* the beater: a short low knock, like wood on packed wool */
    private fun knock(b: FloatArray, at: Double, v: Double) {
        val start = (at * SR).toInt(); var ph = 0.0; val f = Biquad(false, 1.0)
        for (i in 0 until (.18 * SR).toInt()) {
            val t = i.toDouble() / SR; ph += ramp(t, 0.0, 190.0, .09, 70.0) / SR
            val g = if (t < .006) ramp(t, 0.0, .0001, .006, v) else ramp(t, .006, v, .16, .0001)
            var y = sin(2 * PI * ph) * g
            if (t < .05) y += f.step(Random.nextDouble() * 2 - 1, 1800.0) * ramp(t, 0.0, v * .5, .04, .0001)
            val j = start + i; if (j < b.size) b[j] += y.toFloat()
        }
    }
    /* the shuttle: soft noise through a sweeping band filter */
    private fun swish(b: FloatArray, at: Double, dur: Double, out: Double) {
        val start = (at * SR).toInt(); val f = Biquad(true, 1.4)
        for (i in 0 until (dur * SR).toInt()) {
            val t = i.toDouble() / SR
            val fr = if (t < dur * .55) ramp(t, 0.0, 700.0, dur * .55, 2600.0) else ramp(t, dur * .55, 2600.0, dur, 1200.0)
            val g = when { t < dur * .25 -> ramp(t, 0.0, .0001, dur * .25, .35); t < dur * .7 -> .35; else -> ramp(t, dur * .7, .35, dur, .0001) }
            val j = start + i; if (j < b.size) b[j] += (f.step(Random.nextDouble() * 2 - 1, fr) * g * out).toFloat()
        }
    }
}

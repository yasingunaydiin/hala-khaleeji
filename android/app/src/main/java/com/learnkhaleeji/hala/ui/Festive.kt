package com.learnkhaleeji.hala.ui

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameMillis
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.FestDay
import java.time.LocalDate
import java.time.ZoneId
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

/* Special days (src/ui/festive.js): on the Gulf's big celebrations the app dresses up. The sadu stripes are woven in
   the day's colours, a slim banner on the Learn tab teaches the day's greeting, and on joyful days confetti falls
   once a year on this device. × hides the banner for the day. Debug builds preview a day with `--es fest <key>`. */
object Festive {
    private lateinit var prefs: SharedPreferences
    var day by mutableStateOf<FestDay?>(null); private set
    private var preview = false
    private val yearKey get() = "${LocalDate.now().year}-${day?.key}"

    fun init(c: Context) {
        prefs = c.getSharedPreferences("hala-fest", Context.MODE_PRIVATE)
        day = today()
    }
    /* debug builds only: show this day whatever the date ("off" for none) */
    fun preview(key: String?) {
        if (key == null) return
        preview = true; day = if (key == "off") null else Content.shared.days.firstOrNull { it.key == key }
    }

    /* the Islamic month and day of a date, from the Umm al-Qura calendar */
    private fun hijri(d: LocalDate): String {
        val cal = android.icu.util.IslamicCalendar()
        cal.calculationType = android.icu.util.IslamicCalendar.CalculationType.ISLAMIC_UMALQURA
        cal.timeInMillis = d.atTime(12, 0).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
        return "${cal.get(android.icu.util.Calendar.MONTH) + 1}-${cal.get(android.icu.util.Calendar.DAY_OF_MONTH)}"
    }
    private fun isToday(d: FestDay, t: LocalDate): Boolean {
        d.date?.let { (m, dd, len) -> val s = LocalDate.of(t.year, m, dd); return !t.isBefore(s) && t.isBefore(s.plusDays(len.toLong())) }
        d.hijri?.let { h -> val (m, dd, len, early) = h   /* one of the day's days, or up to `early` days before it */
            return runCatching { (-early until len).any { k -> hijri(t.minusDays(k.toLong())) == "$m-$dd" } }.getOrDefault(false) }
        return false
    }
    /* which day it is today, if any: the first that matches */
    private fun today(): FestDay? { val t = LocalDate.now(); return Content.shared.days.firstOrNull { isToday(it, t) } }

    val closed get() = !preview && prefs.getBoolean("$yearKey-closed", false)
    fun close() { prefs.edit().putBoolean("$yearKey-closed", true).apply(); closedNow = true }
    var closedNow by mutableStateOf(false)
    private var rained = false
    /* confetti once a year on this device (every time in a preview) */
    fun takeConfetti(): Boolean {
        val d = day ?: return false
        if (d.cf.isNullOrEmpty() || rained || (!preview && prefs.getBoolean("$yearKey-confetti", false))) return false
        rained = true; prefs.edit().putBoolean("$yearKey-confetti", true).apply(); return true
    }

    /* the sadu stripe's colours: background, diamonds, their centres, dots */
    val stripe: List<Color> get() = day?.let { listOf(hexColor(it.bg), hexColor(it.fg), hexColor(it.bg), hexColor(it.acc)) }
        ?: listOf(Color(0xFF1B1414), Color(0xFFC0352B), Color(0xFFF6EFE3), Color(0xFFF0A81C))
}

/* the sadu stripe (--sadu in base.css): diamonds with hollow centres and dots between, 28×14 a tile; vertical for the banner's edge */
fun DrawScope.saduTile(cs: List<Color>, vertical: Boolean = false) {
    val k = if (vertical) size.width / 14f else size.height / 14f
    if (k <= 0f || size.width <= 0f || size.height <= 0f) return   /* nothing to draw (and the loop below would never end) */
    drawRect(cs[0])
    fun dia(cx: Float, cy: Float, r: Float, col: Color) = drawPath(Path().apply {
        moveTo(cx * k, (cy - r) * k); lineTo((cx + r) * k, cy * k); lineTo(cx * k, (cy + r) * k); lineTo((cx - r) * k, cy * k); close()
    }, col)
    val tile = 28f * k; var p = 0f
    val len = if (vertical) size.height else size.width
    while (p < len + tile) {
        if (vertical) translate(top = p) {
            dia(7f, 7f, 6f, cs[1]); dia(7f, 21f, 6f, cs[1]); dia(7f, 7f, 3f, cs[2]); dia(7f, 21f, 3f, cs[2])
            drawCircle(cs[3], 1.6f * k, Offset(7f * k, 14f * k)); drawCircle(cs[3], 1.6f * k, Offset(7f * k, 0f))
        } else translate(left = p) {
            dia(7f, 7f, 6f, cs[1]); dia(21f, 7f, 6f, cs[1]); dia(7f, 7f, 3f, cs[2]); dia(21f, 7f, 3f, cs[2])
            drawCircle(cs[3], 1.6f * k, Offset(14f * k, 7f * k)); drawCircle(cs[3], 1.6f * k, Offset(0f, 7f * k))
        }
        p += tile
    }
}

/* the banner on the Learn tab */
@Composable fun FestBanner() {
    val d = Festive.day ?: return
    if (Festive.closed || Festive.closedNow) return
    val bg = hexColor(d.bg); val fg = hexColor(d.fg); val acc = hexColor(d.acc)
    Row(Modifier.padding(start = 16.dp, end = 16.dp, top = 16.dp).widthIn(max = 1040.dp).fillMaxWidth().shadow(10.dp, RoundedCornerShape(12.dp))
        .clip(RoundedCornerShape(12.dp)).background(bg).height(IntrinsicSize.Min)) {
        Edge(d, fg, acc, Modifier.width(30.dp).fillMaxHeight())
        Box(Modifier.weight(1f)) {
            Column(Modifier.fillMaxWidth().padding(start = 10.dp, end = 40.dp, top = 10.dp, bottom = 10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Text(d.ar, style = ArStyle, fontSize = 26.sp, color = fg, lineHeight = 39.sp, textAlign = TextAlign.Center)
                Text(d.kick.uppercase(), color = acc, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, letterSpacing = 1.2.sp, textAlign = TextAlign.Center)
                Text(d.en, color = fg, fontSize = 20.sp, fontWeight = FontWeight.Bold, lineHeight = 25.sp, textAlign = TextAlign.Center)
                Text(d.tr, color = acc, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center)
                Text(buildAnnotatedString {
                    append((d.wl.ifEmpty { if (d.date != null) "Today’s word" else "Say it back" }) + ": ")
                    withStyle(SpanStyle(fontFamily = Naskh, fontWeight = FontWeight.Bold, fontSize = 16.sp)) { append(d.word[0].orEmpty()) }
                    append(" (${d.word.getOrNull(1).orEmpty()})"); d.word.getOrNull(2)?.takeIf { it.isNotEmpty() }?.let { append(", $it") }
                }, color = fg.copy(alpha = .92f), fontSize = 13.sp, lineHeight = 18.sp, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 2.dp))
                if (d.also.isNotEmpty()) Text(d.also, color = fg.copy(alpha = .8f), fontSize = 13.sp, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 2.dp))
            }
            Box(Modifier.align(Alignment.TopEnd).padding(top = 6.dp, end = 8.dp).size(36.dp).clip(RoundedCornerShape(8.dp)).clickable { Festive.close() },
                contentAlignment = Alignment.Center) { Text("×", color = fg.copy(alpha = .75f), fontSize = 24.sp) }
        }
    }
}
/* the art along the banner's left edge */
@Composable private fun Edge(d: FestDay, fg: Color, acc: Color, modifier: Modifier) {
    val cs = listOf(hexColor(d.bg), fg, hexColor(d.bg), acc)
    Canvas(modifier) {
        val w = size.width; val h = size.height
        fun band(vararg rows: Pair<Float, Color>) { var y = 0f; rows.forEach { (f, col) -> drawRect(col, Offset(0f, y), Size(w, h * f + 1)); y += h * f } }
        when (d.edge) {
            "serr" -> {   /* the white points of Qatar's and Bahrain's flags, facing in */
                val n = maxOf(1, d.points); val step = h / n
                drawPath(Path().apply {
                    moveTo(0f, 0f); for (i in 0 until n) { lineTo(w * .45f, i * step); lineTo(w, (i + .5f) * step); lineTo(w * .45f, (i + 1) * step) }
                    lineTo(0f, h); close()
                }, fg)
            }
            "kw" -> { band(.34f to Color(0xFF007A3D), .33f to Color.White, .33f to Color(0xFFCE1126))
                drawPath(Path().apply { moveTo(0f, 0f); lineTo(w * .55f, h * .33f); lineTo(w * .55f, h * .67f); lineTo(0f, h); close() }, Color(0xFF1D1512)) }
            "ae" -> { band(.34f to Color(0xFF00732F), .33f to Color.White, .33f to Color(0xFF1D1512)); drawRect(Color(0xFFEF3340), Offset.Zero, Size(w * .42f, h)) }
            "om" -> { band(.34f to Color.White, .33f to Color(0xFFC8102E), .33f to Color(0xFF008000)); drawRect(Color(0xFFC8102E), Offset.Zero, Size(w * .42f, h)) }
            "plain" -> { drawRect(fg, Offset.Zero, Size(w * .62f, h)); drawRect(fg.copy(alpha = .5f), Offset(w * .72f, 0f), Size(w * .06f, h)) }
            "crescent" -> {
                val sz = minOf(w, 34.dp.toPx()); translate(left = (w - sz) / 2, top = (h - sz) / 2) {
                    withSize(sz) {
                        svg(40f, "M25 6a14 14 0 1 0 9 24A12 12 0 1 1 25 6Z", fill = acc)
                        svg(40f, "M31 9l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3Z", fill = fg)
                    }
                }
            }
            else -> {   /* a woven band (.fest-woven): the sadu pattern running down, between two lines */
                val bw = 14.dp.toPx(); val x0 = (w - bw) / 2
                drawRect(fg, Offset(x0 - 4.dp.toPx(), 0f), Size(bw + 8.dp.toPx(), h))
                translate(left = x0) { clipRect(0f, 0f, bw, h) { withSize(bw, h) { saduTile(cs, vertical = true) } } }
            }
        }
    }
}
/* draw as if the canvas were this size (the svg and tile helpers scale to it) */
private inline fun DrawScope.withSize(w: Float, h: Float = w, block: DrawScope.() -> Unit) {
    val old = drawContext.size; drawContext.size = Size(w, h); try { block() } finally { drawContext.size = old }
}

/* confetti in the day's colours: small diamonds falling once, then gone */
@Composable fun FestConfetti() {
    val d = Festive.day ?: return
    var on by remember { mutableStateOf(false) }
    LaunchedEffect(d.key) { on = Festive.takeConfetti() }
    if (!on) return
    val cols = d.cf!!.map { hexColor(it) }
    class P(val x: Float, val col: Color, val delay: Float, val dur: Float, val dx: Float, val r: Float, val s: Float)
    val ps = remember { List(70) { i -> P(Random.nextFloat(), cols[i % cols.size], Random.nextFloat() * .9f, 2.4f + Random.nextFloat() * 1.6f,
        Random.nextFloat() * 160 - 80, Random.nextFloat() * 720 - 360, .6f + Random.nextFloat() * .8f) } }
    var t by remember { mutableLongStateOf(0L) }
    LaunchedEffect(Unit) { val t0 = withFrameMillis { it }; while (true) { val now = withFrameMillis { it }; t = now - t0; if (t > 5200) { on = false; break } } }
    Canvas(Modifier.fillMaxSize()) {
        val sec = t / 1000f; val px = 12.dp.toPx()
        ps.forEach { p ->
            val f = ((sec - p.delay) / p.dur).coerceIn(0f, 1f); if (sec < p.delay) return@forEach
            val x = p.x * size.width + p.dx.dp.toPx() * f; val y = -24.dp.toPx() + (size.height * 1.1f + 24.dp.toPx()) * f
            translate(x, y) { rotate(45f + p.r * f, Offset.Zero) {
                drawRoundRect(p.col.copy(alpha = 1f - .1f * f), Offset(-px * p.s / 2, -px * p.s / 2), Size(px * p.s, px * p.s), androidx.compose.ui.geometry.CornerRadius(2.dp.toPx()))
            } }
        }
    }
}

/* a lesson's confetti (src/ui/confetti.js): rug colours bursting up from both sides, then falling */
@Composable fun Burst(big: Boolean, delayMs: Long = 0, modifier: Modifier = Modifier.fillMaxSize()) {
    var go by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { kotlinx.coroutines.delay(delayMs); go = true }
    if (!go) return
    val col = listOf(Color(0xFFC0352B), Color(0xFFE9A21B), Color(0xFFF6EFE3), Color(0xFF0F6F78), Color(0xFF8A1A14), Color(0xFFF0A81C))
    val n = if (big) 220 else 120; val dur = if (big) 3600 else 2600
    class P(var x: Float, var y: Float, var vx: Float, var vy: Float, var r: Float, val vr: Float, val s: Float, val c: Color, val d: Boolean)
    var parts by remember { mutableStateOf<List<P>?>(null) }
    var t by remember { mutableLongStateOf(0L) }; var done by remember { mutableStateOf(false) }
    Canvas(modifier) {
        val W = size.width; val H = size.height; val u = density   /* the website counts in CSS pixels */
        if (parts == null) parts = List(n) { i -> val side = i % 2
            val sp = 8 + Random.nextFloat() * (if (big) 11 else 8); val ang = (-Math.PI / 2 + (if (side == 1) -1 else 1) * (0.25 + Random.nextFloat() * 0.55)).toFloat()
            P(if (side == 1) W / u else 0f, H / u * .72f, kotlin.math.abs(cos(ang) * sp) * (if (side == 1) -1 else 1), sin(ang) * sp,
                Random.nextFloat() * 6.28f, (Random.nextFloat() - .5f) * .3f, 5 + Random.nextFloat() * 6, col[Random.nextInt(col.size)], Random.nextFloat() < .35f) }
        if (done) return@Canvas
        val a = (1 - maxOf(0f, t - dur + 800f) / 800f).coerceIn(0f, 1f)
        parts?.forEach { p ->
            translate(p.x * u, p.y * u) { rotate(Math.toDegrees(p.r.toDouble()).toFloat(), Offset.Zero) {
                val s = p.s * u
                if (p.d) drawPath(Path().apply { moveTo(0f, -s * .7f); lineTo(s * .7f, 0f); lineTo(0f, s * .7f); lineTo(-s * .7f, 0f); close() }, p.c.copy(alpha = a))
                else drawRect(p.c.copy(alpha = a), Offset(-s / 2, -s / 4), Size(s, s / 2))
            } }
        }
    }
    LaunchedEffect(Unit) {
        val t0 = withFrameMillis { it }
        while (true) {
            val now = withFrameMillis { it }; t = now - t0
            parts?.forEach { p -> p.vy += .22f; p.vx *= .99f; p.vy *= .99f; p.x += p.vx; p.y += p.vy; p.r += p.vr }
            if (t >= dur) { done = true; break }
        }
    }
}

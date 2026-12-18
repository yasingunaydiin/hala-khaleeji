package com.learnkhaleeji.hala.ui

import android.graphics.BitmapFactory
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.ImageShader
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.ShaderBrush
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/* SVG path data from the website's icons (src/ui/icons.js), drawn natively */
private val pathCache = HashMap<String, Path>()
private fun svgPath(d: String) = pathCache.getOrPut(d) { PathParser().parsePathString(d).toPath() }
/* draws a path given in a viewBox of `box` units, scaled to the canvas */
internal fun DrawScope.svg(box: Float, d: String, fill: Color? = null, stroke: Color? = null, width: Float = 1.4f) {
    val k = size.minDimension / box
    scale(k, k, pivot = Offset.Zero) {
        fill?.let { drawPath(svgPath(d), it) }
        stroke?.let { drawPath(svgPath(d), it, style = Stroke(width)) }
    }
}

/* a diamond rating, like IC.dia: filled when earned */
@Composable fun Diamond(on: Boolean, size: Dp = 20.dp, color: Color = LocalHala.current.gold) {
    val c = LocalHala.current
    Canvas(Modifier.size(size)) {
        svg(20f, "M10 1.5L18.5 10L10 18.5L1.5 10Z", fill = if (on) color else null, stroke = if (on) c.blk else c.warp)
        if (on) svg(20f, "M10 6.5L13.5 10L10 13.5L6.5 10Z", fill = c.cream)
    }
}
/* the unit test icon: a clipboard with a tick (learn.js TEST_IC) */
@Composable fun TestIcon(color: Color, size: Dp = 26.dp) = Canvas(Modifier.size(size)) {
    svg(24f, "M9 3h6l1 3H8z", stroke = color, width = 2f)
    svg(24f, "M7 5h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z", stroke = color, width = 2f)
    svg(24f, "M9 12l2 2 4-4", stroke = color, width = 2f)
}
@Composable fun Diamonds(n: Int, size: Dp = 16.dp) = Row { repeat(3) { Diamond(it < n, size) } }
@Composable fun Fire(size: Dp = 20.dp) = Canvas(Modifier.size(size)) {
    svg(24f, "M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z", fill = Color(0xFFF0A81C))
    svg(24f, "M12 12c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z", fill = Color(0xFFFFE08A))
}
@Composable fun Lock(size: Dp = 22.dp, color: Color = LocalHala.current.mut) = Canvas(Modifier.size(size)) {
    svg(24f, "M7.5 10h9a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1-2.5 2.5h-9a2.5 2.5 0 0 1-2.5-2.5v-5a2.5 2.5 0 0 1 2.5-2.5z", fill = color)
    svg(24f, "M8 10V7.5a4 4 0 0 1 8 0V10", stroke = color, width = 2.4f)
}
@Composable fun SpeakerIcon(size: Dp = 24.dp, color: Color = LocalHala.current.ink) = Canvas(Modifier.size(size)) {
    svg(24f, "M4 9h4l5-4v14l-5-4H4z", fill = color)
    svg(24f, "M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12", stroke = color, width = 2f)
}
@Composable fun MuteIcon(size: Dp = 24.dp, color: Color = LocalHala.current.ink) = Canvas(Modifier.size(size)) {
    svg(24f, "M4 9h4l5-4v14l-5-4H4z", fill = color)
    svg(24f, "M17 9.5l5 5M22 9.5l-5 5", stroke = color, width = 2f)
}
@Composable fun CloseIcon(size: Dp = 22.dp, color: Color = LocalHala.current.mut) = Canvas(Modifier.size(size)) {
    svg(24f, "M6 6L18 18M18 6L6 18", stroke = color, width = 2.6f)
}
@Composable fun StarIcon(size: Dp = 20.dp) = Canvas(Modifier.size(size)) {
    svg(24f, "M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z", fill = Color(0xFFE9A21B))
}

/* a band's woven pattern (pat/<id>.png from the export), repeated across its box at 34 dp a tile, as on the website */
private val patCache = HashMap<String, ImageBitmap>()
@Composable fun patternBrush(file: String, tile: Dp = 34.dp): ShaderBrush? {
    val ctx = LocalContext.current; val px = with(LocalDensity.current) { tile.roundToPx() }
    return remember(file, px) {
        val img = patCache.getOrPut("$file@$px") {
            val b = ctx.assets.open("content/pat/$file").use { BitmapFactory.decodeStream(it) }
            android.graphics.Bitmap.createScaledBitmap(b, px, px, true).asImageBitmap()
        }
        ShaderBrush(ImageShader(img, TileMode.Repeated, TileMode.Repeated))
    }
}
/* a country's flag tile drawn whole (not repeated) */
@Composable fun Flag(cc: String, modifier: Modifier) {
    val ctx = LocalContext.current
    val img = remember(cc) { patCache.getOrPut("flag-$cc") { ctx.assets.open("content/pat/c-$cc.png").use { BitmapFactory.decodeStream(it) }.asImageBitmap() } }
    androidx.compose.foundation.Image(img, null, modifier, contentScale = androidx.compose.ui.layout.ContentScale.Crop)
}
/* the status bar's icons: light over Hala's dark top bar, dark over light screens */
@Composable fun StatusIcons(light: Boolean) {
    val view = androidx.compose.ui.platform.LocalView.current
    androidx.compose.runtime.SideEffect {
        (view.context as? android.app.Activity)?.window?.let { w ->
            androidx.core.view.WindowCompat.getInsetsController(w, view).isAppearanceLightStatusBars = !light
        }
    }
}
@Composable fun Pattern(file: String, modifier: Modifier, tile: Dp = 34.dp) {
    val brush = patternBrush(file, tile)
    Box(modifier.drawBehind { brush?.let { drawRect(it) } })
}

/* the sadu stripe under headers (--sadu in base.css): red diamonds with cream centres and gold dots, or a special day's colours */
@Composable fun Sadu(modifier: Modifier = Modifier.fillMaxWidth().height(14.dp)) {
    val cs = Festive.stripe
    Canvas(modifier) { clipRect { saduTile(cs) } }
}

/* Hala's chunky button: it sinks when pressed, with a light tap */
@Composable fun HalaButton(
    text: String, modifier: Modifier = Modifier, enabled: Boolean = true, ghost: Boolean = false,
    color: Color = LocalHala.current.red, small: Boolean = false, ink: Color? = null, onClick: () -> Unit,
) {
    val c = LocalHala.current; val haptic = LocalHapticFeedback.current
    val src = remember { MutableInteractionSource() }; val pressed by src.collectIsPressedAsState()
    val bg = when { !enabled -> c.line; ghost -> c.card; else -> color }
    val edge = when { !enabled -> c.line; ghost -> c.line; else -> Color(0xFF000000).copy(alpha = .28f).compositeOver(color) }
    val fg = when { !enabled -> c.mut; ghost -> ink ?: c.ink; else -> Color.White }
    val drop = if (pressed && enabled) 0.dp else 4.dp
    /* the face sizes the button: to its text, or to the width the caller gives (propagateMinConstraints); the edge sits under it */
    Box(modifier.defaultMinSize(minHeight = if (small) 40.dp else 52.dp).padding(bottom = 4.dp), propagateMinConstraints = true) {
        Box(Modifier.matchParentSize().offset(y = 4.dp).clip(RoundedCornerShape(14.dp)).background(edge))
        Box(Modifier.offset(y = 4.dp - drop).clip(RoundedCornerShape(14.dp)).background(bg)
            .then(if (ghost) Modifier.border(2.dp, c.line, RoundedCornerShape(14.dp)) else Modifier)
            .clickable(src, indication = null, enabled = enabled) { haptic.performHapticFeedback(HapticFeedbackType.ContextClick); onClick() },
            contentAlignment = Alignment.Center) {
            Text(text.uppercase(), color = fg, fontWeight = FontWeight.Bold, fontSize = if (small) 13.sp else 15.sp, letterSpacing = 1.sp, textAlign = TextAlign.Center,
                modifier = Modifier.padding(horizontal = if (small) 14.dp else 18.dp, vertical = if (small) 9.dp else 14.dp))
        }
    }
}
internal fun Color.compositeOver(bg: Color): Color {
    val a = alpha; return Color(red * a + bg.red * (1 - a), green * a + bg.green * (1 - a), blue * a + bg.blue * (1 - a), 1f)
}

/* a card with Hala's soft border */
/* a letter's practice level: five steps, red as they fill, all gold once mastered; `new` pops the step just earned */
@Composable fun LmBar(n: Int, modifier: Modifier = Modifier, large: Boolean = false, new: Int = -1) {
    val c = LocalHala.current; val max = n >= 5
    Row(modifier.fillMaxWidth().height(if (large) 12.dp else 6.dp), horizontalArrangement = Arrangement.spacedBy(if (large) 4.dp else 2.dp)) {
        repeat(5) { i ->
            val target = if (i < n) (if (max) c.gold else c.red) else c.line
            /* the step just earned starts empty and fills in a moment later */
            var shown by remember { mutableStateOf(i != new) }
            LaunchedEffect(new) { if (i == new) { kotlinx.coroutines.delay(350); shown = true } }
            val col by androidx.compose.animation.animateColorAsState(if (shown) target else c.line, androidx.compose.animation.core.tween(500), label = "lm")
            Box(Modifier.weight(1f).fillMaxHeight().clip(RoundedCornerShape(if (large) 2.dp else 1.dp)).background(col))
        }
    }
}

@Composable fun HCard(modifier: Modifier = Modifier, content: @Composable BoxScope.() -> Unit) {
    val c = LocalHala.current
    Box(modifier.clip(RoundedCornerShape(16.dp)).background(c.card).border(1.5.dp, c.line, RoundedCornerShape(16.dp)), content = content)
}

fun hexColor(s: String): Color = runCatching { Color(android.graphics.Color.parseColor(s)) }.getOrDefault(Color(0xFFB3261E))

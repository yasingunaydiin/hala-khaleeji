package com.learnkhaleeji.hala.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import androidx.compose.ui.window.Popup
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.width
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.runtime.setValue
import androidx.compose.runtime.getValue
import androidx.compose.ui.window.PopupPositionProvider
import androidx.compose.ui.window.PopupProperties
import com.learnkhaleeji.hala.Hala
import com.learnkhaleeji.hala.lessons.Hint

/* the word whose meaning is showing, so only one bubble is open at a time; cleared when the question changes */
object HintUi { var open by mutableStateOf<Any?>(null) }

/* a line of Arabic with each word (or known phrase) tappable for its meaning (src/ui/hint.js); "___" in a gap sentence stays a gap */
@OptIn(ExperimentalLayoutApi::class)
@Composable fun HintLine(text: String, size: TextUnit, whole: Boolean = true, center: Boolean = true) {
    val c = LocalHala.current; val course = Hala.course
    val pieces = remember(text, whole, course) { text.split("___").map { Hint.split(course, it, whole) } }
    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
        FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy((size.value * .28f).dp, if (center) Alignment.CenterHorizontally else Alignment.Start),
            verticalArrangement = Arrangement.Center) {
            pieces.forEachIndexed { pi, segs ->
                if (pi > 0) Text("\u2003\u2003\u2003", style = ArStyle, fontSize = size, modifier = Modifier.drawBehind {
                    drawLine(c.mut, Offset(0f, this.size.height * .78f), Offset(this.size.width, this.size.height * .78f), 2.dp.toPx())
                })
                segs.filter { it.word }.forEach { s -> HintWord(s, size) }
            }
        }
    }
}

@Composable private fun HintWord(s: Hint.Seg, size: TextUnit) {
    val c = LocalHala.current; val me = remember { Any() }; val on = HintUi.open === me
    Box {
        Text(s.text, style = ArStyle, fontSize = size, lineHeight = size * 1.55f,
            modifier = Modifier.clip(RoundedCornerShape(2.dp)).background(if (on) c.wool else androidx.compose.ui.graphics.Color.Transparent)
                .clickable(remember { MutableInteractionSource() }, null) { HintUi.open = if (on) null else me }
                .drawBehind {
                    if (s.g != null) drawLine(c.warp, Offset(0f, this.size.height - 3.dp.toPx()), Offset(this.size.width, this.size.height - 3.dp.toPx()),
                        2.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(2.dp.toPx(), 3.dp.toPx())))
                })
        if (on) { val at = remember { Above() }; Popup(popupPositionProvider = at, onDismissRequest = { if (HintUi.open === me) HintUi.open = null }, properties = PopupProperties(focusable = true)) {
            CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                Column(Modifier.padding(vertical = 8.dp).drawWithContent {
                        drawContent()
                        /* the little arrow pointing at the word (.hbub::after) */
                        val w = 7.dp.toPx(); val ax = at.ax.toFloat().coerceIn(18.dp.toPx(), this.size.width - 18.dp.toPx())
                        val edge = if (at.up) this.size.height - 8.dp.toPx() else 8.dp.toPx(); val tip = if (at.up) edge + w else edge - w
                        val tri = Path().apply { moveTo(ax - w, edge); lineTo(ax, tip); lineTo(ax + w, edge); close() }
                        drawPath(tri, c.card)
                        drawPath(Path().apply { moveTo(ax - w, edge); lineTo(ax, tip); lineTo(ax + w, edge) }, c.line, style = Stroke(1.5.dp.toPx()))
                    }.widthIn(max = 320.dp).width(IntrinsicSize.Max).clip(RoundedCornerShape(12.dp)).background(c.card).border(1.5.dp, c.line, RoundedCornerShape(12.dp))
                    .padding(horizontal = 14.dp, vertical = 10.dp)) {
                    if (s.g != null) { Text(s.g.en, fontWeight = FontWeight.SemiBold, fontSize = 17.sp); Text(s.g.tr, color = c.mut, fontSize = 14.sp) }
                    else Text("No meaning saved for this word yet", color = c.mut, fontSize = 14.sp)
                    val ls = Hint.letters(s.key)
                    if (ls.isNotEmpty()) {
                        Box(Modifier.padding(top = 8.dp).fillMaxWidth().height(1.dp).background(c.line))
                        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                            @OptIn(ExperimentalLayoutApi::class)
                            FlowRow(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                ls.forEach { (ch, nm) -> Column(Modifier.widthIn(min = 34.dp, max = 90.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(ch, style = ArStyle, fontSize = 22.sp); Text(nm, color = c.mut, fontSize = 11.sp, lineHeight = 13.sp, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                                } }
                            }
                        }
                    }
                }
            }
        } }
    }
}

/* the bubble sits above the word when there is room, otherwise below, and never off the screen's edges */
private class Above : PopupPositionProvider {
    /* where the arrow goes: its x inside the bubble, and whether the bubble is above the word */
    var ax by mutableStateOf(0); var up by mutableStateOf(true)
    override fun calculatePosition(anchorBounds: IntRect, windowSize: IntSize, layoutDirection: LayoutDirection, popupContentSize: IntSize): IntOffset {
        val gap = 20; val x = (anchorBounds.center.x - popupContentSize.width / 2).coerceIn(16, maxOf(16, windowSize.width - popupContentSize.width - 16))
        val top = anchorBounds.top - popupContentSize.height - gap
        ax = anchorBounds.center.x - x; up = top > 16
        return IntOffset(x, if (up) top else anchorBounds.bottom + gap)
    }
}

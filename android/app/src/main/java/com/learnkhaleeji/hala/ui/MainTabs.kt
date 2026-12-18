package com.learnkhaleeji.hala.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.runtime.remember
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.learnkhaleeji.hala.Hala
import com.learnkhaleeji.hala.core.Prefs
import com.learnkhaleeji.hala.core.Mj
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.lessons.LessonRun

/* the top bar (streak and XP) and the tabs along the bottom */
@Composable fun MainTabs(start: (LessonRun) -> Unit) {
    val c = LocalHala.current
    var tab by rememberSaveable { mutableStateOf("learn") }
    var switching by rememberSaveable { mutableStateOf(false) }
    BackHandler(enabled = tab != "learn") { tab = "learn" }
    val r = Hala.rules
    androidx.compose.runtime.LaunchedEffect(tab) { Cards.onLearn = tab == "learn" }
    androidx.compose.runtime.LaunchedEffect(Unit) { if (Hala.accounts) Cards.milestone() }
    val uid = Hala.me?.uid
    androidx.compose.runtime.LaunchedEffect(uid) { if (uid != null) Cards.thanks(uid) }
    StatusIcons(light = true)
    Column(Modifier.fillMaxSize().background(c.bg)) {
        Row(Modifier.fillMaxWidth().background(c.blk).statusBarsPadding().padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
            Box {
                Box(Modifier.clip(RoundedCornerShape(10.dp)).clickable { switching = !switching }.padding(4.dp)) {
                    Flag(Hala.store.dial, Modifier.size(30.dp).clip(RoundedCornerShape(5.dp)))
                }
                if (switching) DialectPop { switching = false }
            }
            Spacer(Modifier.weight(1f))
            Row(verticalAlignment = Alignment.CenterVertically) { Fire(20.dp); Spacer(Modifier.width(4.dp)); Text("${r.streakNow()}", color = Color.White, fontWeight = FontWeight.Bold) }
            Spacer(Modifier.width(14.dp))
            Row(verticalAlignment = Alignment.CenterVertically) { StarIcon(20.dp); Spacer(Modifier.width(4.dp)); Text("${Mj.n(Hala.store.s["xp"]).toInt()}", color = Color.White, fontWeight = FontWeight.Bold) }
        }
        Sadu()
        Box(Modifier.weight(1f).fillMaxWidth()) {
            when (tab) {
                "learn" -> LearnScreen(start)
                "letters" -> LettersScreen(start)
                "words" -> WordsScreen()
                else -> ProfileScreen()
            }
        }
        Row(Modifier.fillMaxWidth().background(c.blk).navigationBarsPadding().padding(vertical = 6.dp)) {
            listOf("learn" to "Learn", "letters" to "Letters", "words" to "Words", "profile" to "Profile").forEach { (k, t) ->
                Column(Modifier.weight(1f).clickable { tab = k }.padding(vertical = 10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(t, color = if (tab == k) Color.White else Color.White.copy(alpha = .6f), fontWeight = if (tab == k) FontWeight.Bold else FontWeight.Normal)
                    Box(Modifier.padding(top = 4.dp).width(28.dp).height(3.dp).background(if (tab == k) c.gold else Color.Transparent))
                }
            }
        }
    }
}

/* the flag in the top bar: a white bubble drops down under it with every country's flag and the bands done in each (dialAsk.js) */
@Composable private fun DialectPop(dismiss: () -> Unit) {
    val r = Hala.rules; val total = r.course.flat.size
    val ink = Color(0xFF22150F); val line = Color(0xFFE6D9C6); val mut = Color(0xFF6F5E54); val red = Color(0xFFB3261E)
    val at = remember { Under() }
    androidx.compose.ui.window.Popup(popupPositionProvider = at, onDismissRequest = dismiss, properties = androidx.compose.ui.window.PopupProperties(focusable = true)) {
        Box(Modifier.padding(top = 8.dp).drawWithContent {
            /* the tail pointing at the flag */
            val t = 9.dp.toPx(); val x = at.tail.toFloat()
            drawPath(androidx.compose.ui.graphics.Path().apply { moveTo(x - t, t); lineTo(x, 0f); lineTo(x + t, t); close() }, Color.White, alpha = 1f)
            drawContent()
        }) {
            Column(Modifier.padding(top = 8.dp).widthIn(max = 360.dp).shadow(16.dp, RoundedCornerShape(18.dp)).clip(RoundedCornerShape(18.dp)).background(Color.White)
                .padding(start = 14.dp, end = 14.dp, top = 14.dp, bottom = 12.dp)) {
                Text("Your dialect", color = ink, fontWeight = FontWeight.Bold, fontSize = 16.sp, modifier = Modifier.padding(start = 2.dp, bottom = 10.dp))
                Content.shared.dialects.entries.chunked(3).forEach { row ->
                    Row(Modifier.padding(bottom = 8.dp).height(androidx.compose.foundation.layout.IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        row.forEach { (k, d) -> val on = Hala.store.dial == k; val n = r.bandsIn(k)
                            Box(Modifier.weight(1f).fillMaxHeight().padding(bottom = 3.dp)) {
                                if (on) Box(Modifier.matchParentSize().offset(y = 3.dp).clip(RoundedCornerShape(12.dp)).background(red))
                                Column(Modifier.fillMaxSize().clip(RoundedCornerShape(12.dp)).background(if (on) Color(0xFFF6EFE3) else Color.White)
                                    .border(2.dp, if (on) red else line, RoundedCornerShape(12.dp)).clickable { if (!on) Hala.chooseDialect(k); dismiss() }
                                    .padding(start = 4.dp, end = 4.dp, top = 9.dp, bottom = 8.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                    Flag(k, Modifier.padding(bottom = 4.dp).size(30.dp, 20.dp).clip(RoundedCornerShape(3.dp)).border(1.dp, line, RoundedCornerShape(3.dp)))
                                    Text(d.nm, color = ink, fontWeight = FontWeight.Bold, fontSize = 14.sp, lineHeight = 17.sp, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                                    Text(if (n > 0) "$n of $total bands" else "Not started", color = mut, fontSize = 11.5.sp, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                                }
                            }
                        }
                    }
                }
                Text("Each dialect has its own rug, so switching never loses anything.", color = mut, fontSize = 12.5.sp, modifier = Modifier.padding(start = 2.dp, top = 2.dp))
            }
        }
    }
}
/* under the flag, kept on screen; tail: where the flag's middle is, inside the bubble */
private class Under : androidx.compose.ui.window.PopupPositionProvider {
    var tail by mutableStateOf(0)
    override fun calculatePosition(anchorBounds: androidx.compose.ui.unit.IntRect, windowSize: androidx.compose.ui.unit.IntSize,
                                   layoutDirection: androidx.compose.ui.unit.LayoutDirection, popupContentSize: androidx.compose.ui.unit.IntSize): androidx.compose.ui.unit.IntOffset {
        val m = 24; val x = (anchorBounds.center.x - popupContentSize.width / 2).coerceIn(m, maxOf(m, windowSize.width - popupContentSize.width - m))
        tail = anchorBounds.center.x - x
        return androidx.compose.ui.unit.IntOffset(x, anchorBounds.bottom + 6)
    }
}

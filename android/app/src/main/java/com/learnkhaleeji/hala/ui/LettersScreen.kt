package com.learnkhaleeji.hala.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.learnkhaleeji.hala.Hala
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.Har
import com.learnkhaleeji.hala.data.Letter
import com.learnkhaleeji.hala.lessons.LessonRun

/* A letter's card: the letter, its sound, its four shapes and an example word (cards.js letterCard). */
@Composable fun LetterCard(l: Letter) {
    val c = LocalHala.current
    HCard(Modifier.fillMaxWidth()) { Column(Modifier.fillMaxWidth().padding(18.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Say(l.ar); Ar(l.ar, 96)
        Text(l.nm, fontSize = 24.sp, fontWeight = FontWeight.Bold); Text("Sound: ${l.sndLabel}", color = c.mut)
        Text(l.hint, color = c.mut, textAlign = TextAlign.Center)
        Spacer(Modifier.height(12.dp))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
            l.forms.forEach { f -> Column(horizontalAlignment = Alignment.CenterHorizontally) { Text(f[1], style = ArStyle, fontSize = 30.sp); Text(f[0], color = c.mut, fontSize = 12.sp) } }
        }
        Spacer(Modifier.height(10.dp))
        Row(verticalAlignment = Alignment.CenterVertically) { Text(l.w, style = ArStyle, fontSize = 26.sp); Spacer(Modifier.width(10.dp)); Text("${l.wt}, ${l.we}", color = c.mut) }
    } }
}

/* A short vowel's card: the mark on ب, where it is written, how it sounds, and examples to tap and hear (cards.js harCard). */
@Composable fun HarCard(v: Har) {
    val c = LocalHala.current
    HCard(Modifier.fillMaxWidth()) { Column(Modifier.fillMaxWidth().padding(18.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Say(v.ar); Ar(v.ar, 96)
        Text(v.nm, fontSize = 24.sp, fontWeight = FontWeight.Bold); Text("short “${v.tr}”", color = c.mut)
        Text("Written as ${v.where}. Say ${v.say}.", color = c.mut, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 6.dp))
        Spacer(Modifier.height(12.dp))
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Content.shared.hex[v.k].orEmpty().forEach { e ->
                Column(Modifier.weight(1f).clip(RoundedCornerShape(10.dp)).background(c.wool).clickable { Hala.speaker.say(e[0]) }.padding(8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(e[0], style = ArStyle, fontSize = 26.sp)
                    Text(e[1] + (e.getOrNull(2)?.takeIf { it.isNotEmpty() }?.let { " · $it" } ?: ""), color = c.mut, fontSize = 13.sp, textAlign = TextAlign.Center)
                }
            }
        }
    } }
}

/* The Letters tab: the alphabet chart (right to left, like Arabic) and the short vowels, each with its practice level. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable fun LettersScreen(start: (LessonRun) -> kotlin.Unit) {
    val c = LocalHala.current
    @Suppress("UNUSED_VARIABLE") val v = Hala.version
    val r = Hala.rules; val lmax = r.lmax; val learned = r.learned()
    var sheet by remember { mutableStateOf<Any?>(null) }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(18.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Column(Modifier.widthIn(max = 640.dp).fillMaxWidth()) {
            Text("The 28 letters", fontSize = 26.sp, fontWeight = FontWeight.Bold)
            Text("Arabic reads right to left, so the chart does too. Tap a letter to see its four shapes, hear it, and practise it. Each practice run fills one step of its bar and makes the next run harder.",
                color = c.mut, modifier = Modifier.padding(top = 6.dp, bottom = 10.dp))
            Row(Modifier.padding(bottom = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(14.dp).clip(RoundedCornerShape(3.dp)).background(c.wool).border(1.5.dp, c.warp, RoundedCornerShape(3.dp)))
                Text("  Learned in a lesson", color = c.mut, fontSize = 13.sp); Spacer(Modifier.width(16.dp))
                Box(Modifier.size(14.dp).clip(RoundedCornerShape(3.dp)).background(c.card).border(1.5.dp, c.line, RoundedCornerShape(3.dp)))
                Text("  Still to come", color = c.mut, fontSize = 13.sp)
            }
            Grid(Content.shared.letters) { l ->
                val on = l.ar in learned
                Tile(on, { Hala.speaker.say(l.ar); sheet = l }) {
                    Text(l.ar, style = ArStyle, fontSize = 40.sp, lineHeight = 56.sp)
                    Text(l.nm, fontWeight = FontWeight.SemiBold, maxLines = 1)
                    Text(l.tr, color = c.mut, fontSize = 13.sp, maxLines = 1)
                    LmBar(r.lmOf(l.ar), Modifier.padding(top = 8.dp, start = 6.dp, end = 6.dp))
                }
            }
            Text("Short vowels", fontSize = 22.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 26.dp))
            Text("Arabic writes short vowels as small marks above or below a letter. Most everyday text leaves them out, but learner books, the Quran and children's books use them. Tap a mark to see and hear it.",
                color = c.mut, modifier = Modifier.padding(top = 6.dp, bottom = 12.dp))
            Grid(Content.shared.harakat) { h ->
                Tile(false, { Hala.speaker.say(h.ar); sheet = h }) {
                    Text(h.ar, style = ArStyle, fontSize = 46.sp, lineHeight = 64.sp)
                    Text(h.nm, fontWeight = FontWeight.SemiBold); Text("short “${h.tr}”", color = c.mut, fontSize = 13.sp)
                }
            }
            val n = r.lmOf("harakat")
            Column(Modifier.padding(top = 12.dp).fillMaxWidth().clip(RoundedCornerShape(8.dp)).background(c.card).border(1.5.dp, c.line, RoundedCornerShape(8.dp))
                .clickable { start(LessonRun.drill("harakat")) }) {
                Sadu()
                Row(Modifier.padding(start = 16.dp, end = 16.dp, top = 14.dp, bottom = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("Practise short vowels", fontSize = 17.sp, fontWeight = FontWeight.Bold)
                        Text(if (n >= lmax) "Mastered. Practise any time to stay sharp." else if (n > 0) "Level $n of $lmax done" else "Read and hear fatha, damma and kasra", color = c.mut, fontSize = 14.sp)
                        LmBar(n, Modifier.padding(top = 8.dp).widthIn(max = 220.dp))
                    }
                    Text((if (n >= lmax) "Again" else if (n > 0) "Level ${n + 1}" else "Start") + " →", color = c.acc, fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
    sheet?.let { s ->
        ModalBottomSheet(onDismissRequest = { sheet = null }, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true), containerColor = c.bg) {
            Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).padding(bottom = 28.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                when (s) {
                    is Letter -> {
                        val n = r.lmOf(s.ar)
                        LetterCard(s)
                        Row(Modifier.fillMaxWidth().padding(top = 6.dp)) {
                            Text("Your level", color = c.mut, modifier = Modifier.weight(1f)); Text(if (n >= lmax) "Mastered" else "$n of $lmax", fontWeight = FontWeight.Bold)
                        }
                        LmBar(n, large = true)
                        HalaButton(if (n >= lmax) "Practise again" else if (n > 0) "Practise level ${n + 1}" else "Start practising", Modifier.fillMaxWidth().padding(top = 8.dp)) {
                            sheet = null; start(LessonRun.drill(s.ar))
                        }
                    }
                    is Har -> {
                        HarCard(s)
                        HalaButton("Practise short vowels", Modifier.fillMaxWidth().padding(top = 8.dp)) { sheet = null; start(LessonRun.drill("harakat")) }
                    }
                }
            }
        }
    }
}

/* tiles in rows that fill the width, first tile on the right */
@Composable private fun <T> Grid(items: List<T>, tile: @Composable RowScope.(T) -> kotlin.Unit) {
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        val cols = maxOf(3, (maxWidth / 100.dp).toInt())
        CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                items.chunked(cols).forEach { row ->
                    Row(Modifier.fillMaxWidth().height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        row.forEach { tile(it) }
                        repeat(cols - row.size) { Spacer(Modifier.weight(1f)) }
                    }
                }
            }
        }
    }
}

@Composable private fun RowScope.Tile(on: Boolean, onClick: () -> kotlin.Unit, content: @Composable ColumnScope.() -> kotlin.Unit) {
    val c = LocalHala.current
    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
        Box(Modifier.weight(1f).fillMaxHeight().clip(RoundedCornerShape(8.dp)).background(if (on) c.wool else c.card)
            .border(1.5.dp, if (on) c.warp else c.line, RoundedCornerShape(8.dp)).clickable(onClick = onClick)) {
            Column(Modifier.fillMaxWidth().padding(horizontal = 4.dp, vertical = 10.dp), horizontalAlignment = Alignment.CenterHorizontally, content = content)
            if (on) Box(Modifier.padding(7.dp)) { Diamond(true, 13.dp, c.red) }
        }
    }
}

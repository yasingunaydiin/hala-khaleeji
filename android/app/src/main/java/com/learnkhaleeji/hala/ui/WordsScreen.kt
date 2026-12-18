package com.learnkhaleeji.hala.ui

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.material3.Text
import com.learnkhaleeji.hala.Hala
import com.learnkhaleeji.hala.core.Rules
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.Letter
import com.learnkhaleeji.hala.data.Unit
import java.text.Normalizer

/* The Words tab: every word and phrase from the bands you have woven, searchable, with its recording (src/ui/words.js). */
private data class Word(val ar: String, val tr: String, val en: String, val c: String = "", val rg: String = "", val let: Letter? = null, val loose: Boolean = false)
private data class Group(val u: Unit, val ws: List<Word>)

/* words from woven bands, grouped by unit, without repeats */
private fun learnedWords(r: Rules): List<Group> {
    val seen = HashSet<String>(); val loose = r.looseKeys().map { it.substring(it.indexOf('~') + 1) }.toSet(); val groups = mutableListOf<Group>()
    for (u in r.course.units) {
        val ws = mutableListOf<Word>()
        for (st in u.st) {
            /* alphabet bands teach letters, each with an example word (أسد, lion for ا): those words count too */
            if (st.L.isNotEmpty() && r.isDone(st)) {
                for (ch in st.L) { val l = Content.letterBy[ch.toString()] ?: continue; if (l.w.isEmpty()) continue
                    if (!seen.add(l.w + "|" + l.we)) continue
                    ws += Word(l.w, l.wt, l.we, let = l) }
                continue
            }
            if (st.items.isEmpty() || st.m == "tr" || !r.isDone(st)) continue
            val six = st.six.isNotEmpty()
            for (it in st.items) {
                if (!seen.add(it.ar + "|" + it.en)) continue
                ws += Word(it.ar, if (st.m == "az") it.az else it.tr, if (six) "${it.en} (${it.cs.size} of 6 countries)" else it.en,
                    c = if (six) it.cs.joinToString(",") else it.c, rg = if (six) "" else it.rg, loose = it.ar in loose)
            }
        }
        if (ws.isNotEmpty()) groups += Group(u, ws)
    }
    return groups
}
private val STRIP = Regex("[\u0300-\u036f\u064b-\u0652ʿ’'-]")
private fun norm(s: String) = STRIP.replace(Normalizer.normalize(s.lowercase(), Normalizer.Form.NFD), "")

@Composable fun WordsScreen() {
    val c = LocalHala.current
    val ver = Hala.version
    val r = Hala.rules
    val all = remember(ver, r) { learnedWords(r) }
    var query by rememberSaveable { mutableStateOf("") }
    var lvPick by rememberSaveable { mutableStateOf("") }
    /* the newest unit with words starts open */
    val open = remember { mutableStateListOf<String>().apply { all.lastOrNull()?.let { add(it.u.key) } } }
    val total = all.sumOf { it.ws.size }
    val lvs = Content.shared.levels.filter { l -> all.any { it.u.lv == l.id } }
    val lv = lvPick.takeIf { p -> lvs.any { it.id == p } } ?: (if (lvs.any { it.id == r.curLevel() }) r.curLevel() else lvs.lastOrNull()?.id ?: "")
    val q = norm(query.trim())

    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(18.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        item {
            Column(Modifier.widthIn(max = 640.dp).fillMaxWidth()) {
                Text("Your words", fontSize = 26.sp, fontWeight = FontWeight.Bold)
                if (total > 0) Text("$total word${if (total > 1) "s" else ""} and phrases woven so far.", color = c.mut, modifier = Modifier.padding(top = 4.dp))
                Box(Modifier.padding(top = 14.dp, bottom = 14.dp).fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(c.card)
                    .border(2.dp, c.line, RoundedCornerShape(12.dp)).padding(horizontal = 16.dp, vertical = 14.dp)) {
                    if (query.isEmpty()) Text("Search in English, Arabic or transliteration", color = c.mut, fontSize = 16.sp)
                    BasicTextField(query, { query = it }, singleLine = true, textStyle = TextStyle(color = c.ink, fontSize = 16.sp, fontFamily = Readex),
                        cursorBrush = SolidColor(c.acc), modifier = Modifier.fillMaxWidth())
                }
                if (q.isEmpty() && lvs.size > 1) Row(Modifier.padding(bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    lvs.forEach { l -> val on = l.id == lv
                        Row(Modifier.clip(RoundedCornerShape(50)).background(if (on) c.ink else c.card).border(1.5.dp, if (on) c.ink else c.line, RoundedCornerShape(50))
                            .clickable { lvPick = l.id }.padding(horizontal = 14.dp, vertical = 8.dp), verticalAlignment = Alignment.Bottom) {
                            Text(l.id, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = if (on) c.bg else c.ink); Spacer(Modifier.width(6.dp))
                            Text("${all.filter { it.u.lv == l.id }.sumOf { it.ws.size }}", fontSize = 12.sp, color = (if (on) c.bg else c.ink).copy(alpha = .75f))
                        }
                    }
                }
            }
        }
        when {
            total == 0 -> item { Empty("Finish your first band and its words will appear here.") }
            q.isNotEmpty() -> {
                val hits = all.flatMap { it.ws }.filter { w -> norm(w.ar + " " + w.tr + " " + w.en + (w.let?.let { " " + it.nm } ?: "")).contains(q) }
                if (hits.isEmpty()) item { Empty("No woven word matches “${query.trim()}”.") }
                else item { Column(Modifier.widthIn(max = 640.dp).fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(c.card).border(1.5.dp, c.line, RoundedCornerShape(12.dp)).padding(horizontal = 16.dp)) {
                    hits.forEachIndexed { i, w -> WordRow(w, i < hits.size - 1) } } }
            }
            else -> items(all.filter { it.u.lv == lv || lvs.size < 2 }, key = { it.u.key }) { g ->
                val isOpen = g.u.key in open
                val turn by animateFloatAsState(if (isOpen) 180f else 0f, label = "turn")
                Row(Modifier.widthIn(max = 640.dp).fillMaxWidth().padding(bottom = 10.dp).clip(RoundedCornerShape(12.dp)).background(c.card)
                    .border(1.5.dp, c.line, RoundedCornerShape(12.dp)).height(IntrinsicSize.Min)) {
                    Box(Modifier.width(6.dp).fillMaxHeight().background(hexColor(g.u.c)))
                    Column(Modifier.weight(1f)) {
                        Row(Modifier.fillMaxWidth().clickable { if (isOpen) open.remove(g.u.key) else open.add(g.u.key) }.padding(horizontal = 16.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) { Text(g.u.t, fontWeight = FontWeight.Bold); Text("${g.u.lv} · Unit ${g.u.li + 1}", color = c.mut, fontSize = 13.sp) }
                            if (g.u.ar.isNotEmpty()) Text(g.u.ar, style = ArStyle, fontSize = 18.sp, color = c.mut)
                            Spacer(Modifier.width(10.dp))
                            Text("${g.ws.size}", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = c.mut,
                                modifier = Modifier.border(1.dp, c.line, RoundedCornerShape(50)).padding(horizontal = 10.dp, vertical = 2.dp))
                            Spacer(Modifier.width(8.dp)); Text("▾", color = c.mut, modifier = Modifier.rotate(turn))
                        }
                        AnimatedVisibility(isOpen) {
                            Column(Modifier.fillMaxWidth().padding(horizontal = 16.dp)) {
                                Box(Modifier.fillMaxWidth().height(1.dp).background(c.line))
                                g.ws.forEachIndexed { i, w -> WordRow(w, i < g.ws.size - 1) }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable private fun Empty(t: String) = Text(t, color = LocalHala.current.mut, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(vertical = 30.dp, horizontal = 10.dp))

@Composable private fun WordRow(w: Word, line: Boolean) {
    val c = LocalHala.current
    Column(Modifier.fillMaxWidth()
        .then(if (w.loose) Modifier.background(Brush.horizontalGradient(listOf(c.wool, Color.Transparent))) else Modifier)) {
        Row(Modifier.fillMaxWidth().clickable { Hala.speaker.say(w.ar) }.padding(vertical = 8.dp, horizontal = 2.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(36.dp).clip(RoundedCornerShape(50)).background(c.wool), contentAlignment = Alignment.Center) { SpeakerIcon(19.dp) }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.Bottom) {
                    Text(w.en, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f, fill = false))
                    w.let?.let { Text(" · ${it.nm} ${it.ar}", color = c.mut, fontSize = 14.sp) }
                }
                Text(w.tr, color = c.acc, fontSize = 14.sp)
                if (w.loose) Text("LOOSE THREAD", color = c.acc, fontSize = 12.sp, fontWeight = FontWeight.Bold, letterSpacing = .6.sp)
                if (w.c.isNotEmpty()) Loc(w.c, w.rg)
            }
            Spacer(Modifier.width(10.dp))
            Text(w.ar, style = ArStyle, fontSize = 22.sp, textAlign = TextAlign.Right, modifier = Modifier.widthIn(max = 170.dp))
        }
        if (line) Box(Modifier.fillMaxWidth().height(1.dp).background(c.line))
    }
}

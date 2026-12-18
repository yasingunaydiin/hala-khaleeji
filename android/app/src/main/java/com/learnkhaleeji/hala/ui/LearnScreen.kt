package com.learnkhaleeji.hala.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.animation.core.animateFloat
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.runtime.LaunchedEffect
import kotlinx.coroutines.launch
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.draw.drawBehind
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.learnkhaleeji.hala.Hala
import com.learnkhaleeji.hala.core.Mj
import com.learnkhaleeji.hala.core.Rules
import com.learnkhaleeji.hala.data.Band
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.Unit
import com.learnkhaleeji.hala.lessons.LessonRun

/* the Learn tab (src/ui/learn.js): today's goal and what's next, loose threads, then the level's units as rugs */
private sealed interface Sheet
private data class BandSheet(val i: Int) : Sheet
private data class TestSheet(val u: Unit) : Sheet
private data class JumpSheet(val u: Unit) : Sheet
private data object LevelSheet : Sheet

@OptIn(ExperimentalMaterial3Api::class)
@Composable fun LearnScreen(start: (LessonRun) -> kotlin.Unit) {
    val c = LocalHala.current
    @Suppress("UNUSED_VARIABLE") val v = Hala.version
    val r = Hala.rules; val course = r.course
    var viewLv by remember { mutableStateOf<String?>(null) }
    var sheet by remember { mutableStateOf<Sheet?>(null) }
    val lv = viewLv ?: r.curLevel(); val units = r.lvUnits(lv)
    val nx = r.nextStep(); val ci = r.curIdx()
    val list = rememberLazyListState()

    LazyColumn(Modifier.fillMaxWidth(), state = list, contentPadding = PaddingValues(bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        item { FestBanner() }
        item { NextCard(r, nx, ci, start) }
        item {
            val due = r.dueKeys().size; val all = r.looseKeys().size
            if (due > 0) Row(Modifier.widthIn(max = 640.dp).fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp).clip(RoundedCornerShape(16.dp))
                .background(c.wool).border(1.5.dp, c.line, RoundedCornerShape(16.dp)).clickable { LessonRun.review()?.let(start) }.padding(14.dp),
                verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text("$due loose thread${if (due > 1) "s" else ""} to re-weave", fontWeight = FontWeight.Bold)
                    Text("Words you missed earlier. Get them right to weave them back in.", color = c.mut, fontSize = 14.sp)
                }
                Text("Re-weave", color = c.acc, fontWeight = FontWeight.Bold)
            } else if (all > 0) Text("$all loose thread${if (all > 1) "s" else ""} will come back for review in a few days.", color = c.mut, fontSize = 14.sp,
                modifier = Modifier.widthIn(max = 640.dp).fillMaxWidth().padding(horizontal = 20.dp, vertical = 6.dp))
        }
        item {
            val lvInfo = Content.shared.levels.first { it.id == lv }
            Row(Modifier.widthIn(max = 640.dp).fillMaxWidth().padding(16.dp, 10.dp).clip(RoundedCornerShape(16.dp)).background(c.card)
                .border(1.5.dp, c.line, RoundedCornerShape(16.dp)).clickable { sheet = LevelSheet }.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(44.dp).clip(RoundedCornerShape(12.dp)).background(c.blk), contentAlignment = Alignment.Center) { Text(lv, color = Color.White, fontWeight = FontWeight.Bold) }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) { Text(lvInfo.nm, fontWeight = FontWeight.Bold); Text("${r.lvDone(lv)} of ${r.lvSteps(lv)} lessons completed", color = c.mut, fontSize = 13.sp) }
                Text("▾", color = c.mut, fontSize = 20.sp)
            }
        }
        if (units.isEmpty()) item {
            val lvInfo = Content.shared.levels.first { it.id == lv }
            Column(Modifier.widthIn(max = 640.dp).padding(20.dp)) { Text("$lv · ${lvInfo.nm} is coming soon", fontWeight = FontWeight.Bold); Text(lvInfo.d, color = c.mut) }
        }
        items(units, key = { it.key }) { u -> UnitRug(r, u, ci, nx, onBand = { sheet = BandSheet(it) }, onTest = { sheet = TestSheet(u) }, onJump = { sheet = JumpSheet(u) }) }
    }

    sheet?.let { s ->
        ModalBottomSheet(onDismissRequest = { sheet = null }, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true), containerColor = c.bg) {
            Column(Modifier.fillMaxWidth().padding(horizontal = 20.dp).padding(bottom = 28.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                when (s) {
                    is BandSheet -> BandInfo(r, s.i) { pr -> sheet = null; start(LessonRun.lesson(s.i, pr)) }
                    is TestSheet -> TestInfo(r, s.u) { sheet = null; start(LessonRun.unitTest("unit", s.u.key)) }
                    is JumpSheet -> JumpInfo(r, s.u) { sheet = null; start(LessonRun.unitTest("jump", s.u.key)) }
                    LevelSheet -> Levels(r, lv) { viewLv = if (it == r.curLevel()) null else it; sheet = null }
                }
            }
        }
    }
}

@Composable private fun NextCard(r: Rules, nx: Rules.Next?, ci: Int, start: (LessonRun) -> kotlin.Unit) {
    val c = LocalHala.current; val course = r.course
    val doneN = course.flat.count { r.isDone(it) }
    val head = when (nx) { null -> "Every test passed. Mabrook!"; is Rules.NextTest -> "Unit test: ${nx.u.t}"; else -> if (doneN > 0) "Your rug has $doneN of ${course.flat.size} bands" else "Weave your first band" }
    val sub = when (nx) { null -> "Practise any band to keep it fresh. More levels are on the way."; is Rules.NextTest -> "Score ${r.pass}% to open the next unit. You can retake it any time."
        else -> "Next band: ${course.flat[ci].n}, ${nx.u.lv} unit ${nx.u.li + 1}, ${nx.u.t.lowercase()}" }
    Column(Modifier.widthIn(max = 640.dp).fillMaxWidth().padding(16.dp).clip(RoundedCornerShape(20.dp)).background(c.card).border(1.5.dp, c.line, RoundedCornerShape(20.dp)).padding(18.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(head, fontSize = 22.sp, fontWeight = FontWeight.Bold); Text(sub, color = c.mut)
        when (nx) {
            is Rules.NextTest -> HalaButton(if (r.testBest(nx.u) != null) "Retake the test" else "Take the test", Modifier.fillMaxWidth()) { start(LessonRun.unitTest("unit", nx.u.key)) }
            is Rules.NextBand -> HalaButton(if (doneN > 0) "Continue weaving" else "Start", Modifier.fillMaxWidth()) { start(LessonRun.lesson(ci, false)) }
            else -> {}
        }
        val dx = r.todayXp(); val goal = r.goal()
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("Today", color = c.mut, fontSize = 14.sp); Spacer(Modifier.width(10.dp))
            Box(Modifier.weight(1f).height(12.dp).clip(RoundedCornerShape(6.dp)).background(c.line)) {
                Box(Modifier.fillMaxHeight().fillMaxWidth((dx.toFloat() / goal).coerceIn(0f, 1f)).clip(RoundedCornerShape(6.dp)).background(c.gold))
            }
            Spacer(Modifier.width(10.dp)); Text(if (dx >= goal) "Goal met ✓" else "$dx / $goal XP", color = c.mut, fontSize = 14.sp)
        }
    }
}

@Composable private fun UnitRug(r: Rules, u: Unit, ci: Int, nx: Rules.Next?, onBand: (Int) -> kotlin.Unit, onTest: () -> kotlin.Unit, onJump: () -> kotlin.Unit) {
    val c = LocalHala.current; val flat = r.course.flat
    val open = r.unitOpen(u); val dn = u.st.count { r.isDone(it) }
    Column(Modifier.widthIn(max = 640.dp).fillMaxWidth().padding(horizontal = 16.dp, vertical = 10.dp)) {
        if (!open && r.course.units.indexOf(u) > 0 && r.jumpUnits(u).isNotEmpty()) {
            val ju = r.jumpUnits(u)
            val span = if (ju[0].lv != u.lv) "all of ${ju[0].lv}" else if (ju.size > 1) "units ${ju[0].li + 1} to ${ju.last().li + 1}" else "unit ${ju[0].li + 1}"
            Column(Modifier.fillMaxWidth().padding(bottom = 10.dp).clip(RoundedCornerShape(14.dp)).border(1.5.dp, c.line, RoundedCornerShape(14.dp)).clickable(onClick = onJump).padding(14.dp)) {
                Text("Jump here?", fontWeight = FontWeight.Bold); Text("Already know $span? Pass a test to start at unit ${u.li + 1}.", color = c.mut, fontSize = 14.sp)
            }
        }
        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(6.dp)).background(c.wool)) {
            Sadu()
            Column(Modifier.fillMaxWidth().background(hexColor(u.c)).padding(16.dp, 14.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(u.t, color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                    Text(u.ar, style = ArStyle, color = Color.White.copy(alpha = .85f), fontSize = 22.sp)
                }
                Text("${u.lv} · Unit ${u.li + 1} · $dn of ${u.st.size} bands woven", color = Color.White.copy(alpha = .85f), fontSize = 13.sp)
            }
            Sadu()
            u.st.forEach { b ->
                val i = flat.indexOf(b); val lk = !r.unlocked(i); val d = r.isDone(b); val cur = i == ci
                Row(Modifier.fillMaxWidth().height(64.dp).clickable { onBand(i) }.background(if (cur) c.card else c.wool), verticalAlignment = Alignment.CenterVertically) {
                    /* learn.css .sw: a woven band shows its pattern; the others bare warp threads, the next one being woven in
                       (its pattern swaying over part of the threads), a locked one with a lock */
                    Box(Modifier.width(76.dp).fillMaxHeight(), contentAlignment = Alignment.Center) {
                        val file = if (b.mot.isNotEmpty()) "c-${b.mot}.png" else "${b.id}.png"
                        if (d) Pattern(file, Modifier.fillMaxSize())
                        else {
                            Warp(Modifier.fillMaxSize(), 9.dp)
                            if (cur) {
                                val f by androidx.compose.animation.core.rememberInfiniteTransition(label = "weave").animateFloat(.28f, .6f,
                                    androidx.compose.animation.core.infiniteRepeatable(androidx.compose.animation.core.tween(2600, easing = androidx.compose.animation.core.FastOutSlowInEasing),
                                        androidx.compose.animation.core.RepeatMode.Reverse), label = "w")
                                Pattern(file, Modifier.align(Alignment.CenterStart).fillMaxWidth(f).fillMaxHeight())
                            }
                            if (lk) Lock()
                        }
                    }
                    Column(Modifier.weight(1f).padding(horizontal = 14.dp)) {
                        Text(b.n, fontWeight = FontWeight.SemiBold, color = if (lk) c.mut else c.ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(meta(b), color = c.mut, fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    Box(Modifier.padding(end = 14.dp)) {
                        if (d) Diamonds(r.stars(b)) else if (cur) Text("Weave next", color = c.acc, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    }
                }
                Box(Modifier.fillMaxWidth().height(1.dp).background(c.line))
            }
            val tb = r.testBest(u); val ok = r.testOk(u); val to = r.testOpen(u); val tcur = (nx as? Rules.NextTest)?.u == u
            Row(Modifier.fillMaxWidth().height(64.dp).clickable(onClick = onTest).background(if (tcur) c.card else c.wool), verticalAlignment = Alignment.CenterVertically) {
                /* open: gold on black; passed: black on gold; locked: a lock */
                Box(Modifier.width(72.dp).fillMaxHeight().background(if (ok) c.gold else if (to) c.blk else c.line), contentAlignment = Alignment.Center) {
                    if (to || ok) TestIcon(if (ok) c.blk else c.gold) else Lock()
                }
                Column(Modifier.weight(1f).padding(horizontal = 14.dp)) {
                    Text("Unit test", fontWeight = FontWeight.SemiBold)
                    Text(when { ok -> "Passed · best $tb%"; tb != null -> "Best $tb% · ${r.pass}% to pass"; to -> "Score ${r.pass}% to open the next unit"; else -> "Weave every band above first" },
                        color = c.mut, fontSize = 13.sp)
                }
            }
            Sadu()
        }
    }
}

/* the line under a band's name (cards.js meta) */
private fun meta(b: Band): String = when {
    b.mot.isNotEmpty() -> "${b.arn} · ${b.items.size} local words"
    b.isLetters -> if (b.rev == 1) "28 letters, mixed" else b.L.toList().joinToString(" ")
    else -> "${b.items.size} " + if (b.P == 1) "phrases" else if (b.m == "tr") "sounds" else "words"
}

@Composable private fun BandInfo(r: Rules, i: Int, start: (Boolean) -> kotlin.Unit) {
    val c = LocalHala.current; val b = r.course.flat[i]; val lk = !r.unlocked(i); val d = r.isDone(b)
    Pattern(if (b.mot.isNotEmpty()) "c-${b.mot}.png" else "${b.id}.png", Modifier.fillMaxWidth().height(40.dp).clip(RoundedCornerShape(6.dp)))
    Text(b.n, fontSize = 22.sp, fontWeight = FontWeight.Bold)
    Text("Unit ${b.unit.li + 1}: ${b.unit.t}" + if (d) " · best ${r.stars(b)} of 3 diamonds" else "", color = c.mut)
    if (b.rev == 1) Text("A mixed test of all 28 letters: names, sounds and first letters of words.")
    val chips = if (b.isLetters) (if (b.rev == 1) emptyList() else b.L.map { val l = Content.letterBy.getValue(it.toString()); l.ar to l.nm })
        else b.items.map { it.ar to it.field(b.m) }
    chips.chunked(2).forEach { row -> Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { row.forEach { (ar, en) ->
        Row(Modifier.weight(1f).clip(RoundedCornerShape(10.dp)).background(c.wool).padding(8.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(ar, style = ArStyle, fontSize = 18.sp); Spacer(Modifier.width(8.dp)); Text(en, fontSize = 13.sp, color = c.mut, maxLines = 2, overflow = TextOverflow.Ellipsis)
        } } } }
    if (lk) Text("Locked. " + if (b.si == 0) "Pass the previous unit's test first, or use “Jump here?”." else "Finish “${r.course.flat[i - 1].n}” first.", color = c.mut)
    else HalaButton(if (d) "Practise again" else "Start lesson", Modifier.fillMaxWidth()) { start(d) }
}
@Composable private fun TestInfo(r: Rules, u: Unit, start: () -> kotlin.Unit) {
    val c = LocalHala.current; val tb = r.testBest(u)
    Text("Unit test: ${u.t}", fontSize = 22.sp, fontWeight = FontWeight.Bold)
    Text("${u.lv} · Unit ${u.li + 1}" + (tb?.let { " · best score $it%" } ?: ""), color = c.mut)
    Text("15 questions from every band in this unit, then a matching round. No hints and no second tries. Score ${r.pass}% or more to pass. You can retake it as often as you like.")
    if (r.testOpen(u)) HalaButton(if (tb != null) "Retake the test" else "Start the test", Modifier.fillMaxWidth(), onClick = start)
    else Text("Weave every band in this unit first.", color = c.mut)
}
@Composable private fun JumpInfo(r: Rules, u: Unit, start: () -> kotlin.Unit) {
    val ju = r.jumpUnits(u); val bands = ju.sumOf { it.st.size }
    val span = if (ju[0].lv != u.lv) "everything in level ${ju[0].lv}" else if (ju.size > 1) "units ${ju[0].li + 1} to ${ju.last().li + 1}" else "unit ${ju[0].li + 1}"
    Text("Jump to unit ${u.li + 1}?", fontSize = 22.sp, fontWeight = FontWeight.Bold)
    Text("Already know some Arabic? Take a 20-question test on $span ($bands bands). Score ${r.pass}% or more and you start at unit ${u.li + 1}; the bands you skip count as woven. If it doesn't go well, nothing is lost and you can try again later.")
    HalaButton("Start the jump test", Modifier.fillMaxWidth(), onClick = start)
}
/* the levels (learn.js levelsSheet): a dot on a line for each, a ring of lessons done, and on a level not written yet,
   "Soon" to say you're waiting for it (a thumbs up; tap again to take it back) */
@Composable private fun Levels(r: Rules, shown: String, pick: (String) -> kotlin.Unit) {
    val c = LocalHala.current; val cur = r.curLevel(); val uid = Hala.me?.uid; val scope = androidx.compose.runtime.rememberCoroutineScope()
    val soon = Content.shared.levels.any { r.lvUnits(it.id).isEmpty() }
    var wants by remember { mutableStateOf<Set<String>>(emptySet()) }; var busy by remember { mutableStateOf("") }
    var msg by remember { mutableStateOf("") }; var popped by remember { mutableStateOf("") }
    LaunchedEffect(uid) { if (uid != null) runCatching { wants = com.learnkhaleeji.hala.Account.myWants(uid) } }
    Text("Levels", fontSize = 22.sp, fontWeight = FontWeight.Bold)
    Text("From your first letters to fluent Gulf Arabic. Pass every unit test in a level to open the next one." +
        if (soon && uid != null) " Waiting for a level? Tap Soon to let us know." else "", color = c.mut, modifier = Modifier.padding(bottom = 6.dp))
    Box {
        /* the line joining the dots */
        Box(Modifier.matchParentSize().padding(start = 19.dp, top = 22.dp, bottom = 22.dp)) { Box(Modifier.width(2.dp).fillMaxHeight().background(c.line)) }
        Column {
            Content.shared.levels.forEach { l ->
                val n = r.lvUnits(l.id).size; val t = r.lvSteps(l.id); val d = r.lvDone(l.id); val on = l.id == shown
                Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(8.dp)).background(if (on) c.wool else Color.Transparent)
                    .drawBehind { if (on) drawRect(c.gold, size = androidx.compose.ui.geometry.Size(3.dp.toPx(), size.height)) }
                    .clickable(enabled = n > 0) { pick(l.id) }.padding(horizontal = 10.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                    val full = d > 0 && d >= t
                    Box(Modifier.size(20.dp).clip(CircleShape).background(if (full) c.gold else c.bg)
                        .border(3.dp, if (full) c.gold else if (l.id == cur) c.red else c.line, CircleShape))
                    Spacer(Modifier.width(14.dp))
                    Column(Modifier.weight(1f)) {
                        Text("${l.id} · ${l.nm}", fontWeight = FontWeight.SemiBold, color = if (n > 0) c.ink else c.mut)
                        Text(if (n > 0) "$t lessons · $d completed" else "Coming soon", color = c.mut, fontSize = 13.sp)
                    }
                    when {
                        n > 0 -> Ring(d, t)
                        uid == null -> Text("Soon", color = c.mut, fontSize = 12.sp, fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.border(1.dp, c.line, RoundedCornerShape(50)).padding(horizontal = 10.dp, vertical = 2.dp))
                        else -> { val w = l.id in wants
                            Box(Modifier.height(30.dp).widthIn(min = 52.dp).clip(RoundedCornerShape(50)).background(if (w) c.gold else c.card)
                                .border(1.5.dp, if (w) c.gold else c.line, RoundedCornerShape(50)).clickable(enabled = busy.isEmpty()) {
                                    val to = !w; busy = l.id; msg = ""; wants = if (to) wants + l.id else wants - l.id; popped = if (to) l.id else ""
                                    scope.launch {
                                        try { com.learnkhaleeji.hala.Account.setWant(uid, l.id, to); msg = if (to) "Thanks! We know you’re waiting for ${l.id}." else "" }
                                        catch (e: Exception) { wants = if (to) wants - l.id else wants + l.id; msg = "Couldn’t save that. Check your connection and try again." }
                                        busy = ""
                                    }
                                }.padding(horizontal = 10.dp), contentAlignment = Alignment.Center) {
                                if (w) ThumbIcon(17.dp, Color(0xFF1B1410), pop = popped == l.id) else Text("Soon", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }
        }
    }
    if (msg.isNotEmpty()) Text(msg, color = c.mut, fontSize = 14.sp, modifier = Modifier.padding(top = 10.dp))
}
/* lessons done in a level, as a ring that fills red, then gold when complete */
@Composable private fun Ring(d: Int, t: Int) {
    val c = LocalHala.current; val f = if (t > 0) d.toFloat() / t else 0f
    androidx.compose.foundation.Canvas(Modifier.size(34.dp)) {
        val k = size.width / 36f; val st = androidx.compose.ui.graphics.drawscope.Stroke(4 * k, cap = androidx.compose.ui.graphics.StrokeCap.Round)
        val tl = androidx.compose.ui.geometry.Offset(3 * k, 3 * k); val sz = androidx.compose.ui.geometry.Size(30 * k, 30 * k)
        drawArc(c.line, 0f, 360f, false, tl, sz, style = androidx.compose.ui.graphics.drawscope.Stroke(4 * k))
        if (f > 0f) drawArc(if (f >= 1f) c.gold else c.red, -90f, 360f * minOf(1f, f), false, tl, sz, style = st)
    }
}
@Composable private fun ThumbIcon(size: androidx.compose.ui.unit.Dp, color: Color, pop: Boolean) {
    val s = remember { androidx.compose.animation.core.Animatable(if (pop) .3f else 1f) }
    LaunchedEffect(pop) { if (pop) s.animateTo(1f, androidx.compose.animation.core.spring(dampingRatio = .4f, stiffness = 500f)) }
    androidx.compose.foundation.Canvas(Modifier.size(size).graphicsLayer { scaleX = s.value; scaleY = s.value }) {
        svg(24f, "M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3zM7 10l4-8a3 3 0 0 1 3 3v4h5.5a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.1 21H7", stroke = color, width = 2f)
    }
}

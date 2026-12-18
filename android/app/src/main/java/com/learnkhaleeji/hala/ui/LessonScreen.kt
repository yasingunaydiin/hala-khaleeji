package com.learnkhaleeji.hala.ui

import android.content.Intent
import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.scaleIn
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.fadeIn
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxHeight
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.learnkhaleeji.hala.Hala
import com.learnkhaleeji.hala.core.Prefs
import com.learnkhaleeji.hala.core.Sfx
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.lessons.LessonRun
import com.learnkhaleeji.hala.lessons.Opt
import com.learnkhaleeji.hala.lessons.Q
import com.learnkhaleeji.hala.lessons.Questions
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private val AR = Regex("[\u0600-\u06FF]")
private fun hasAr(s: String) = AR.containsMatchIn(s)

@Composable fun LessonScreen(run: LessonRun, restart: (LessonRun) -> Unit, close: () -> Unit) {
    val c = LocalHala.current; val haptic = LocalHapticFeedback.current
    var leave by remember { mutableStateOf(false) }
    var reporting by remember { mutableStateOf(false) }
    var reported by remember(run.n) { mutableStateOf(com.learnkhaleeji.hala.lessons.Report.reported(run)) }
    BackHandler { if (run.state == "end" || run.state == "fail") close() else leave = true }
    /* the answer being given: an option, built words, or match progress */
    var sel by remember(run.n) { mutableStateOf<Opt?>(null) }
    val built = remember(run.n) { mutableStateListOf<Int>() }
    var matchErr by remember(run.n) { mutableStateOf(false) }
    val q = if (run.state == "end" || run.state == "fail") null else run.q

    /* intro cards say their word; listening questions play after a moment */
    LaunchedEffect(run.n, run.state == "q") {
        if (q == null || run.state != "q") return@LaunchedEffect
        when {
            q.y == "intro" -> { run.introSeen(); q.item?.let { Hala.speaker.say(it.ar) }; q.letter?.let { Hala.speaker.say(it.ar) }; q.har?.let { Hala.speaker.say(it.ar) } }
            q.lis.isNotEmpty() -> { delay(250); Hala.speaker.say(q.lis) }
        }
    }

    /* out of lives: the lives go out with soft plucks; a band woven (or threads re-woven): the loom */
    LaunchedEffect(run.state) {
        when (run.state) {
            "fail" -> Sfx.livesOut()
            "end" -> if (run.drill == null && !run.isTest && (run.review == null || run.end?.rewoven?.any { it.third } == true)) Sfx.weave()
        }
    }
    LaunchedEffect(run.n, run.state) { HintUi.open = null }
    StatusIcons(light = c.dark)
    Box(Modifier.fillMaxSize()) {
    Column(Modifier.fillMaxSize().background(c.bg).statusBarsPadding().navigationBarsPadding()) {
        TopBar(run, reported = reported, onReport = { reporting = true }) { if (run.state == "end" || run.state == "fail") close() else leave = true }
        Box(Modifier.weight(1f).fillMaxWidth()) {
            Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 18.dp, vertical = 10.dp),
                horizontalAlignment = Alignment.CenterHorizontally) {
                Column(Modifier.widthIn(max = 640.dp).fillMaxWidth()) {
                    when {
                        run.state == "end" -> EndCard(run)
                        run.state == "fail" -> FailCard()
                        q != null -> key(run.n) {
                            when (q.y) {
                                "intro" -> IntroCard(q, run)
                                "mcq" -> McqCard(q, run, sel) { o ->
                                    if (run.state != "q") return@McqCard
                                    sel = o; haptic.performHapticFeedback(HapticFeedbackType.SegmentTick)
                                    if (o.ar && !o.mute) Hala.speaker.say(o.say.ifEmpty { o.a }) else if (o.say.isNotEmpty() && q.lis.isEmpty()) Hala.speaker.say(o.say)
                                }
                                "build" -> BuildCard(q, run, built)
                                "match" -> MatchCard(q, run, onMiss = { matchErr = true; run.matchMiss(); Sfx.wrong(); haptic.performHapticFeedback(HapticFeedbackType.Reject) }) {
                                    run.matched(matchErr); Sfx.right(); haptic.performHapticFeedback(HapticFeedbackType.Confirm)
                                }
                            }
                        }
                    }
                }
            }
        }
        Footer(run, q, canCheck = when (q?.y) { "mcq" -> sel != null; "build" -> built.isNotEmpty(); else -> false },
            onListenOff = { run.dropListening() }) {
            when (run.state) {
                "q" -> {
                    val ok = if (q!!.y == "mcq") run.check(sel!!.k) else run.check(built.map { q.bank[it] })
                    haptic.performHapticFeedback(if (ok) HapticFeedbackType.Confirm else HapticFeedbackType.Reject)
                    if (ok) Sfx.right() else Sfx.wrong()
                    val spoke = q.y == "mcq" && sel?.let { (it.ar && !it.mute) || (it.say.isNotEmpty() && q.lis.isEmpty()) } == true
                    if (ok && !spoke) Hala.speaker.say(q.say.ifEmpty { q.lis })
                }
                "next" -> { Hala.speaker.stop(); run.next() }
                "end" -> close()
                "fail" -> run.again()?.let(restart) ?: close()
            }
        }
    }
    if (run.state == "end") EndBurst(run)
    }
    if (reporting) ReportSheet(run, picked = sel?.let { it.a.ifEmpty { it.k } } ?: q?.let { qq -> built.joinToString(" ") { qq.bank[it] } }.orEmpty(),
        close = { reporting = false }) { reported = true }
    if (leave) AlertDialog(onDismissRequest = { leave = false },
        title = { Text("Leave this lesson?") },
        text = { Text("All your progress in this lesson will be lost. You will start it again from the beginning.") },
        confirmButton = { TextButton({ leave = false }) { Text("Keep going", color = c.red, fontWeight = FontWeight.Bold) } },
        dismissButton = { TextButton({ leave = false; Hala.speaker.stop(); close() }) { Text("Leave lesson", color = c.mut) } })
}

@Composable private fun TopBar(run: LessonRun, reported: Boolean, onReport: () -> Unit, onClose: () -> Unit) {
    val c = LocalHala.current
    val p by animateFloatAsState(run.progress, spring(stiffness = Spring.StiffnessLow), label = "p")
    Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(44.dp).clip(CircleShape).clickable(onClick = onClose), contentAlignment = Alignment.Center) { CloseIcon() }
        Box(Modifier.weight(1f).height(14.dp).clip(RoundedCornerShape(7.dp)).background(c.line)) {
            Box(Modifier.fillMaxHeight().fillMaxWidth(p.coerceIn(0f, 1f)).clip(RoundedCornerShape(7.dp)).background(c.ok))
        }
        Spacer(Modifier.width(6.dp))
        /* all sound on or off, like Settings: turning it off drops the listening questions still to come */
        Box(Modifier.size(40.dp).clip(CircleShape).clickable { Hala.speaker.muted = !Hala.speaker.muted; if (Hala.speaker.muted) run.dropListening() },
            contentAlignment = Alignment.Center) { if (Prefs.muted) MuteIcon(22.dp, c.mut) else SpeakerIcon(22.dp, c.mut) }
        Spacer(Modifier.width(6.dp))
        if (run.isTest) Text("${minOf(run.n + 1, run.qs.size)} / ${run.qs.size}", fontWeight = FontWeight.SemiBold, color = c.mut)
        else Row { repeat(run.maxHearts) { Diamond(it < run.hearts, 18.dp, c.red) } }
        /* report a problem with this question; once sent, it says so */
        if (run.state != "end" && run.state != "fail") {
            Spacer(Modifier.width(4.dp))
            if (reported) Text("Reported ✓", color = c.ok, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(horizontal = 6.dp))
            else Box(Modifier.size(40.dp).clip(CircleShape).clickable(onClick = onReport), contentAlignment = Alignment.Center) { FlagIcon(20.dp, c.mut) }
        }
    }
}

/* a round button that plays a clip */
@Composable fun Say(text: String, size: Int = 48, v: String? = null) {
    val c = LocalHala.current
    Box(Modifier.size(size.dp).clip(CircleShape).background(c.wool).border(1.5.dp, c.line, CircleShape).clickable { Hala.speaker.say(text, v = v) },
        contentAlignment = Alignment.Center) { SpeakerIcon((size * .5f).dp, c.ink) }
}
@Composable private fun Prompt(t: String) = Text(t, fontSize = 20.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 6.dp, bottom = 6.dp))
@Composable fun Ar(t: String, size: Int, color: Color = LocalHala.current.ink, center: Boolean = true) =
    Text(t, style = ArStyle, fontSize = size.sp, lineHeight = (size * 1.6f).sp, color = color, textAlign = if (center) TextAlign.Center else TextAlign.Start,
        modifier = Modifier.fillMaxWidth())
/* "Typical in …": where a word is said */
@Composable fun Loc(cs: String, rg: String) {
    if (cs.isEmpty()) return
    val c = LocalHala.current
    val names = cs.split(",").mapNotNull { Content.shared.dialects[it]?.land }
    Text("Typical in " + names.joinToString(", ") + if (rg.isNotEmpty()) " ($rg)" else "", color = c.mut, fontSize = 13.sp,
        modifier = Modifier.padding(top = 4.dp).clip(RoundedCornerShape(8.dp)).background(c.wool).padding(horizontal = 8.dp, vertical = 3.dp))
}

@Composable private fun IntroCard(q: Q, run: LessonRun) {
    val c = LocalHala.current; val ctx = LocalContext.current
    when {
        q.ex != null -> {
            Label("Before you start")
            HCard(Modifier.fillMaxWidth()) { Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(run.st.n, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                q.ex.t.split("\n").forEach { Text(it, lineHeight = 24.sp) }
                q.ex.lk.forEach { l -> Text("${l.n} ↗", color = c.acc, fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.clickable { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(l.u))) }) }
            } }
        }
        q.letter != null -> {
            val l = q.letter
            Label("New letter")
            LetterCard(l)
        }
        q.har != null -> {
            val v = q.har
            Label("New mark")
            HarCard(v)
        }
        q.item != null -> {
            val it = q.item; val m = run.st.m
            Label(if (run.st.P == 1) "New phrase" else if (m == "tr") "New sound" else if (m == "az") "New message word" else "New word")
            HCard(Modifier.fillMaxWidth()) { Column(Modifier.padding(18.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Say(it.ar)
                if (m == "az") Text(it.az, fontSize = 30.sp, fontWeight = FontWeight.Bold)
                Ar(it.ar, if (it.ar.length > 6) 40 else 64)
                if (m != "az") Text(it.tr, fontSize = 18.sp, color = c.mut)
                Text(it.en, fontSize = 22.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
                Loc(it.c, it.rg)
                if (it.note.isNotEmpty()) Text(it.note, color = c.mut, textAlign = TextAlign.Center, modifier = Modifier.padding(top = 8.dp))
            } }
        }
        q.pass.isNotEmpty() -> Passage(q.title, q.pass)
        q.talk.isNotEmpty() -> Talk(q.title, q.talk, q.who, open = true)
        q.six != null -> {
            val s = q.six
            Label(if (s.forms.values.any { it.ar.contains(' ') }) "One phrase, six countries" else "One word, six countries")
            HCard(Modifier.fillMaxWidth()) { Column(Modifier.padding(14.dp)) {
                Text("“${s.en}”", fontSize = 22.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(4.dp))
                Questions.GULF.forEach { k -> val f = s.forms.getValue(k)
                    Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).clickable { Hala.speaker.say(f.ar, c = k) }.padding(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        Pattern("c-$k.png", Modifier.size(30.dp, 20.dp).clip(RoundedCornerShape(3.dp)))
                        Spacer(Modifier.width(10.dp)); Text(Questions.CN.getValue(k), Modifier.weight(1f), color = c.mut)
                        Column(horizontalAlignment = Alignment.End) { Text(f.ar, style = ArStyle, fontSize = 24.sp); Text(f.tr, color = c.mut, fontSize = 13.sp) }
                    }
                }
            } }
        }
    }
}
@Composable fun Label(t: String) = Text(t, color = LocalHala.current.mut, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(bottom = 8.dp, top = 4.dp))

/* a reading passage: tap a line to hear it; English on request */
@Composable private fun Passage(title: String, lines: List<List<String>>, hint: Boolean = false) {
    val c = LocalHala.current; var en by remember { mutableStateOf(false) }
    Label("Read")
    HCard(Modifier.fillMaxWidth()) { Column(Modifier.padding(16.dp)) {
        Text(title, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        lines.forEach { l -> Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).then(if (hint) Modifier else Modifier.clickable { Hala.speaker.say(l[0]) }).padding(vertical = 8.dp)) {
            if (hint) HintLine(l[0], 24.sp, center = false)
            else Text(l[0], style = ArStyle, fontSize = 24.sp, lineHeight = 40.sp, textAlign = TextAlign.Right, modifier = Modifier.fillMaxWidth())
            Text(l.getOrElse(1) { "" }, color = c.mut, fontSize = 14.sp)
            if (en) Text(l.getOrElse(2) { "" }, fontSize = 14.sp)
        } }
        Text(if (en) "Hide English" else "Show English", color = c.acc, fontWeight = FontWeight.SemiBold, modifier = Modifier.clickable { en = !en }.padding(top = 8.dp))
    } }
}
/* a fold-out box under a question: the lines in Arabic (words tappable for their meaning outside tests) with their transliteration */
@Composable private fun Again(label: String, lines: List<Pair<String, String>>, open: Boolean, hint: Boolean) {
    val c = LocalHala.current; var shown by remember { mutableStateOf(open) }
    Column(Modifier.fillMaxWidth().padding(bottom = 12.dp).clip(RoundedCornerShape(10.dp)).background(c.wool).border(1.5.dp, c.line, RoundedCornerShape(10.dp))
        .padding(horizontal = 12.dp, vertical = 8.dp)) {
        Row(Modifier.fillMaxWidth().clickable { shown = !shown }, verticalAlignment = Alignment.CenterVertically) {
            Text(if (shown) "▾" else "▸", fontSize = 14.sp, color = c.mut); Spacer(Modifier.width(6.dp)); Text(label, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
        }
        if (shown) lines.forEach { (ar, tr) ->
            Column(Modifier.fillMaxWidth().padding(top = 8.dp)) {
                if (hint) HintLine(ar, 20.sp, center = false)
                else Text(ar, style = ArStyle, fontSize = 20.sp, lineHeight = 32.sp, textAlign = TextAlign.Right, modifier = Modifier.fillMaxWidth())
                Text(tr, color = c.mut, fontSize = 13.sp)
            }
        }
    }
}
/* a conversation: play it all, or tap a line; each speaker has their own voice */
@Composable private fun Talk(title: String, lines: List<com.learnkhaleeji.hala.data.TalkLine>, who: String, open: Boolean, hint: Boolean = false) {
    val c = LocalHala.current
    val w = (who.ifEmpty { "kw-m,kw-f" }).split(",").let { mapOf("A" to it[0], "B" to it.getOrElse(1) { "kw-f" }) }
    var now by remember { mutableIntStateOf(-1) }; var shown by remember { mutableStateOf(open && Hala.speaker.muted) }; var en by remember { mutableStateOf(false) }
    Label("Listen")
    HCard(Modifier.fillMaxWidth()) { Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        if (title.isNotEmpty()) Text(title, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        HalaButton(if (now >= 0) "Stop" else "Play the conversation", Modifier.fillMaxWidth(), color = c.teal) {
            if (now >= 0) { Hala.speaker.stop(); now = -1 } else Hala.speaker.sayList(lines.map { it.ar to w.getValue(it.sp) }) { now = it }
        }
        Text(if (shown) "Hide the words" else "Show the words", color = c.acc, fontWeight = FontWeight.SemiBold, modifier = Modifier.clickable { shown = !shown })
        if (shown) {
            lines.forEachIndexed { i, l ->
                val v = w.getValue(l.sp); val (cc, sx) = v.split("-")
                Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).background(if (now == i) c.okBg else Color.Transparent)
                    .then(if (hint) Modifier else Modifier.clickable { Hala.speaker.say(l.ar, v = v) }).padding(8.dp)) {
                    Text(Content.shared.voices[cc]?.let { if (sx == "f") it.f else it.m } ?: l.sp, fontWeight = FontWeight.Bold, fontSize = 13.sp, color = if (l.sp == "A") c.acc else c.teal)
                    if (hint) HintLine(l.ar, 22.sp, center = false)
                    else Text(l.ar, style = ArStyle, fontSize = 22.sp, lineHeight = 36.sp, textAlign = TextAlign.Right, modifier = Modifier.fillMaxWidth())
                    Text(l.tr, color = c.mut, fontSize = 13.sp); if (en) Text(l.en, fontSize = 13.sp)
                }
            }
            Text(if (en) "Hide English" else "Show English", color = c.acc, fontWeight = FontWeight.SemiBold, modifier = Modifier.clickable { en = !en })
        }
    } }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable private fun McqCard(q: Q, run: LessonRun, sel: Opt?, pick: (Opt) -> Unit) {
    val c = LocalHala.current
    /* the conversation or text the question is about, small (screens.js): play it again, or fold it open to read */
    if (q.talk.isNotEmpty()) {
        val w = (q.who.ifEmpty { "kw-m,kw-f" }).split(",").let { mapOf("A" to it[0], "B" to it.getOrElse(1) { "kw-f" }) }
        var playing by remember { mutableStateOf(false) }
        Box(Modifier.fillMaxWidth().padding(bottom = 12.dp), contentAlignment = Alignment.Center) {
            HalaButton(if (playing) "Stop" else "Play the conversation again", ghost = true) {
                if (playing) { Hala.speaker.stop(); playing = false }
                else Hala.speaker.sayList(q.talk.map { it.ar to w.getValue(it.sp) }) { playing = it >= 0 }
            }
        }
        Again("Read the conversation", q.talk.map { it.ar to it.tr }, open = Hala.speaker.muted, hint = !run.isTest)
    } else if (q.pass.isNotEmpty()) Again("Read the text again", q.pass.map { it[0] to it.getOrElse(1) { "" } }, open = false, hint = !run.isTest)
    q.ctx.forEach { b ->
        Row(Modifier.fillMaxWidth().padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Say(b.ar, 40); Spacer(Modifier.width(10.dp))
            Column(Modifier.clip(RoundedCornerShape(16.dp)).background(c.wool).padding(12.dp)) {
                Text(b.ar, style = ArStyle, fontSize = 22.sp); Text("${b.tr} · ${b.en}", color = c.mut, fontSize = 13.sp)
            }
        }
    }
    Prompt(q.p)
    if (q.s.isNotEmpty()) Text(q.s, color = c.mut)
    Loc(q.loc, q.rg)
    if (q.lis.isNotEmpty()) Box(Modifier.fillMaxWidth().padding(vertical = 14.dp), contentAlignment = Alignment.Center) { Say(q.lis, 96) }
    if (q.big.isNotEmpty()) {
        if (q.lat) Text(q.big, fontSize = 26.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp).clip(RoundedCornerShape(14.dp)).background(c.wool).padding(14.dp))
        else if (q.gap && q.hint.isNotEmpty() && !run.isTest) Box(Modifier.padding(vertical = 10.dp)) { HintLine(q.big, 30.sp, whole = q.hint != "part") }
        else if (q.gap) Text(buildAnnotatedString {
            val (a, b) = q.big.split("___").let { it[0] to it.getOrElse(1) { "" } }
            append(a); withStyle(SpanStyle(textDecoration = TextDecoration.Underline, color = c.mut)) { append("\u2003\u2003\u2003") }; append(b)
        }, style = ArStyle, fontSize = 30.sp, lineHeight = 52.sp, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(vertical = 10.dp))
        else if (q.hint.isNotEmpty() && !run.isTest) HintLine(q.big, (if (q.ph) 36 else 56).sp, whole = q.hint != "part")
        else Ar(q.big, if (!q.bw) 96 else if (q.ph) 36 else 56)
    }
    Spacer(Modifier.height(8.dp))
    val answered = run.state != "q"
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        q.opts.forEachIndexed { i, o ->
            val isSel = sel == o
            val state = when { !answered -> if (isSel) 1 else 0; o.k == q.ans -> 2; isSel -> 3; else -> 0 }
            val border by animateColorAsState(when (state) { 1 -> c.ink; 2 -> c.ok; 3 -> c.bad; else -> c.line }, label = "b")
            val fill by animateColorAsState(when (state) { 1 -> c.wool; 2 -> c.okBg; 3 -> c.badBg; else -> c.card }, label = "f")
            Row(Modifier.fillMaxWidth().defaultMinSize(minHeight = 60.dp).clip(RoundedCornerShape(14.dp)).background(fill)
                .border(2.dp, border, RoundedCornerShape(14.dp)).clickable(enabled = !answered) { pick(o) }.padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(28.dp).clip(RoundedCornerShape(8.dp)).border(1.5.dp, c.line, RoundedCornerShape(8.dp)), contentAlignment = Alignment.Center) {
                    Text("${i + 1}", color = c.mut, fontSize = 13.sp)
                }
                Spacer(Modifier.width(12.dp))
                Column(Modifier.weight(1f)) {
                    if (o.ar) Text(o.a, style = ArStyle, fontSize = if (o.xl) 40.sp else if (o.sm) 22.sp else 30.sp, lineHeight = if (o.xl) 60.sp else if (o.sm) 36.sp else 46.sp, textAlign = TextAlign.Right, modifier = Modifier.fillMaxWidth())
                    else Text(o.a, fontSize = 17.sp)
                    if (o.b.isNotEmpty()) Text(o.b, color = c.mut, fontSize = 13.sp, textAlign = if (o.ar) TextAlign.Right else TextAlign.Start, modifier = Modifier.fillMaxWidth())
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable private fun BuildCard(q: Q, run: LessonRun, built: MutableList<Int>) {
    val c = LocalHala.current; val answered = run.state != "q"
    Prompt(q.p)
    if (q.big.isNotEmpty()) { if (q.hint.isNotEmpty() && !run.isTest) HintLine(q.big, 32.sp, whole = q.hint != "part") else Ar(q.big, 32) }
    if (q.s.isNotEmpty()) Row(verticalAlignment = Alignment.CenterVertically) { Text(q.s, color = c.mut, modifier = Modifier.weight(1f)); Say(q.say, 40) }
    val dir = if (q.arBuild) LayoutDirection.Rtl else LayoutDirection.Ltr
    @Composable fun Tile(w: String, used: Boolean, onTap: () -> Unit) =
        Box(Modifier.padding(4.dp).clip(RoundedCornerShape(12.dp)).background(if (used) c.line else c.card).border(2.dp, c.line, RoundedCornerShape(12.dp))
            .clickable(enabled = !used && !answered, onClick = onTap).padding(horizontal = 14.dp, vertical = 10.dp)) {
            if (q.arBuild) Text(w, style = ArStyle, fontSize = 22.sp, color = if (used) Color.Transparent else c.ink)
            else Text(w, fontSize = 17.sp, color = if (used) Color.Transparent else c.ink)
        }
    CompositionLocalProvider(LocalLayoutDirection provides dir) {
        FlowRow(Modifier.fillMaxWidth().defaultMinSize(minHeight = 120.dp).padding(vertical = 12.dp)) {
            built.forEachIndexed { j, b -> Tile(q.bank[b], false) { built.removeAt(j) } }
        }
        FlowRow(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center) {
            q.bank.forEachIndexed { j, w -> Tile(w, j in built) { built.add(j); Hala.speaker.stop() } }
        }
    }
}

@Composable private fun MatchCard(q: Q, run: LessonRun, onMiss: () -> Unit, onDone: () -> Unit) {
    val c = LocalHala.current
    val left = remember(q) { q.pairs.indices.shuffled() }; val right = remember(q) { q.pairs.indices.shuffled() }
    val done = remember(q) { mutableStateListOf<Int>() }
    var l by remember(q) { mutableStateOf<Int?>(null) }; var r by remember(q) { mutableStateOf<Int?>(null) }
    var bad by remember(q) { mutableStateOf<Pair<Int, Int>?>(null) }
    LaunchedEffect(bad) { if (bad != null) { delay(450); bad = null } }
    fun tryPair() {
        val a = l ?: return; val b = r ?: return
        if (a == b) { done += a; l = null; r = null; if (done.size == q.pairs.size) onDone() }
        else { bad = a to b; l = null; r = null; onMiss() }
    }
    Prompt("Match the pairs")
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        listOf(true, false).forEach { isL ->
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                (if (isL) left else right).forEach { k ->
                    val isDone = k in done; val on = if (isL) l == k else r == k
                    val isBad = bad?.let { if (isL) it.first == k else it.second == k } == true
                    val border by animateColorAsState(when { isBad -> c.bad; on -> c.ink; isDone -> c.line; else -> c.line }, label = "m")
                    Box(Modifier.fillMaxWidth().height(64.dp).clip(RoundedCornerShape(14.dp)).background(if (isDone || on) c.wool else if (isBad) c.badBg else c.card)
                        .border(2.dp, border, RoundedCornerShape(14.dp)).clickable(enabled = !isDone && run.state == "q") {
                            if (isL) { l = k; Hala.speaker.say(q.sayL.ifEmpty { q.pairs[k].first }) } else r = k; tryPair()
                        }, contentAlignment = Alignment.Center) {
                        val t = if (isL) q.pairs[k].first else q.pairs[k].second
                        val col = if (isDone) c.line else c.ink
                        if (hasAr(t)) Text(t, style = ArStyle, fontSize = 22.sp, color = col, textAlign = TextAlign.Center)
                        else Text(t, fontSize = 15.sp, color = col, textAlign = TextAlign.Center, modifier = Modifier.padding(6.dp))
                    }
                }
            }
        }
    }
}

@Composable private fun Footer(run: LessonRun, q: Q?, canCheck: Boolean, onListenOff: () -> Unit, go: () -> Unit) {
    val c = LocalHala.current
    val st = run.state
    val answered = st == "next" && q?.y != "intro"
    val good = answered && run.right
    val badState = (answered && !run.right) || st == "fail" || (st == "end" && run.end?.pass == false)
    val bg by animateColorAsState(if (badState) c.badBg else if (good) c.okBg else c.bg, tween(160), label = "foot")
    Column(Modifier.fillMaxWidth().background(bg).padding(16.dp)) {
        if (st == "next" && q != null && q.y != "intro") {
            AnimatedVisibility(true, enter = slideInVertically { it / 2 } + fadeIn()) {
                Column(Modifier.padding(bottom = 10.dp)) {
                    if (run.right) Text(run.praise, color = c.ok, fontWeight = FontWeight.Bold, fontSize = 20.sp)
                    else {
                        Text("Not quite", color = c.bad, fontWeight = FontWeight.Bold, fontSize = 20.sp)
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Correct answer: ", color = c.bad)
                            if (hasAr(q.show)) Text(q.show, style = ArStyle, fontSize = 22.sp, color = c.bad) else Text(q.show, color = c.bad, fontWeight = FontWeight.SemiBold)
                        }
                    }
                    q.msa?.let { m -> Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("In MSA: ", color = c.mut, fontSize = 14.sp); Text(m.ar, style = ArStyle, fontSize = 18.sp, color = c.mut); Text("  ${m.tr}", color = c.mut, fontSize = 14.sp)
                    } }
                }
            }
        }
        if (st == "fail") Text("Mafi mushkila. No problem, try again.", color = c.bad, fontWeight = FontWeight.Bold, modifier = Modifier.padding(bottom = 10.dp))
        if (st == "q" && q?.lis?.isNotEmpty() == true) Text("Can't listen now", color = c.acc, fontWeight = FontWeight.SemiBold,
            modifier = Modifier.clickable(onClick = onListenOff).padding(bottom = 10.dp))
        HalaButton(when (st) { "q" -> "Check"; "fail" -> "Try again"; else -> "Continue" }, Modifier.fillMaxWidth(),
            enabled = st != "q" || canCheck, color = if (badState) c.bad else if (good) c.ok else c.red, onClick = go)
    }
}

@Composable private fun EndCard(run: LessonRun) {
    val c = LocalHala.current; val e = run.end ?: return
    var shown by remember { mutableIntStateOf(0) }
    LaunchedEffect(Unit) { repeat(3) { delay(350); shown = it + 1 } }
    Column(Modifier.fillMaxWidth().padding(top = 20.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text(e.title, fontSize = 28.sp, fontWeight = FontWeight.Bold); Text(e.sub, color = c.mut, textAlign = TextAlign.Center)
        if (e.pct >= 0) {
            Text("${e.pct}%", fontSize = 64.sp, fontWeight = FontWeight.Bold, color = if (e.pass) c.ok else c.bad)
            Text("${e.ok} of ${e.of} right · ${Content.shared.pass}% to pass", color = c.mut)
        } else {
            if (run.review == null && run.drill == null) Pattern(run.st.mot.takeIf { it.isNotEmpty() }?.let { "c-$it.png" } ?: "${run.st.id}.png",
                Modifier.fillMaxWidth().height(56.dp).clip(RoundedCornerShape(6.dp)))
            if (run.review == null) Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                repeat(3) { i -> AnimatedVisibility(shown > i, enter = scaleIn(spring(dampingRatio = .45f)) + fadeIn()) { Diamond(i < e.earned, 54.dp) } }
            }
            if (e.rewoven.isNotEmpty()) Rewoven(e.rewoven)
        }
        run.drill?.let { d ->
            val n = Hala.rules.lmOf(d); val lmax = Hala.rules.lmax
            Column(Modifier.widthIn(max = 340.dp).fillMaxWidth().padding(vertical = 6.dp)) {
                Row(Modifier.fillMaxWidth()) {
                    Text(LessonRun.drillName(d) + if (n >= lmax) " mastered" else "", fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                    Text("Level $n of $lmax", color = c.mut, fontSize = 14.sp)
                }
                LmBar(n, large = true, new = e.lvUp)
            }
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            listOf("+${e.gain}" to "XP earned", (if (e.pct >= 0) "${e.ok}/${e.of}" else "${e.accuracy}%") to (if (e.pct >= 0) "Correct" else "Accuracy"), "${e.streak}" to "Day streak").forEach { (b, s) ->
                HCard(Modifier.weight(1f)) { Column(Modifier.fillMaxWidth().padding(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(b, fontSize = 24.sp, fontWeight = FontWeight.Bold); Text(s, color = c.mut, fontSize = 12.sp)
                } }
            }
        }
        Text(e.note, color = c.mut, textAlign = TextAlign.Center)
        if (e.streakNote.isNotEmpty()) Row(verticalAlignment = Alignment.CenterVertically) { Fire(18.dp); Spacer(Modifier.width(6.dp)); Text(e.streakNote, color = c.mut) }
        e.unitDone?.let { Text("Unit ${it.li + 1}, ${it.t}, is fully woven. Its unit test is open.", fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center) }
    }
}
/* the lesson's confetti (src/ui/confetti.js), as on the website: a drill (big when mastered), a perfect run after the
   third diamond lands, a passed test (big for a new level or a jump), every thread re-woven once they have all pulled straight */
@Composable fun EndBurst(run: LessonRun) {
    val e = run.end ?: return
    when {
        run.drill != null -> Burst(e.lvUp == Hala.rules.lmax - 1, 250)
        run.isTest -> if (e.pass) Burst(e.big, 250)
        run.review != null -> if (e.rewoven.size > 1 && e.rewoven.all { it.third }) Burst(false, rwTiming(e.rewoven.size).second)
        e.earned == 3 -> Burst(false, 1700)
    }
}
/* rewoven.js timing: when each thread starts, and when the last has finished */
private fun rwTiming(n: Int): Pair<Long, Long> { val gap = minOf(220L, 1500L / maxOf(1, n)); return gap to 450 + maxOf(0, n - 1) * gap + 750 }

/* the end of a loose-threads review: each word is a loose thread that pulls straight and turns gold, one after another;
   the ones missed stay loose and red, with when they come back */
@Composable private fun Rewoven(rows: List<Triple<String, String, Boolean>>) {
    val (gap, _) = rwTiming(rows.size)
    Column(Modifier.widthIn(max = 520.dp).fillMaxWidth().padding(top = 10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        rows.forEachIndexed { i, (ar, en, ok) -> RwRow(ar, en, ok, 450 + i * gap) }
    }
}
@Composable private fun RwRow(ar: String, en: String, ok: Boolean, d: Long) {
    val c = LocalHala.current
    val rise = remember { androidx.compose.animation.core.Animatable(0f) }
    val pull = remember { androidx.compose.animation.core.Animatable(0f) }
    val gold = remember { androidx.compose.animation.core.Animatable(0f) }
    val drop = remember { androidx.compose.animation.core.Animatable(0f) }
    val nudge = remember { androidx.compose.animation.core.Animatable(0f) }
    LaunchedEffect(Unit) {
        launch { delay(maxOf(0, d - 250)); rise.animateTo(1f, tween(400)) }
        if (ok) {
            launch { delay(d); pull.animateTo(1f, tween(700, easing = androidx.compose.animation.core.CubicBezierEasing(.5f, 0f, .25f, 1f))) }
            launch { delay(d + 250); gold.animateTo(1f, tween(500)) }
            launch { delay(d + 550); drop.animateTo(1f, spring(dampingRatio = .45f, stiffness = 400f)) }
        } else launch { delay(d + 150); nudge.animateTo(1f, tween(450)) }
    }
    val border = androidx.compose.ui.graphics.lerp(c.line, c.gold, gold.value)
    Row(Modifier.fillMaxWidth().graphicsLayer { alpha = rise.value; translationY = (1 - rise.value) * 12.dp.toPx() }
        .clip(RoundedCornerShape(10.dp)).background(c.card).border(1.5.dp, border, RoundedCornerShape(10.dp)).padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.width(118.dp)) {
            Text(ar, style = ArStyle, fontSize = 20.sp, maxLines = 1, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis)
            Text(en, color = c.mut, fontSize = 12.5.sp, maxLines = 1, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis)
        }
        Spacer(Modifier.width(12.dp))
        /* the thread: a wave that flattens as it is pulled straight */
        val col = if (ok) androidx.compose.ui.graphics.lerp(c.mut, c.gold, gold.value) else c.bad
        val nx = nudge.value.let { t -> when { t <= 0f || t >= 1f -> 0f; t < .25f -> -6 * t / .25f; t < .5f -> -6 + 11 * (t - .25f) / .25f; t < .75f -> 5 - 8 * (t - .5f) / .25f; else -> -3 + 3 * (t - .75f) / .25f } }
        androidx.compose.foundation.Canvas(Modifier.weight(1f).height(24.dp).graphicsLayer { translationX = nx.dp.toPx() }) {
            val k = size.width / 200f; val sy = size.height / 24f; val a = 1 - pull.value
            fun y(v: Float) = (12 + (v - 12) * a) * sy
            val p = androidx.compose.ui.graphics.Path().apply {
                moveTo(0f, y(12f))
                cubicTo(22 * k, y(-2f), 44 * k, y(26f), 66 * k, y(12f))
                cubicTo(88 * k, y(-2f), 110 * k, y(-2f), 132 * k, y(12f))   /* S 110 -2, 132 12: first control mirrors (88, -2) */
                cubicTo(154 * k, y(26f), 178 * k, y(26f), 200 * k, y(12f))
            }
            drawPath(p, col, style = androidx.compose.ui.graphics.drawscope.Stroke(3.dp.toPx(), cap = androidx.compose.ui.graphics.StrokeCap.Round))
        }
        Spacer(Modifier.width(12.dp))
        Box(Modifier.width(40.dp), contentAlignment = Alignment.CenterEnd) {
            if (ok) Box(Modifier.graphicsLayer { val t = drop.value; alpha = t.coerceIn(0f, 1f); translationY = (1 - t) * -26.dp.toPx()
                scaleX = .4f + .6f * t; scaleY = scaleX; rotationZ = -45f * (1 - t) }) { Diamond(true, 24.dp) }
            else Text("2 days", color = c.mut, fontSize = 12.sp, maxLines = 1)
        }
    }
}

@Composable private fun FailCard() {
    val c = LocalHala.current
    Column(Modifier.fillMaxWidth().padding(top = 40.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("Out of lives", fontSize = 28.sp, fontWeight = FontWeight.Bold)
        Row { repeat(5) { Diamond(false, 30.dp) } }
        Text("No problem. Every mistake teaches you something. Try the stage again; you keep nothing you have not finished.", color = c.mut, textAlign = TextAlign.Center)
    }
}

/* Report a problem (src/lessons/report.js): what kind, a note, sent for the admin; the lesson stays where it is */
@OptIn(androidx.compose.material3.ExperimentalMaterial3Api::class)
@Composable private fun ReportSheet(run: LessonRun, picked: String, close: () -> Unit, sent: () -> Unit) {
    val c = LocalHala.current; val scope = androidx.compose.runtime.rememberCoroutineScope()
    var kind by remember { mutableStateOf(com.learnkhaleeji.hala.lessons.Report.KINDS[0].first) }
    var note by remember { mutableStateOf("") }; var msg by remember { mutableStateOf("") }; var err by remember { mutableStateOf(false) }; var busy by remember { mutableStateOf(false) }
    androidx.compose.material3.ModalBottomSheet(onDismissRequest = close, containerColor = c.bg,
        sheetState = androidx.compose.material3.rememberModalBottomSheetState(skipPartiallyExpanded = true)) {
        Column(Modifier.verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).padding(bottom = 28.dp)) {
            Text("Report a problem", fontSize = 22.sp, fontWeight = FontWeight.Bold)
            Text("Tell us what went wrong with this question. Your lesson stays where it is.", color = c.mut, modifier = Modifier.padding(top = 6.dp, bottom = 12.dp))
            com.learnkhaleeji.hala.lessons.Report.KINDS.forEach { (k, t) -> val on = kind == k
                Row(Modifier.padding(bottom = 8.dp).fillMaxWidth().clip(RoundedCornerShape(8.dp)).background(if (on) c.wool else c.bg)
                    .border(1.5.dp, if (on) c.ink else c.line, RoundedCornerShape(8.dp)).clickable { kind = k }.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                    androidx.compose.material3.RadioButton(on, { kind = k }, Modifier.size(20.dp), colors = androidx.compose.material3.RadioButtonDefaults.colors(selectedColor = c.red))
                    Spacer(Modifier.width(10.dp)); Text(t)
                }
            }
            Text("Details (optional)", color = c.mut, modifier = Modifier.padding(top = 12.dp, bottom = 4.dp))
            androidx.compose.material3.OutlinedTextField(note, { note = it.take(1000) }, Modifier.fillMaxWidth().defaultMinSize(minHeight = 84.dp), shape = RoundedCornerShape(8.dp),
                colors = androidx.compose.material3.OutlinedTextFieldDefaults.colors(focusedBorderColor = c.ink, unfocusedBorderColor = c.line, cursorColor = c.ink))
            if (msg.isNotEmpty()) Text(msg, color = if (err) c.bad else c.mut, fontSize = 14.sp, modifier = Modifier.padding(top = 10.dp))
            Row(Modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                HalaButton("Cancel", Modifier.weight(1f), ghost = true, onClick = close)
                HalaButton("Send report", Modifier.weight(1f), enabled = !busy) {
                    if (Hala.auth == null) { msg = "Thanks. Reports are only sent when accounts are set up."; err = false; return@HalaButton }
                    busy = true; msg = "Sending…"; err = false
                    scope.launch {
                        try { com.learnkhaleeji.hala.lessons.Report.send(run, kind, note, picked); sent(); msg = "Thanks, your report was sent."; delay(1200); close() }
                        catch (e: Exception) { busy = false; msg = "Could not send the report. Check your connection and try again."; err = true }
                    }
                }
            }
        }
    }
}
@Composable private fun FlagIcon(size: androidx.compose.ui.unit.Dp, color: Color) = androidx.compose.foundation.Canvas(Modifier.size(size)) {
    svg(24f, "M5 21V4M5 4h11l-2 4 2 4H5", stroke = color, width = 2f)
}

package com.learnkhaleeji.hala.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.learnkhaleeji.hala.Admin
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.lessons.Report
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit
import java.util.Locale

/* The admin tab (profile.js, for the admin only): special days coming up, totals from everyone's progress, and the
   problem reports from lessons. Loaded once, then again only with Refresh: each load reads one document per learner. */
private object AdminState {
    var data by mutableStateOf<Totals?>(null); var err by mutableStateOf(""); var reps by mutableStateOf<List<Admin.Rep>?>(null); var repErr by mutableStateOf(false)
    class Totals(val t: Admin.Stats, val w: Map<String, Int>, val a: Admin.Asks, val j: Admin.Joins, val o: List<Admin.Source>)
}

@Composable fun AdminTab() {
    val c = LocalHala.current; val scope = rememberCoroutineScope(); val s = AdminState
    suspend fun load() {
        s.err = ""
        try {
            val d = Admin.data()
            val t = Admin.stats(d.states)
            s.data = AdminState.Totals(t, Admin.wantTally(d.votes), Admin.askTally(d.asks), Admin.joinTally(d.made), Admin.sourceTally(d.visits, d.signups))
            runCatching { Admin.noteMilestone(t.n) }
        } catch (e: Exception) { s.err = "Couldn’t load the totals. Check that the latest firestore.rules are published." }
        try { s.reps = Admin.reports(); s.repErr = false } catch (e: Exception) { android.util.Log.w("HalaAdmin", "reports", e); s.repErr = true }
    }
    LaunchedEffect(Unit) { if (s.data == null) load() }
    /* on a phone the special days come last, under the totals and reports */
    Column(Modifier.padding(top = 30.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("Admin", fontSize = 20.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            HalaButton("Refresh", ghost = true, small = true) { s.data = null; s.reps = null; scope.launch { load() } }
        }
        Text("How far learners get, live from everyone’s saved progress, and the problems they report. Only you see this.", color = c.mut, fontSize = 14.sp,
            modifier = Modifier.padding(top = 4.dp, bottom = 14.dp))
        val d = s.data
        when {
            s.err.isNotEmpty() -> Meta2(s.err)
            d == null -> Meta2("Loading…")
            else -> Totals(d)
        }
        Reports()
    }
    ComingUp()
}

@Composable private fun Totals(d: AdminState.Totals) {
    val c = LocalHala.current; val t = d.t; val j = d.j; val a = d.a
    fun pc(n: Int) = if (t.n > 0) Math.round(n * 100f / t.n) else 0
    /* the tiles */
    listOf(
        Triple("${t.n}", "Learners", if (j.total > 0) "+${j.today} today · +${j.week} this week" else ""),
        Triple("${t.started}", "Started", "${pc(t.started)}% finished a band"),
        Triple("${t.active1}", "Active today", "or yesterday"), Triple("${t.active7}", "Active this week", ""),
        Triple("${t.medXP}", "Median XP", "highest ${t.maxXP}"), Triple("${t.medBands}", "Median bands", "of ${t.bandsTotal}"),
    ).chunked(2).forEach { row ->
        Row(Modifier.padding(bottom = 10.dp).height(androidx.compose.foundation.layout.IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            row.forEach { (b, l, sub) -> val up = l == "Learners"
                Column(Modifier.weight(1f).fillMaxHeight().border(1.5.dp, c.line, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 10.dp)) {
                    Text(b, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    Text(l, color = c.mut, fontSize = 13.sp)
                    if (sub.isNotEmpty()) Text(sub, color = if (up) c.ok else c.mut, fontSize = 13.sp, fontWeight = if (up) FontWeight.SemiBold else FontWeight.Normal)
                }
            }
        }
    }
    /* new learners, the last two weeks */
    H3("New learners"); Meta2("Accounts made each day, the last two weeks. Yesterday +${j.yesterday} · last 30 days +${j.month}.")
    val top = maxOf(1, j.days.maxOf { it.n })
    Row(Modifier.fillMaxWidth().height(124.dp).padding(vertical = 6.dp), horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.Bottom) {
        j.days.forEachIndexed { i, x ->
            Column(Modifier.weight(1f).fillMaxHeight(), horizontalAlignment = Alignment.CenterHorizontally) {
                /* the bars share one baseline: each column's bar area is the same height, the label row under it */
                Column(Modifier.weight(1f).fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Bottom) {
                    if (x.n > 0) Text("${x.n}", fontSize = 12.sp, fontWeight = FontWeight.Bold, lineHeight = 12.sp, maxLines = 1, softWrap = false,
                        modifier = Modifier.wrapContentWidth(unbounded = true))
                    Box(Modifier.padding(top = 3.dp).fillMaxWidth().height(maxOf(2f, 64f * x.n / top).dp).clip(RoundedCornerShape(topStart = 3.dp, topEnd = 3.dp)).background(c.gold))
                }
                /* "Today" is wider than its bar: it spills evenly past both sides of its column */
                val last = i == j.days.size - 1
                Text(if (last) "Today" else "${x.d.dayOfMonth}", fontSize = if (last) 10.sp else 11.sp, color = c.mut, maxLines = 1, softWrap = false,
                    modifier = Modifier.padding(top = 3.dp).wrapContentWidth(unbounded = true))
            }
        }
    }
    H3("Where learners come from")
    Meta2("Visits from a tagged link, like the QR on the printed cards, and the accounts made in that visit. Counted by Hala itself, so people who decline cookies count too; counted from when this was added.")
    if (d.o.isEmpty()) Meta2("Nobody has come from a tagged link yet.")
    else Column(Modifier.padding(top = 8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Row { Spacer(Modifier.weight(1f)); Text("Visits", Modifier.width(64.dp), color = c.mut, fontSize = 12.sp, textAlign = androidx.compose.ui.text.style.TextAlign.End)
            Text("Sign-ups", Modifier.width(64.dp), color = c.mut, fontSize = 12.sp, textAlign = androidx.compose.ui.text.style.TextAlign.End) }
        d.o.forEach { o -> Row {
            Text(Admin.sourceName(o.src), Modifier.weight(1f), fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text("${o.visits}", Modifier.width(64.dp), fontWeight = FontWeight.Bold, fontSize = 14.sp, textAlign = androidx.compose.ui.text.style.TextAlign.End)
            Text("${o.signups}", Modifier.width(64.dp), fontWeight = FontWeight.Bold, fontSize = 14.sp, textAlign = androidx.compose.ui.text.style.TextAlign.End)
        } }
    }
    H3("Where learners are"); Meta2("Each learner’s furthest finished band, by unit.")
    if (t.furthest.isEmpty()) Meta2("Nobody has finished a band yet.")
    else { val fmax = maxOf(1, t.furthest.maxOf { it.n }); Rows(t.furthest.map { (if (it.lv.isNotEmpty()) it.lv + " · " else "") + it.t to it.n }, fmax) }
    H3("Units"); Meta2("Started, wove every band, passed the test. Open a unit to see each band.")
    Column(Modifier.padding(top = 8.dp).fillMaxWidth().clip(RoundedCornerShape(12.dp)).border(1.5.dp, c.line, RoundedCornerShape(12.dp))) {
        t.units.forEachIndexed { i, u -> Fold(i > 0, "${u.lv} · ${u.t}", listOf(u.started, u.woven, u.test).map { "$it" }) { Rows(u.bands.map { it.n to it.done }, t.n) } }
        Fold(true, "Around the Gulf (side trips)", listOf("${t.sideStarted}", "", "")) { Rows(t.side.map { it.n to it.done }, t.n) }
    }
    H3("Waiting for"); Meta2("Learners who tapped Soon on a level.")
    val soon = Content.shared.levels.filter { l -> com.learnkhaleeji.hala.Hala.course.units.none { it.lv == l.id } }
    Rows(soon.map { "${it.id} · ${it.nm}" to (d.w[it.id] ?: 0) }, t.n)
    H3("Home screen and phone apps")
    Meta2("Counted from now on: earlier taps are only in Firebase Analytics. Taps on iPhone can’t be counted, since Safari has no Add button.")
    Rows(listOf("Tapped Add" to a.tapped, "Then added it" to a.accepted, "Then cancelled" to a.dismissed, "Opened Hala from the home screen" to a.home,
        "Asked for an iPhone app" to a.ios, "Asked for an Android app" to a.android, "Asked for either" to a.either), t.n)
    /* the website writes these as one paragraph; on a phone they read better as rows */
    H3("Settings")
    val dn = Content.shared.dialects; val vs = Content.shared.voices
    Sub("Dialect"); Rows(t.dialects.map { (k, n) -> (dn[k]?.nm ?: k) to n } + listOf("Not chosen yet" to t.noDialect, "Learning a second dialect" to t.twoDialects), t.n)
    Sub("Voice"); Rows(t.voices.map { (k, n) -> val (cc, sx) = (k.split("-") + "").let { it[0] to it[1] }
        val who = vs[cc]?.let { if (sx == "f") it.f else it.m }
        (if (who != null) "$who, ${dn[cc]?.nm ?: cc} ${if (sx == "f") "woman" else "man"}" else k) to n }, t.n)
    Sub("Daily goal"); Rows(t.goals, t.n)
    Sub("Habits"); Rows(listOf("Streaks of 3+ days" to t.streak3), t.n)
    Row(Modifier.padding(top = 6.dp)) { Text("Loose threads waiting, median", Modifier.weight(1f), fontSize = 14.sp); Text("${t.looseMed}", fontWeight = FontWeight.Bold, fontSize = 14.sp) }
}
@Composable private fun Sub(t: String) = Text(t.uppercase(), color = LocalHala.current.mut, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, letterSpacing = .6.sp,
    modifier = Modifier.padding(top = 12.dp))
/* label, a bar, the number */
@Composable private fun Rows(rows: List<Pair<String, Int>>, of: Int) {
    val c = LocalHala.current
    Column(Modifier.padding(top = 8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        rows.forEach { (l, n) -> Row(verticalAlignment = Alignment.CenterVertically) {
            Text(l, Modifier.weight(1.4f), fontSize = 14.sp, lineHeight = 18.sp); Spacer(Modifier.width(10.dp))
            Box(Modifier.weight(1f).height(8.dp).clip(RoundedCornerShape(4.dp)).background(c.line)) {
                if (of > 0 && n > 0) Box(Modifier.fillMaxWidth(maxOf(.02f, minOf(1f, n.toFloat() / of))).fillMaxHeight().clip(RoundedCornerShape(4.dp)).background(c.gold))
            }
            Text("$n", Modifier.width(34.dp), fontWeight = FontWeight.Bold, fontSize = 14.sp, textAlign = androidx.compose.ui.text.style.TextAlign.End)
        } }
    }
}
@Composable private fun Fold(line: Boolean, title: String, nums: List<String>, content: @Composable () -> Unit) {
    val c = LocalHala.current; var open by remember { mutableStateOf(false) }
    if (line) Box(Modifier.fillMaxWidth().height(1.dp).background(c.line))
    Row(Modifier.fillMaxWidth().background(if (open) c.wool else Color.Transparent).clickable { open = !open }.padding(horizontal = 12.dp, vertical = 9.dp)) {
        Text(title, Modifier.weight(1f), fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
        nums.forEach { Text(it, Modifier.width(40.dp), fontSize = 14.sp, textAlign = androidx.compose.ui.text.style.TextAlign.End) }
    }
    if (open) Box(Modifier.padding(start = 12.dp, end = 12.dp, bottom = 12.dp)) { content() }
}

/* problem reports, newest first; learners type the notes, so they are shown only as text */
@Composable private fun Reports() {
    val c = LocalHala.current; val scope = rememberCoroutineScope(); val s = AdminState
    val kinds = Report.KINDS.toMap(); val fmt = DateTimeFormatter.ofPattern("d MMM, HH:mm", Locale.UK)
    Column(Modifier.padding(top = 8.dp)) {
        if (s.repErr) { H3("Problem reports"); Meta2("Couldn’t load the reports. Check that the latest firestore.rules are published."); return }
        val reps = s.reps ?: return
        Row(verticalAlignment = Alignment.Bottom) { H3("Problem reports"); Text(" (${reps.size}${if (reps.size >= 50) "+" else ""})", color = c.mut, fontSize = 14.sp) }
        Meta2("Newest first. Tap Done once you have dealt with one; it is deleted, and a learner who was signed in gets a “Fixed, thank you!” card next time they open Hala.")
        if (reps.isEmpty()) { Meta2("No reports. All clear."); return }
        Column(Modifier.padding(top = 8.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            reps.forEach { r ->
                var busy by remember(r.id) { mutableStateOf(false) }; var label by remember(r.id) { mutableStateOf("Done") }
                Column(Modifier.fillMaxWidth().border(1.5.dp, c.line, RoundedCornerShape(12.dp)).padding(horizontal = 14.dp, vertical = 12.dp)) {
                    Row(Modifier.padding(bottom = 6.dp)) {
                        Text(kinds[r.kind] ?: r.kind, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                        Text((r.at?.let { fmt.format(it.toInstant().atZone(ZoneId.systemDefault())) } ?: "") + if (r.uid.isEmpty()) " · not signed in" else "", color = c.mut, fontSize = 13.sp)
                    }
                    if (r.note.isNotEmpty()) Text("“${r.note}”", fontStyle = FontStyle.Italic, modifier = Modifier.padding(bottom = 8.dp))
                    listOf("Lesson" to r.lesson, "Question" to r.question, "Right answer" to r.answer, "They picked" to r.picked).filter { it.first != "They picked" || it.second.isNotEmpty() }
                        .forEach { (k, v) -> Row(Modifier.padding(bottom = 3.dp)) { Text(k, Modifier.width(112.dp), color = c.mut, fontSize = 14.sp); Text(v, Modifier.weight(1f), fontSize = 14.sp) } }
                    HalaButton(label, Modifier.padding(top = 8.dp), ghost = true, small = true, enabled = !busy) {
                        busy = true
                        scope.launch {
                            try { Admin.reportDone(r); s.reps = s.reps?.filter { it.id != r.id } }
                            catch (e: Exception) { busy = false; label = "Couldn’t delete, try again" }
                        }
                    }
                }
            }
        }
    }
}

/* ---- "Coming up" (src/ui/gulfdays.js): the next year's special days in the Gulf, soonest first, for posts ---- */
private class Ev(val start: LocalDate, val end: LocalDate, val name: String, val c: List<String>, val idea: String, val est: Boolean)
private fun upcoming(): List<Ev> {
    val t0 = LocalDate.now(); val from = t0.minusDays(1); val to = t0.plusDays(370); val out = ArrayList<Ev>()
    fun add(s: LocalDate, e: LocalDate, g: com.learnkhaleeji.hala.data.GulfDay, est: Boolean) { if (!e.isBefore(t0) && !s.isAfter(to)) out += Ev(s, e, g.name, g.c, g.idea, est) }
    val gulf = Content.shared.gulf
    for (y in listOf(t0.year, t0.year + 1)) for (g in gulf.yearly) runCatching { val s = LocalDate.of(y, g.m, g.d); add(s, s.plusDays((g.len - 1).toLong()), g, false) }
    for (g in gulf.events) runCatching { add(LocalDate.parse(g.from), LocalDate.parse(g.to), g, false) }
    /* Islamic dates: walk the days ahead through the Umm al-Qura calendar */
    runCatching {
        val want = gulf.hijri.associateBy { "${it.m}-${it.d}" }
        val cal = android.icu.util.IslamicCalendar().apply { calculationType = android.icu.util.IslamicCalendar.CalculationType.ISLAMIC_UMALQURA }
        var d = from
        while (!d.isAfter(to)) {
            cal.timeInMillis = d.atTime(12, 0).atZone(ZoneId.systemDefault()).toInstant().toEpochMilli()
            want["${cal.get(android.icu.util.Calendar.MONTH) + 1}-${cal.get(android.icu.util.Calendar.DAY_OF_MONTH)}"]?.let { add(d, d, it, true) }
            d = d.plusDays(1)
        }
    }
    return out.sortedWith(compareBy<Ev> { it.start }.thenBy { it.name })
}
@Composable private fun ComingUp() {
    val c = LocalHala.current; val list = remember { upcoming() }; var all by remember { mutableStateOf(false) }
    val t0 = LocalDate.now(); val dm = DateTimeFormatter.ofPattern("d MMM", Locale.UK)
    Column(Modifier.padding(top = 30.dp)) {
        Text("Coming up", fontSize = 20.sp, fontWeight = FontWeight.SemiBold)
        Text("Special days in the Gulf, for posts and reels. Post a day or two before. Dates marked ≈ follow the moon and can move by a day.",
            color = c.mut, fontSize = 14.sp, modifier = Modifier.padding(top = 4.dp, bottom = 14.dp))
        if (list.isEmpty()) { Meta2("Nothing in the next year."); return }
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            (if (all) list else list.take(8)).forEach { e ->
                val now = !e.start.isAfter(t0) && !e.end.isBefore(t0); val n = ChronoUnit.DAYS.between(t0, e.start); val soon = !now && n <= 7
                Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(if (now) c.wool else c.card)
                    .border(1.5.dp, if (now) c.red else if (soon) c.gold else c.line, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 10.dp)) {
                    Column(Modifier.width(46.dp).clip(RoundedCornerShape(8.dp)).background(if (now) c.red else c.wool).padding(top = 5.dp, bottom = 4.dp),
                        horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("${e.start.dayOfMonth}", fontSize = 20.sp, fontWeight = FontWeight.Bold, lineHeight = 20.sp, color = if (now) Color.White else c.ink)
                        Text(e.start.format(DateTimeFormatter.ofPattern("MMM", Locale.UK)).uppercase(), fontSize = 12.sp, letterSpacing = .7.sp, color = (if (now) Color.White else c.ink).copy(alpha = .8f))
                    }
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(e.name, fontSize = 15.sp, fontWeight = FontWeight.Bold, lineHeight = 19.sp)
                        @OptIn(androidx.compose.foundation.layout.ExperimentalLayoutApi::class)
                        androidx.compose.foundation.layout.FlowRow(Modifier.padding(top = 3.dp), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.Center) {
                            val w = if (now) "Today" else if (n == 1L) "Tomorrow" else if (n < 14) "In $n days" else if (n < 60) "In ${Math.round(n / 7.0)} weeks" else "In ${Math.round(n / 30.4)} months"
                            Text(w, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = if (now) c.acc else c.ink)
                            if ("all" in e.c) Text("All Gulf", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = c.mut)
                            else e.c.forEach { k -> Flag(k, Modifier.padding(top = 1.dp).size(21.dp, 14.dp).clip(RoundedCornerShape(2.dp)).border(1.dp, c.line, RoundedCornerShape(2.dp))) }
                            if (e.end != e.start) Text("${e.start.format(dm)} to ${e.end.format(dm)}", fontSize = 12.sp, color = c.mut)
                            if (e.est) Text("≈ moon", fontSize = 12.sp, color = c.mut)
                        }
                        Text(e.idea, color = c.mut, fontSize = 13.sp, lineHeight = 18.sp, modifier = Modifier.padding(top = 4.dp))
                    }
                }
            }
        }
        if (list.size > 8) HalaButton(if (all) "Show fewer" else "Show the whole year (${list.size})", Modifier.fillMaxWidth().padding(top = 10.dp), ghost = true, small = true) { all = !all }
    }
}

@Composable private fun H3(t: String) = Text(t, fontSize = 17.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 18.dp, bottom = 2.dp))
@Composable private fun Meta2(t: String) = Text(t, color = LocalHala.current.mut, fontSize = 14.sp, lineHeight = 20.sp)

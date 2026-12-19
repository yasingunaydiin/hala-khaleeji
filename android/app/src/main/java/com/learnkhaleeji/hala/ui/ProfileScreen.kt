package com.learnkhaleeji.hala.ui

import android.graphics.BitmapFactory
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.horizontalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ColorMatrix
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.learnkhaleeji.hala.Account
import com.learnkhaleeji.hala.Admin
import com.learnkhaleeji.hala.Hala
import com.learnkhaleeji.hala.core.Mj
import com.learnkhaleeji.hala.core.Prefs
import com.learnkhaleeji.hala.core.Rules
import com.learnkhaleeji.hala.data.Band
import com.learnkhaleeji.hala.data.Content
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

/* The profile (src/ui/profile.js): header, then three tabs. Progress: stats, the rug a level at a time, landmarks and
   the weaving circle. Settings: daily goal, dialect, voice, look and sound. Account: name, email, password, reset and delete. */

private sealed interface PSheet
private data object HeaderPick : PSheet
private data object PwSheet : PSheet
private data object MailSheet : PSheet
private data object DelSheet : PSheet
private data class Note(val title: String, val text: String) : PSheet
private data class FriendSheet(val f: Account.Friend) : PSheet

private fun bandFile(b: Band) = if (b.mot.isNotEmpty()) "c-${b.mot}.png" else "${b.id}.png"
private val edgeOf = { c: HalaColors -> if (c.dark) Color(0xFF3A2C25) else Color(0xFF1D1512) }

@OptIn(ExperimentalMaterial3Api::class)
@Composable fun ProfileScreen() {
    val c = LocalHala.current
    @Suppress("UNUSED_VARIABLE") val v = Hala.version
    var ptab by rememberSaveable { mutableStateOf("prog") }
    var sheet by remember { mutableStateOf<PSheet?>(null) }
    val r = Hala.rules
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState())) {
        Hero(r) { sheet = HeaderPick }
        /* the tabs */
        val tabs = listOf("prog" to "Progress", "set" to "Settings", "acc" to "Account") + if (Admin.isAdmin(Hala.me?.uid)) listOf("adm" to "Admin") else emptyList()
        val even = tabs.size > 3   /* four tabs share the width so all of them fit on a phone */
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp).drawBehind {
            drawLine(c.line, Offset(0f, size.height - 1.dp.toPx()), Offset(size.width, size.height - 1.dp.toPx()), 2.dp.toPx())
        }) {
            tabs.forEach { (k, n) -> val on = ptab == k
                Box((if (even) Modifier.weight(1f) else Modifier).clickable { ptab = k }.drawBehind {
                    if (on) drawLine(c.acc, Offset(0f, size.height - 1.5.dp.toPx()), Offset(size.width, size.height - 1.5.dp.toPx()), 3.dp.toPx())
                }.padding(horizontal = if (even) 2.dp else 18.dp, vertical = 12.dp), contentAlignment = Alignment.Center) {
                    Text(n, fontWeight = FontWeight.SemiBold, color = if (on) c.ink else c.mut, maxLines = 1, softWrap = false)
                }
            }
        }
        Column(Modifier.fillMaxWidth().padding(horizontal = 16.dp).padding(bottom = 40.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Column(Modifier.widthIn(max = 640.dp).fillMaxWidth()) {
                when (ptab) {
                    "prog" -> ProgressTab(r) { sheet = FriendSheet(it) }
                    "set" -> SettingsTab(r)
                    "adm" -> if (Admin.isAdmin(Hala.me?.uid)) AdminTab()
                    else -> AccountTab(open = { sheet = it })
                }
                /* the privacy policy and how to delete an account, on the website (tools/legal.js) */
                if (ptab == "set" || ptab == "acc") {
                    val ctx = LocalContext.current
                    Row(Modifier.fillMaxWidth().padding(top = 24.dp), horizontalArrangement = Arrangement.Center) {
                        listOf("Privacy policy" to "privacy", "Delete your account" to "delete-account").forEachIndexed { i, (t, p) ->
                            if (i > 0) Text(" · ", color = c.mut, fontSize = 13.sp)
                            Text(t, color = c.mut, fontSize = 13.sp, textDecoration = TextDecoration.Underline,
                                modifier = Modifier.clickable { ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://learnkhaleeji.com/$p/"))) })
                        }
                    }
                }
            }
        }
    }
    sheet?.let { s ->
        ModalBottomSheet(onDismissRequest = { sheet = null }, sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true), containerColor = c.bg) {
            Column(Modifier.verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).padding(bottom = 28.dp)) {
                when (s) {
                    HeaderPick -> HeaderSheet(r) { sheet = null }
                    PwSheet -> PasswordSheet({ sheet = null }) { t, x -> sheet = Note(t, x) }
                    MailSheet -> EmailSheet({ sheet = null }) { t, x -> sheet = Note(t, x) }
                    DelSheet -> DeleteSheet({ sheet = null }) { t, x -> sheet = Note(t, x) }
                    is Note -> { Text(s.title, fontSize = 22.sp, fontWeight = FontWeight.Bold); Meta(s.text)
                        HalaButton("Done", Modifier.fillMaxWidth().padding(top = 16.dp)) { sheet = null } }
                    is FriendSheet -> FriendCard(s.f) { sheet = null }
                }
            }
        }
    }
}

/* ---------- header: the chosen (or latest) band, the sadu stripe, the avatar and name ---------- */
@Composable private fun Hero(r: Rules, pick: () -> Unit) {
    val c = LocalHala.current; val me = Hala.me
    val last = r.hdrStage(); val edge = edgeOf(c)
    Column(Modifier.fillMaxWidth().background(c.wool)) {
        Box(Modifier.fillMaxWidth().height(120.dp).background(edge).padding(horizontal = 10.dp)) {
            if (last != null) Pattern(bandFile(last), Modifier.fillMaxSize()) else Warp(Modifier.fillMaxSize(), 9.dp)
            if (me != null) Row(Modifier.align(Alignment.TopEnd).padding(10.dp).clip(RoundedCornerShape(8.dp)).background(Color(0xC7140C08))
                .border(1.dp, Color.White.copy(alpha = .25f), RoundedCornerShape(8.dp)).clickable(onClick = pick).padding(horizontal = 12.dp, vertical = 9.dp),
                verticalAlignment = Alignment.CenterVertically) {
                PenIcon(16.dp, c.cream); Spacer(Modifier.width(6.dp)); Text("Header", color = c.cream, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            }
        }
        Sadu()
        Column(Modifier.padding(start = 18.dp, end = 18.dp, bottom = 18.dp)) {
            Avatar(88.dp, Modifier.pullUp(44.dp).border(5.dp, c.bg, CircleShape), ring = 3.dp)
            Column(Modifier.padding(top = 10.dp)) {
                Text("هلا والله", style = ArStyle, color = c.acc, fontSize = 18.sp)
                Text(Hala.myName(), fontSize = 28.sp, fontWeight = FontWeight.Bold, lineHeight = 31.sp)
                val since = me?.metadata?.creationTimestamp?.let {
                    "Weaving since " + DateTimeFormatter.ofPattern("MMMM yyyy", Locale.UK).format(Instant.ofEpochMilli(it).atZone(ZoneId.systemDefault()))
                }
                val sub = listOfNotNull(me?.email?.takeIf { it.isNotEmpty() }, since).joinToString(" · ")
                if (sub.isNotEmpty()) Text(sub, color = c.mut, fontSize = 14.sp, modifier = Modifier.padding(top = 4.dp))
            }
        }
    }
}

/* the learner's Google photo, or the first letter of their name on red, in a gold ring */
private val photoCache = HashMap<String, ImageBitmap?>()
@Composable fun Avatar(size: Dp, modifier: Modifier = Modifier, ring: Dp = 2.dp) {
    val c = LocalHala.current; val url = Hala.me?.photoUrl?.toString()
    var img by remember(url) { mutableStateOf(url?.let { photoCache[it] }) }
    LaunchedEffect(url) {
        if (url != null && img == null && !photoCache.containsKey(url)) img = withContext(Dispatchers.IO) {
            runCatching { java.net.URL(url).openStream().use { BitmapFactory.decodeStream(it) }?.asImageBitmap() }.getOrNull()
        }.also { photoCache[url] = it }
    }
    Box(modifier.size(size).border(ring, c.gold, CircleShape).padding(ring).clip(CircleShape).background(c.red), contentAlignment = Alignment.Center) {
        val i = img
        if (i != null) Image(i, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        else Text(Hala.myName().take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold, fontSize = (size.value * .44f).sp)
    }
}

/* the bare warp threads of a band not yet woven */
@Composable fun Warp(modifier: Modifier, every: Dp = 7.dp, w: Dp = 2.dp) {
    val c = LocalHala.current
    Canvas(modifier.background(c.wool)) {
        val step = every.toPx(); var x = 0f
        while (x < size.width) { drawRect(c.warp, Offset(x, 0f), androidx.compose.ui.geometry.Size(w.toPx(), size.height)); x += step }
    }
}
/* the loose threads under a rug, fading out */
@Composable private fun Fringe() {
    val c = LocalHala.current
    Canvas(Modifier.fillMaxWidth().padding(horizontal = 10.dp).height(30.dp)) {
        val step = 10.dp.toPx(); var x = 0f
        val b = Brush.verticalGradient(0f to c.warp, .3f to c.warp, 1f to c.warp.copy(alpha = 0f))
        while (x < size.width) { drawRect(b, Offset(x, 0f), androidx.compose.ui.geometry.Size(3.dp.toPx(), size.height)); x += step }
    }
}
@Composable private fun PenIcon(size: Dp, color: Color) = Canvas(Modifier.size(size)) {
    svg(24f, "M4 20h4L19 9l-4-4L4 16zM14 6l4 4", stroke = color, width = 2.2f)
}

/* ---------- Progress ---------- */
@Composable private fun ProgressTab(r: Rules, openFriend: (Account.Friend) -> Unit) {
    val c = LocalHala.current; val s = Hala.store.s; val flat = r.course.flat
    val doneN = flat.count { r.isDone(it) }; val dia = flat.sumOf { r.stars(it) }; val ln = r.learned().size; val sk = r.streakNow()
    Column(Modifier.padding(top = 20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            StatTile(Modifier.weight(1f), Color(0xFFE9A21B), { StarIcon(24.dp) }, Mj.n(s["xp"]).toInt(), 0, "Total XP")
            StatTile(Modifier.weight(1f), Color(0xFFE8590C), { Fire(24.dp) }, sk, 0, if (sk == 1) "Day streak" else "Days in a row")
        }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            StatTile(Modifier.weight(1f), c.red, { Diamond(true, 22.dp, c.red) }, doneN, flat.size, "Bands woven")
            StatTile(Modifier.weight(1f), c.teal, { Text("ع", style = ArStyle, fontSize = 20.sp, color = if (c.dark) Color(0xFF62D0D8) else c.teal) }, ln, 28, "Letters learned")
        }
    }
    /* the rug, a level at a time: the learner's current level first */
    var rugLv by rememberSaveable(Hala.store.dial) { mutableStateOf<String?>(null) }
    val lv = rugLv ?: r.curLevel()
    Sec(if (Hala.store.dialChosen) "Your ${Content.shared.dialects[Hala.store.dial]?.nm} rug" else "Your rug",
        "$dia of ${flat.size * 3} diamonds earned. Every band you finish is woven in here.") {
        @OptIn(ExperimentalLayoutApi::class)
        FlowRow(Modifier.padding(bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Content.shared.levels.filter { r.lvUnits(it.id).isNotEmpty() }.forEach { l ->
                val st = r.lvUnits(l.id).flatMap { it.st }; val on = l.id == lv
                Row(Modifier.clip(RoundedCornerShape(50)).background(if (on) c.ink else c.card).border(1.5.dp, if (on) c.ink else c.line, RoundedCornerShape(50))
                    .clickable { rugLv = l.id }.padding(horizontal = 14.dp, vertical = 8.dp), verticalAlignment = Alignment.Bottom) {
                    Text(l.id, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = if (on) c.bg else c.ink); Spacer(Modifier.width(6.dp))
                    Text("${st.count { r.isDone(it) }}/${st.size}", fontSize = 12.sp, color = (if (on) c.bg else c.ink).copy(alpha = .75f))
                }
            }
        }
        MiniRug(r.lvUnits(lv).map { u -> Triple(u, u.st.count { r.isDone(it) }, u.st.map { r.isDone(it) }) })
    }
    /* the six landmarks of the dialect being learned, earned in A0 */
    val lmu = r.course.units.filter { it.sc.isNotEmpty() && it.lv == "A0" }
    Sec("Landmarks", "${lmu.count { r.unitDone(it) }} of ${lmu.size} coloured in. Finish a unit to bring its landmark to life.") {
        lmu.chunked(2).forEach { row ->
            Row(Modifier.padding(bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                row.forEach { u -> Landmark(Modifier.weight(1f), r, u) }
                if (row.size == 1) Spacer(Modifier.weight(1f))
            }
        }
    }
    if (Hala.me != null) CircleSection(openFriend)
}

/* a stat tile: coloured icon, the number, and a bar when there is a total */
@Composable fun StatTile(modifier: Modifier, t: Color, icon: @Composable () -> Unit, n: Int, of: Int, label: String) {
    val c = LocalHala.current
    Box(modifier.clip(RoundedCornerShape(14.dp)).background(Brush.linearGradient(0f to t.copy(alpha = .12f).compositeOver(c.card), .7f to c.card))
        .border(1.5.dp, c.line, RoundedCornerShape(14.dp))) {
        Row(Modifier.padding(start = 14.dp, end = 10.dp, top = 14.dp, bottom = 18.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(42.dp).clip(RoundedCornerShape(12.dp)).background(t.copy(alpha = .18f)), contentAlignment = Alignment.Center) { icon() }
            Spacer(Modifier.width(12.dp))
            Column {
                Row(verticalAlignment = Alignment.Bottom) {
                    Text("$n", fontSize = 24.sp, fontWeight = FontWeight.Bold, lineHeight = 26.sp)
                    if (of > 0) Text(" / $of", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = c.mut, modifier = Modifier.padding(bottom = 2.dp))
                }
                Text(label, color = c.mut, fontSize = 13.sp, lineHeight = 16.sp)
            }
        }
        if (of > 0) Box(Modifier.align(Alignment.BottomStart).padding(start = 14.dp, end = 14.dp, bottom = 8.dp).fillMaxWidth().height(4.dp)
            .clip(RoundedCornerShape(2.dp)).background(t.copy(alpha = .15f).compositeOver(c.line))) {
            Box(Modifier.fillMaxWidth(minOf(1f, n.toFloat() / of)).fillMaxHeight().clip(RoundedCornerShape(2.dp)).background(t))
        }
    }
}

/* a small rug: a row per unit with its title and its bands, woven or bare */
@Composable private fun MiniRug(rows: List<Triple<com.learnkhaleeji.hala.data.Unit, Int, List<Boolean>>>, showUnit: Boolean = true) {
    val c = LocalHala.current; val edge = edgeOf(c)
    Column(Modifier.fillMaxWidth().background(edge).padding(horizontal = 10.dp).background(c.wool)) {
        Sadu()
        rows.forEachIndexed { i, (u, dn, cells) ->
            if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.line))
            Row(Modifier.fillMaxWidth().height(IntrinsicSize.Min)) {
                Column(Modifier.width(118.dp).fillMaxHeight().drawBehind {
                    drawRect(hexColor(u.c), Offset(size.width - 4.dp.toPx(), 0f), androidx.compose.ui.geometry.Size(4.dp.toPx(), size.height))
                }.padding(horizontal = 12.dp, vertical = 9.dp), verticalArrangement = Arrangement.Center) {
                    /* a long word ("Conversations") is set smaller rather than broken in two */
                    Text(u.t, fontSize = if (u.t.split(' ').maxOf { it.length } >= 11) 12.sp else 14.sp, fontWeight = FontWeight.SemiBold, lineHeight = 17.sp)
                    Text("$dn of ${u.st.size}", fontSize = 12.sp, color = c.mut)
                }
                Row(Modifier.weight(1f).heightIn(min = 46.dp).fillMaxHeight()) {
                    u.st.forEachIndexed { k, b ->
                        Box(Modifier.weight(1f).fillMaxHeight().drawBehind { drawRect(c.line, Offset.Zero, androidx.compose.ui.geometry.Size(1.dp.toPx(), size.height)) }.padding(start = 1.dp)) {
                            if (cells[k]) Pattern(bandFile(b), Modifier.fillMaxSize(), 23.dp) else Warp(Modifier.fillMaxSize())
                        }
                    }
                }
            }
        }
        Sadu()
    }
    Fringe()
}

/* a landmark: grey until its unit is finished, then in the country's colour (lmArt in profile.js) */
private val lmCache = HashMap<String, ImageBitmap>()
@Composable private fun Landmark(modifier: Modifier, r: Rules, u: com.learnkhaleeji.hala.data.Unit) {
    val c = LocalHala.current; val ctx = LocalContext.current; val d = r.unitDone(u); val dial = Hala.store.dial
    val sh = Content.shared; val idx = r.lmIndex(u); val sc = hexColor(sh.scc[dial] ?: "#0f7c8c")
    val file = "$dial-$idx"
    val img = remember(file) { lmCache.getOrPut(file) { ctx.assets.open("content/lm/$file.png").use { BitmapFactory.decodeStream(it) }.asImageBitmap() } }
    Column(modifier.clip(RoundedCornerShape(10.dp)).background(c.card).border(1.5.dp, if (d) sc else c.line, RoundedCornerShape(10.dp))) {
        Box(Modifier.fillMaxWidth().aspectRatio(200f / 120f).background(if (d) sc else c.wool)) {
            /* white shapes tinted the warp colour while still to do; black shade stays black */
            val t = c.warp
            Image(img, null, Modifier.fillMaxSize(), contentScale = ContentScale.FillBounds,
                colorFilter = if (d) null else ColorFilter.colorMatrix(ColorMatrix(floatArrayOf(t.red, 0f, 0f, 0f, 0f, 0f, t.green, 0f, 0f, 0f, 0f, 0f, t.blue, 0f, 0f, 0f, 0f, 0f, 1f, 0f))))
        }
        Column(Modifier.padding(start = 10.dp, end = 10.dp, top = 8.dp, bottom = 10.dp)) {
            Text(sh.scenes[dial]?.getOrNull(idx) ?: "", fontSize = 14.sp, fontWeight = FontWeight.SemiBold, lineHeight = 18.sp)
            Text(if (d) sh.dialects[dial]?.land ?: "" else "Finish unit ${r.course.units.indexOf(u) + 1}", fontSize = 13.sp, color = c.mut, lineHeight = 17.sp)
        }
    }
}

/* ---------- the weaving circle (src/ui/circle.js) ---------- */
private object CircleState { var code by mutableStateOf(""); var list by mutableStateOf<List<Account.Friend>>(emptyList()); var uid = "" }
private val WHY = mapOf("bad" to "That doesn't look like an invite code. Codes have 8 letters and numbers, like ABCD-2345.",
    "none" to "No one has that code. Check it with your friend; they may have made a new one.",
    "self" to "That's your own code. Share it with a friend instead.",
    "already" to "You're already in a circle together.",
    "full" to "Your circle is full: it holds up to ${Account.MAXF} friends.")
/* a friend's streak as it stands today (missed days covered by their streak savers) */
private fun fStreak(f: Account.Friend): Int {
    if (f.last.isEmpty()) return 0
    val g = com.learnkhaleeji.hala.core.Days.between(f.last, com.learnkhaleeji.hala.core.Days.today())
    return if (g <= 1 || g - 1 <= minOf(2, f.sav)) f.streak else 0
}
private fun order(l: List<Account.Friend>) = l.sortedWith(compareByDescending<Account.Friend> { fStreak(it) }.thenByDescending { it.xp })
private fun nameOf(f: Account.Friend) = if (f.empty) "New weaver" else f.name.ifEmpty { "Weaver" }
private fun latestOf(f: Account.Friend, flat: List<Band>) = flat.firstOrNull { it.id == f.hdr && f.done.containsKey(it.id) } ?: flat.lastOrNull { f.done.containsKey(it.id) }

@Composable private fun CircleSection(openFriend: (Account.Friend) -> Unit) {
    val c = LocalHala.current; val ctx = LocalContext.current; val scope = rememberCoroutineScope()
    val uid = Hala.me?.uid ?: return
    var msg by remember { mutableStateOf("") }; var err by remember { mutableStateOf(false) }; var input by remember { mutableStateOf("") }
    val flat = Hala.course.flat
    LaunchedEffect(uid) {
        if (CircleState.uid != uid) { CircleState.code = ""; CircleState.list = emptyList(); CircleState.uid = uid }
        try { CircleState.code = Account.myCode(uid); CircleState.list = order(Account.friends(uid)) }
        catch (e: Exception) { msg = "Couldn't load your circle. Check your connection and try again."; err = true }
    }
    Sec("Your weaving circle", "Weave alongside friends and keep each other going. Friends in your circle see your name, streak, XP and rug, never your email.") {
        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(c.wool).border(2.dp, c.line, RoundedCornerShape(12.dp)).padding(horizontal = 16.dp, vertical = 14.dp),
            horizontalAlignment = Alignment.CenterHorizontally) {
            Text("Your invite code", color = c.mut, fontSize = 13.sp)
            Text(if (CircleState.code.isNotEmpty()) Account.pretty(CircleState.code) else "…", fontSize = 24.sp, fontWeight = FontWeight.Bold,
                fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace, letterSpacing = 2.sp)
            HalaButton("Invite a friend", Modifier.fillMaxWidth().padding(top = 10.dp), enabled = CircleState.code.isNotEmpty()) {
                val code = CircleState.code
                val text = "Learn Gulf Arabic with me on Hala! My invite code is ${Account.pretty(code)}. https://learnkhaleeji.com/#join=$code"
                ctx.startActivity(android.content.Intent.createChooser(android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                    type = "text/plain"; putExtra(android.content.Intent.EXTRA_SUBJECT, "Weave with me on Hala"); putExtra(android.content.Intent.EXTRA_TEXT, text)
                }, null))
            }
        }
        Row(Modifier.padding(top = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            Field(input, { input = it.uppercase().take(12) }, "A friend's code, like ABCD-2345", Modifier.weight(1f))
            Spacer(Modifier.width(10.dp))
            HalaButton("Add", ghost = true) {
                if (Account.clean(input).isEmpty()) return@HalaButton
                val code = input
                scope.launch {
                    try {
                        val f = Account.addFriend(uid, code); CircleState.list = order(Account.friends(uid)); input = ""
                        val who = CircleState.list.firstOrNull { it.uid == f }
                        msg = "You and ${who?.let { nameOf(it) } ?: "your friend"} are now in each other's circle."; err = false
                    } catch (e: Account.Why) { msg = WHY[e.code] ?: ""; err = true }
                    catch (e: Exception) { msg = "Couldn't add them. Check your connection and try again."; err = true }
                }
            }
        }
        if (msg.isNotEmpty()) Text(msg, color = if (err) c.bad else c.ok, fontSize = 14.sp, modifier = Modifier.padding(top = 6.dp))
        if (CircleState.list.isEmpty()) Text("No one in your circle yet. Send a friend your code, or add theirs above.", color = c.mut, fontSize = 14.sp, textAlign = TextAlign.Center,
            modifier = Modifier.padding(top = 12.dp).fillMaxWidth().dashed(c.line).padding(14.dp))
        else Column(Modifier.padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            CircleState.list.forEach { f ->
                val sk = fStreak(f); val b = flat.count { f.done.containsKey(it.id) }
                Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(c.card).border(1.5.dp, c.line, RoundedCornerShape(12.dp))
                    .clickable { openFriend(f) }.padding(horizontal = 14.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                    FriendAvatar(f, latestOf(f, flat), 48.dp)
                    Spacer(Modifier.width(14.dp))
                    Column(Modifier.weight(1f)) {
                        Text(nameOf(f), fontWeight = FontWeight.Bold)
                        if (f.empty) Text("Just joined", color = c.mut, fontSize = 13.sp)
                        else Row(verticalAlignment = Alignment.CenterVertically) { Fire(14.dp); Text("$sk-day streak · ${f.xp} XP · $b bands", color = c.mut, fontSize = 13.sp) }
                    }
                    if (f.last == com.learnkhaleeji.hala.core.Days.today()) Text("Wove today", color = c.teal, fontSize = 12.sp, fontWeight = FontWeight.Bold,
                        modifier = Modifier.border(1.5.dp, c.teal, RoundedCornerShape(20.dp)).padding(horizontal = 9.dp, vertical = 3.dp))
                }
            }
        }
    }
}
@Composable private fun FriendAvatar(f: Account.Friend, l: Band?, size: Dp) {
    val c = LocalHala.current
    Box(Modifier.size(size).border(2.dp, c.gold, CircleShape).clip(CircleShape).background(c.red), contentAlignment = Alignment.Center) {
        if (l != null) Pattern(bandFile(l), Modifier.fillMaxSize(), size / 2)
        Box(Modifier.size(size * .67f).clip(CircleShape).background(c.red), contentAlignment = Alignment.Center) {
            Text(nameOf(f).take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold, fontSize = (size.value * .42f).sp)
        }
    }
}
@Composable private fun FriendCard(f: Account.Friend, close: () -> Unit) {
    val c = LocalHala.current; val scope = rememberCoroutineScope(); val flat = Hala.course.flat
    val sk = fStreak(f); val b = flat.count { f.done.containsKey(it.id) }; val dia = flat.sumOf { f.done[it.id] ?: 0 }; val l = latestOf(f, flat)
    var sure by remember { mutableStateOf(false) }; var busy by remember { mutableStateOf(false) }; var label by remember { mutableStateOf("Remove from circle") }
    Box(Modifier.fillMaxWidth().height(90.dp).clip(RoundedCornerShape(12.dp))) {
        if (l != null) Pattern(bandFile(l), Modifier.fillMaxSize()) else Warp(Modifier.fillMaxSize(), 9.dp)
    }
    Box(Modifier.pullUp(42.dp).padding(start = 16.dp).border(4.dp, c.bg, CircleShape)) { FriendAvatar(f, l, 84.dp) }
    Text(nameOf(f), fontSize = 22.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 8.dp, bottom = 10.dp))
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            StatTile(Modifier.weight(1f), Color(0xFFE8590C), { Fire(24.dp) }, sk, 0, "Day streak")
            StatTile(Modifier.weight(1f), Color(0xFFE9A21B), { StarIcon(24.dp) }, f.xp, 0, "Total XP")
        }
        StatTile(Modifier.fillMaxWidth(), c.red, { Diamond(true, 22.dp, c.red) }, b, flat.size, "Bands woven")
        Meta("$dia of ${flat.size * 3} diamonds in their rug.")
        val rows = Hala.course.units.filter { u -> u.st.any { f.done.containsKey(it.id) } }.map { u -> Triple(u, u.st.count { f.done.containsKey(it.id) }, u.st.map { f.done.containsKey(it.id) }) }
        if (rows.isEmpty()) Text("No bands woven yet.", color = c.mut, fontSize = 14.sp, textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth().dashed(c.line).padding(14.dp))
        else MiniRug(rows)
        Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            HalaButton("Close", Modifier.weight(1f), ghost = true, onClick = close)
            HalaButton(label, Modifier.weight(1f), ghost = true, enabled = !busy, ink = c.bad) {
                if (!sure) { sure = true; label = "Tap again to remove"; return@HalaButton }
                busy = true
                scope.launch {
                    try { Account.removeFriend(Hala.me!!.uid, f.uid); CircleState.list = CircleState.list.filter { it.uid != f.uid }; close() }
                    catch (e: Exception) { busy = false; label = "Couldn't remove. Try again" }
                }
            }
        }
    }
}

/* ---------- header picker: any band of a finished unit ---------- */
@Composable private fun HeaderSheet(r: Rules, done: () -> Unit) {
    val c = LocalHala.current
    val cur = r.course.flat.firstOrNull { it.id == Mj.s(Hala.store.s["hdr"]) && r.unitDone(it.unit) }
    Text("Your header", fontSize = 22.sp, fontWeight = FontWeight.Bold)
    Meta("Finish a whole unit to unlock its bands for your header.")
    H4("Default", null)
    Swatch(cur == null, Modifier.width(110.dp), { Hala.setHeader("") }) {
        Warp(Modifier.fillMaxSize(), 9.dp); Text("Latest band", color = c.mut, fontSize = 12.sp, modifier = Modifier.align(Alignment.Center))
    }
    r.course.units.forEachIndexed { ui, u ->
        H4(u.t, "Unit ${ui + 1}")
        if (r.unitDone(u)) {
            @OptIn(ExperimentalLayoutApi::class)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp), maxItemsInEachRow = 3) {
                u.st.forEach { b -> Swatch(cur === b, Modifier.weight(1f), { Hala.setHeader(b.id) }) { Pattern(bandFile(b), Modifier.fillMaxSize(), 29.dp) } }
            }
        } else Row(Modifier.fillMaxWidth().dashed(c.line).padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Lock(16.dp); Spacer(Modifier.width(10.dp))
            Text("Finish all ${u.st.size} bands to unlock (${u.st.count { r.isDone(it) }} of ${u.st.size} done)", color = c.mut, fontSize = 14.sp)
        }
    }
    HalaButton("Done", Modifier.fillMaxWidth().padding(top = 18.dp), ghost = true, onClick = done)
}
@Composable private fun H4(t: String, small: String?) {
    val c = LocalHala.current
    Row(Modifier.padding(top = 16.dp, bottom = 8.dp)) {
        Text(t, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
        if (small != null) Text(" · $small", fontSize = 15.sp, color = c.mut)
    }
}
@Composable private fun Swatch(on: Boolean, modifier: Modifier, pick: () -> Unit, content: @Composable BoxScope.() -> Unit) {
    val c = LocalHala.current
    Box(modifier.height(58.dp).clip(RoundedCornerShape(8.dp)).border(if (on) 4.dp else 2.dp, if (on) c.gold else c.line, RoundedCornerShape(8.dp)).clickable(onClick = pick).padding(if (on) 4.dp else 2.dp)) {
        content()
        if (on) Box(Modifier.align(Alignment.BottomEnd).padding(2.dp).size(20.dp).clip(CircleShape).background(c.gold), contentAlignment = Alignment.Center) {
            Text("✓", color = Color(0xFF1B1414), fontSize = 13.sp, fontWeight = FontWeight.Bold)
        }
    }
}

/* ---------- Settings ---------- */
@Composable private fun SettingsTab(r: Rules) {
    val c = LocalHala.current; val s = Hala.store.s
    Sec("Daily goal", "How much XP you aim for each day. A new band gives about 25 XP, practice about 15.") {
        Grid(listOf(15 to "Casual", 30 to "Regular", 50 to "Serious", 80 to "Intense").map { (v, n) -> Opt("$v", n, "$v XP a day") }, "${r.goal()}", 2) { Hala.setGoal(it.toInt()) }
        Row(Modifier.padding(top = 14.dp).fillMaxWidth().border(1.5.dp, c.line, RoundedCornerShape(12.dp)).padding(horizontal = 14.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            Fire(28.dp); Spacer(Modifier.width(12.dp))
            Column {
                Text("${if (s["sav"] == null) 0 else Mj.n(s["sav"]).toInt()} of 2 streak savers", fontWeight = FontWeight.Bold)
                Text("A streak saver keeps your streak going if you miss a day. You earn one for every 7 days in a row.", color = c.mut, fontSize = 14.sp)
            }
        }
    }
    val sh = Content.shared; val total = r.course.flat.size
    Sec("Dialect", "Which Gulf Arabic you’re learning. Each dialect has its own rug, so switching never loses anything. The alphabet and reading count in every dialect.") {
        Grid(sh.dialects.keys.map { k -> val n = r.bandsIn(k); Opt(k, sh.dialects[k]!!.nm, if (n > 0) "$n of $total bands" else "Not started", flag = k) },
            if (Hala.store.dialChosen) Hala.store.dial else "", 3) { if (!(Hala.store.dialChosen && it == Hala.store.dial)) Hala.chooseDialect(it) }
    }
    val (vc, sx) = Hala.store.voice.split("-").let { it[0] to it.getOrElse(1) { "m" } }; val vi = sh.voices[vc]
    Sec("Voice", "Who reads the Arabic to you, in the voice of your dialect’s country. Words typical of another country are read in that country’s voice.") {
        Grid(listOf(Opt("m", "Man", vi?.m ?: ""), Opt("f", "Woman", vi?.f ?: "")), sx, 2) { Hala.setSex(it); Hala.speaker.say("أهلاً وسهلاً") }
    }
    Sec("Appearance", "Light or dark, on this device.") {
        Grid(listOf(Opt("auto", "Automatic", "Like your device"), Opt("light", "Light", "Always light"), Opt("dark", "Dark", "Always dark")), Prefs.theme, 3) { Prefs.changeTheme(it) }
    }
    Sec("Sound", "All sound on this device: the Arabic recordings and the effects. The speaker at the top of a lesson does the same. With sound off, lessons leave out the listening questions.") {
        Grid(listOf(Opt("1", "On"), Opt("0", "Off")), if (Prefs.muted) "0" else "1", 2) { Hala.speaker.muted = it == "0" }
    }
    Sec("Sound effects", "The oud for right and wrong answers and the loom when a band is woven, on this device.") {
        Grid(listOf(Opt("1", "On"), Opt("0", "Off")), if (Prefs.sfx) "1" else "0", 2) { Prefs.changeSfx(it == "1") }
    }
}
private data class Opt(val k: String, val name: String, val sub: String = "", val flag: String? = null)
/* the website's radio buttons (.goals): a grid of cards, the picked one raised in red */
@Composable private fun Grid(opts: List<Opt>, cur: String, cols: Int, pick: (String) -> Unit) {
    val c = LocalHala.current
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        opts.chunked(cols).forEach { row ->
            Row(Modifier.height(IntrinsicSize.Min), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                row.forEach { o -> val on = o.k == cur
                    Box(Modifier.weight(1f).fillMaxHeight().padding(bottom = 3.dp)) {
                        if (on) Box(Modifier.matchParentSize().offset(y = 3.dp).clip(RoundedCornerShape(12.dp)).background(c.acc))
                        Column(Modifier.fillMaxSize().clip(RoundedCornerShape(12.dp)).background(if (on) c.wool else c.card)
                            .border(2.dp, if (on) c.acc else c.line, RoundedCornerShape(12.dp)).clickable { pick(o.k) }.padding(horizontal = 6.dp, vertical = 12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                            if (o.flag != null) Flag(o.flag, Modifier.padding(bottom = 4.dp).size(30.dp, 20.dp).clip(RoundedCornerShape(3.dp)).border(1.dp, c.line, RoundedCornerShape(3.dp)))
                            Text(o.name, fontWeight = FontWeight.Bold, fontSize = 15.sp, textAlign = TextAlign.Center)
                            if (o.sub.isNotEmpty()) Text(o.sub, color = c.mut, fontSize = 13.sp, textAlign = TextAlign.Center, lineHeight = 16.sp)
                        }
                    }
                }
                repeat(cols - row.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}

/* ---------- Account ---------- */
@Composable private fun AccountTab(open: (PSheet) -> Unit) {
    val c = LocalHala.current; val me = Hala.me ?: return; val scope = rememberCoroutineScope()
    val pw = Account.hasPassword; val google = Account.hasGoogle
    var name by remember(me.uid) { mutableStateOf(me.displayName.orEmpty()) }
    var msg by remember { mutableStateOf("") }; var err by remember { mutableStateOf(false) }
    Sec("Profile", "Your name is what friends in your weaving circle see.") {
        PCard {
            PRow("Name") {
                Row(Modifier.padding(top = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                    Field(name, { name = it.take(60) }, "", Modifier.weight(1f)); Spacer(Modifier.width(8.dp))
                    HalaButton("Save", ghost = true, small = true) {
                        val v = name.trim()
                        if (v.isEmpty()) { msg = "Enter a name."; err = true; return@HalaButton }
                        scope.launch { try { Account.setName(v); msg = "Name saved."; err = false } catch (e: Exception) { msg = errText(e); err = true } }
                    }
                }
            }
            PRow("Email", me.email.orEmpty(), if (pw) null else "From your Google account", if (pw) "Change" to { open(MailSheet) } else null)
            PRow("Sign-in", if (google && pw) "Google and password" else if (google) "Google account" else "Email and password",
                if (pw) null else "Your email and password are managed by Google", if (pw) "Change password" to { open(PwSheet) } else null, last = true)
        }
        if (msg.isNotEmpty()) Text(msg, color = if (err) c.bad else c.ok, fontSize = 14.sp, modifier = Modifier.padding(top = 8.dp))
    }
    Sec("Your progress", null) {
        PCard { Row(Modifier.padding(horizontal = 16.dp, vertical = 14.dp)) {
            val bad = Hala.syncState == "error"
            Box(Modifier.padding(top = 6.dp).size(9.dp).clip(CircleShape).background(if (bad) c.bad else c.ok)); Spacer(Modifier.width(8.dp))
            Text(if (bad) "Not synced yet. It is kept on this device and syncs after your next lesson." else "Saved to your account and synced across devices", fontSize = 15.sp)
        } }
    }
    var armed by remember { mutableStateOf(false) }; var wiping by remember { mutableStateOf(false) }; var wipeMsg by remember { mutableStateOf("") }
    LaunchedEffect(armed) { if (armed) { delay(4000); armed = false } }
    Sec("Start over", "These can’t be undone.") {
        PCard {
            PRow("Reset progress", "Erase your bands, XP and streak in every dialect, and start again", "Your account stays. You’ll be asked to tap twice.", null, stack = true) {
                HalaButton(if (armed) "Tap again to erase everything" else "Reset progress", Modifier.padding(top = 8.dp), ghost = !armed, small = true, ink = c.bad, enabled = !wiping) {
                    if (!armed) { armed = true; return@HalaButton }
                    armed = false; wiping = true
                    scope.launch {
                        wipeMsg = if (Hala.resetProgress()) "Your progress is reset." else "Couldn’t reset. Check your connection and try again."
                        wiping = false
                    }
                }
                if (wipeMsg.isNotEmpty()) Text(wipeMsg, color = c.mut, fontSize = 14.sp)
            }
            PRow("Delete account", "Remove your account and everything saved in it", null, null, stack = true, last = true) {
                HalaButton("Delete", Modifier.padding(top = 8.dp), ghost = true, small = true, ink = c.bad) { open(DelSheet) }
            }
        }
    }
    Sec("Signed in", null) {
        PCard { Row(Modifier.background(c.wool).padding(horizontal = 16.dp, vertical = 14.dp), verticalAlignment = Alignment.CenterVertically) {
            Avatar(52.dp); Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f)) { Text(Hala.myName(), fontWeight = FontWeight.Bold); Text(me.email.orEmpty(), color = c.mut, fontSize = 13.sp) }
            HalaButton("Sign out", ghost = true, small = true) { Hala.signOut() }
        } }
        Text("Signing out keeps your progress safe in your account.", color = c.mut, fontSize = 13.sp, modifier = Modifier.padding(top = 8.dp))
    }
}
@Composable private fun PCard(content: @Composable () -> Unit) {
    val c = LocalHala.current
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(c.card).border(1.5.dp, c.line, RoundedCornerShape(12.dp))) { content() }
}
/* a row of the account card: a small label, its value and a note, and a button at the side (or below, with stack) */
@Composable private fun PRow(k: String, v: String? = null, note: String? = null, btn: Pair<String, () -> Unit>? = null, stack: Boolean = false,
                             last: Boolean = false, more: (@Composable () -> Unit)? = null) {
    val c = LocalHala.current
    Row(Modifier.fillMaxWidth().drawBehind { if (!last) drawLine(c.line, Offset(0f, size.height), Offset(size.width, size.height), 1.dp.toPx()) }
        .padding(horizontal = 16.dp, vertical = 14.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(k.uppercase(), color = c.mut, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, letterSpacing = .6.sp)
            if (v != null) Text(v, fontSize = 15.sp, modifier = Modifier.padding(top = 4.dp))
            if (note != null) Text(note, color = c.mut, fontSize = 13.sp)
            more?.invoke()
        }
        if (btn != null && !stack) { Spacer(Modifier.width(12.dp)); HalaButton(btn.first, ghost = true, small = true, onClick = btn.second) }
    }
}
@Composable private fun Field(value: String, set: (String) -> Unit, hint: String, modifier: Modifier = Modifier, password: Boolean = false, email: Boolean = false) {
    val c = LocalHala.current
    OutlinedTextField(value, set, modifier, singleLine = true, placeholder = if (hint.isEmpty()) null else ({ Text(hint, color = c.mut, fontSize = 15.sp) }),
        visualTransformation = if (password) PasswordVisualTransformation() else androidx.compose.ui.text.input.VisualTransformation.None,
        keyboardOptions = KeyboardOptions(keyboardType = when { password -> KeyboardType.Password; email -> KeyboardType.Email; else -> KeyboardType.Text }),
        shape = RoundedCornerShape(10.dp), colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = c.ink, unfocusedBorderColor = c.line,
            focusedContainerColor = c.bg, unfocusedContainerColor = c.bg, cursorColor = c.ink))
}
@Composable private fun Labeled(label: String, content: @Composable () -> Unit) {
    Column(Modifier.padding(top = 12.dp)) { Text(label, fontWeight = FontWeight.SemiBold, fontSize = 14.sp, modifier = Modifier.padding(bottom = 6.dp)); content() }
}

/* ---------- password, email and delete (src/ui/accountEdit.js) ---------- */
private val AERR = mapOf(
    "ERROR_INVALID_CREDENTIAL" to "That isn’t your current password.", "ERROR_WRONG_PASSWORD" to "That isn’t your current password.",
    "ERROR_EMAIL_ALREADY_IN_USE" to "That email already has a Hala account.",
    "ERROR_USER_MISMATCH" to "That’s a different Google account. Choose the one you use for Hala.",
    "ERROR_REQUIRES_RECENT_LOGIN" to "For your safety, sign out and sign in again, then try once more.")
private fun why(e: Exception) = (e as? com.google.firebase.auth.FirebaseAuthException)?.errorCode?.let { AERR[it] } ?: errText(e)
private val EMAIL = Regex("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")

@Composable private fun EditFoot(label: String, busy: Boolean, msg: String, err: Boolean, setMsg: (String, Boolean) -> Unit, cancel: () -> Unit, go: () -> Unit) {
    val c = LocalHala.current; val scope = rememberCoroutineScope()
    if (msg.isNotEmpty()) Text(msg, color = if (err) c.bad else c.ok, fontSize = 14.sp, modifier = Modifier.padding(top = 10.dp))
    Row(Modifier.padding(top = 14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        HalaButton("Cancel", Modifier.weight(1f), ghost = true, onClick = cancel)
        HalaButton(label, Modifier.weight(1f), enabled = !busy, onClick = go)
    }
    Text("Forgot your current password?", color = c.acc, fontSize = 14.sp, modifier = Modifier.padding(top = 10.dp).clickable {
        scope.launch { try { Account.sendReset(); setMsg("We sent a link to ${Hala.me?.email} to choose a new password.", false) } catch (e: Exception) { setMsg(why(e), true) } }
    })
}
@Composable private fun PasswordSheet(close: () -> Unit, done: (String, String) -> Unit) {
    val scope = rememberCoroutineScope()
    var cur by remember { mutableStateOf("") }; var np by remember { mutableStateOf("") }
    var msg by remember { mutableStateOf("") }; var err by remember { mutableStateOf(false) }; var busy by remember { mutableStateOf(false) }
    Text("Change your password", fontSize = 22.sp, fontWeight = FontWeight.Bold); Meta("Use at least 8 characters.")
    Labeled("Current password") { Field(cur, { cur = it }, "", Modifier.fillMaxWidth(), password = true) }
    Labeled("New password") { Field(np, { np = it }, "", Modifier.fillMaxWidth(), password = true) }
    EditFoot("Change password", busy, msg, err, { m, e -> msg = m; err = e }, close) {
        if (np.length < 8) { msg = "Your new password needs at least 8 characters."; err = true; return@EditFoot }
        if (np == cur) { msg = "Choose a password different from your current one."; err = true; return@EditFoot }
        if (cur.isEmpty()) { msg = "Enter your current password."; err = true; return@EditFoot }
        busy = true; msg = ""
        scope.launch { try { Account.changePassword(cur, np); done("Password changed", "Use your new password next time you sign in.") } catch (e: Exception) { busy = false; msg = why(e); err = true } }
    }
}
@Composable private fun EmailSheet(close: () -> Unit, done: (String, String) -> Unit) {
    val scope = rememberCoroutineScope(); val now = Hala.me?.email.orEmpty()
    var to by remember { mutableStateOf("") }; var cur by remember { mutableStateOf("") }
    var msg by remember { mutableStateOf("") }; var err by remember { mutableStateOf(false) }; var busy by remember { mutableStateOf(false) }
    Text("Change your email", fontSize = 22.sp, fontWeight = FontWeight.Bold)
    Meta("You sign in with $now now. We’ll send a link to the new address to check it’s yours.")
    Labeled("New email") { Field(to, { to = it }, "", Modifier.fillMaxWidth(), email = true) }
    Labeled("Current password") { Field(cur, { cur = it }, "", Modifier.fillMaxWidth(), password = true) }
    EditFoot("Send link", busy, msg, err, { m, e -> msg = m; err = e }, close) {
        val t = to.trim()
        if (!EMAIL.matches(t)) { msg = "Enter a valid email address."; err = true; return@EditFoot }
        if (t.equals(now, ignoreCase = true)) { msg = "That’s already your email."; err = true; return@EditFoot }
        if (cur.isEmpty()) { msg = "Enter your current password."; err = true; return@EditFoot }
        busy = true; msg = ""
        scope.launch {
            try { Account.changeEmail(cur, t)
                done("Check your inbox", "We sent a link to $t. Your email changes when you click it, and then you sign in with the new address. Until then, keep using $now.")
            } catch (e: Exception) { busy = false; msg = why(e); err = true }
        }
    }
}
@Composable private fun DeleteSheet(close: () -> Unit, done: (String, String) -> Unit) {
    val c = LocalHala.current; val ctx = LocalContext.current; val scope = rememberCoroutineScope(); val pw = Account.hasPassword
    var cur by remember { mutableStateOf("") }
    var msg by remember { mutableStateOf("") }; var err by remember { mutableStateOf(false) }; var busy by remember { mutableStateOf(false) }
    Text("Delete your account?", fontSize = 22.sp, fontWeight = FontWeight.Bold)
    Meta("This deletes your account and everything in it: your progress and rug, XP, streak and weaving circle. Friends will no longer see you. This can’t be undone.")
    Meta("Problem reports you sent from lessons are kept, so we can still fix the course.")
    if (pw) Labeled("Type your password to confirm") { Field(cur, { cur = it }, "", Modifier.fillMaxWidth(), password = true) }
    else Meta("To confirm it’s you, sign in with Google once more.")
    if (msg.isNotEmpty()) Text(msg, color = if (err) c.bad else c.ok, fontSize = 14.sp, modifier = Modifier.padding(top = 10.dp))
    Column(Modifier.padding(top = 14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        HalaButton(if (pw) "Delete my account" else "Confirm with Google and delete", Modifier.fillMaxWidth(), enabled = !busy) {
            if (pw && cur.isEmpty()) { msg = "Type your password to confirm."; err = true; return@HalaButton }
            busy = true; msg = ""
            scope.launch {
                try {
                    val g = if (pw) null else googleCredential(ctx)
                    msg = "Deleting your account…"; err = false
                    Account.delete(if (pw) cur else null, g)
                    done("Your account is deleted", "Everything is gone. Thanks for weaving with Hala. You’re always welcome back.")
                } catch (e: androidx.credentials.exceptions.GetCredentialCancellationException) { busy = false; msg = "" }
                catch (e: Exception) { busy = false; msg = why(e); err = true }
            }
        }
        HalaButton("Keep my account", Modifier.fillMaxWidth(), ghost = true, onClick = close)
    }
}

/* ---------- small pieces ---------- */
@Composable private fun Sec(title: String, sub: String?, content: @Composable () -> Unit) {
    val c = LocalHala.current
    Column(Modifier.padding(top = 30.dp)) {
        Text(title, fontSize = 20.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(bottom = 4.dp))
        if (sub != null) Text(sub, color = c.mut, fontSize = 14.sp, modifier = Modifier.padding(bottom = 14.dp))
        content()
    }
}
@Composable private fun Meta(t: String) = Text(t, color = LocalHala.current.mut, fontSize = 15.sp, modifier = Modifier.padding(top = 6.dp))
/* drawn this much higher, over what is above it, and taking that much less room (a negative top margin) */
private fun Modifier.pullUp(d: Dp) = this.layout { m, cs ->
    val p = m.measure(cs); val up = d.roundToPx()
    layout(p.width, maxOf(0, p.height - up)) { p.place(0, -up) }
}
/* a dashed rounded border, for empty states */
private fun Modifier.dashed(color: Color) = this.drawBehind {
    val w = 1.5.dp.toPx(); val r = 12.dp.toPx()
    drawRoundRect(color, topLeft = Offset(w / 2, w / 2), size = androidx.compose.ui.geometry.Size(size.width - w, size.height - w),
        cornerRadius = androidx.compose.ui.geometry.CornerRadius(r), style = androidx.compose.ui.graphics.drawscope.Stroke(w,
            pathEffect = androidx.compose.ui.graphics.PathEffect.dashPathEffect(floatArrayOf(6.dp.toPx(), 4.dp.toPx()))))
}

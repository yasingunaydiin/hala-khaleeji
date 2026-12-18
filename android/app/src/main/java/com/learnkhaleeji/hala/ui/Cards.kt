package com.learnkhaleeji.hala.ui

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.delay
import kotlinx.coroutines.tasks.await
import org.json.JSONArray
import java.util.Calendar

/* Achievement-style cards that slide in at the top, under the top bar (src/ui/toast.js):
   learner milestones (src/ui/milestone.js) and "Fixed, thank you!" for a reported problem (src/ui/thanks.js). */
object Cards {
    class Card(val id: String, val icon: String, val title: String, val text: String, val onClose: () -> Unit)
    val list = mutableStateListOf<Card>()
    /* the milestone shows on the Learn tab only, like the website's homepage and Learn page */
    var onLearn by mutableStateOf(false)
    private lateinit var prefs: SharedPreferences
    fun init(c: Context) { prefs = c.getSharedPreferences("hala-cards", Context.MODE_PRIVATE) }
    private val db get() = FirebaseFirestore.getInstance()

    /* ---- milestones: 100 is built in; later ones from milestones/learners {n, at}, read at most every 6 hours ---- */
    private const val WEEK = 7 * 86_400_000L
    private val FIRST_AT = Calendar.getInstance().apply { set(2026, Calendar.DECEMBER, 6, 0, 0, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis
    suspend fun milestone() {
        var n = prefs.getInt("m-n", 0); var at = prefs.getLong("m-at", 0)
        if (System.currentTimeMillis() - prefs.getLong("m-t", 0) > 6 * 3_600_000L) runCatching {
            val d = db.collection("milestones").document("learners").get().await()
            n = (d.getLong("n") ?: 0).toInt(); at = d.getTimestamp("at")?.toDate()?.time ?: 0
            prefs.edit().putInt("m-n", n).putLong("m-at", at).putLong("m-t", System.currentTimeMillis()).apply()
        }
        val (xn, xat) = if (n > 100 && at > 0) n to at else 100 to FIRST_AT
        if (System.currentTimeMillis() > xat + WEEK || xn <= prefs.getInt("closed", 0)) return
        val id = "m$xn"
        if (list.any { it.id == id }) return
        list.removeAll { it.id.startsWith("m") }
        list += Card(id, "trophy", "Achievement unlocked!", "$xn learners: welcome to Hala, and enjoy learning Gulf Arabic!") {
            prefs.edit().putInt("closed", maxOf(xn, prefs.getInt("closed", 0))).apply()
        }
    }

    /* ---- "Fixed, thank you!": fixed/{uid}/notes/{reportId} = {lesson}; closing deletes them ---- */
    private fun seen(): List<String> = runCatching { JSONArray(prefs.getString("fixed-seen", "[]")).let { a -> (0 until a.length()).map { a.getString(it) } } }.getOrDefault(emptyList())
    suspend fun thanks(uid: String) {
        if (list.any { it.id == "fixed" }) return
        val notes = runCatching { db.collection("fixed").document(uid).collection("notes").get().await().documents }.getOrNull() ?: return
        val n = notes.filter { it.id !in seen() }; if (n.isEmpty()) return
        val ids = n.map { it.id }
        val one = if (n.size == 1) n[0].getString("lesson").orEmpty().replace(Regex("\\s*\\([^)]*\\)\\s*$"), "").trim() else ""
        val text = if (n.size > 1) "The ${n.size} problems you reported are fixed. Thanks for helping make Hala better!"
            else if (one.isNotEmpty()) "The problem you reported in “$one” is fixed. Thanks for helping make Hala better!"
            else "The problem you reported is fixed. Thanks for helping make Hala better!"
        list += Card("fixed", "wrench", "Fixed, thank you!", text) {
            prefs.edit().putString("fixed-seen", JSONArray((seen() + ids).takeLast(50)).toString()).apply()
            ids.forEach { runCatching { db.collection("fixed").document(uid).collection("notes").document(it).delete() } }
        }
    }
    /* signed out: take the card away */
    fun dropThanks() { list.removeAll { it.id == "fixed" } }
}

@Composable fun CardStack(modifier: Modifier) {
    Column(modifier.widthIn(max = 380.dp).fillMaxWidth().padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Cards.list.filter { Cards.onLearn || !it.id.startsWith("m") }.forEach { card -> key(card.id) { CardView(card) } }
    }
}
@Composable private fun CardView(card: Cards.Card) {
    var shown by remember { mutableStateOf(false) }; var closed by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) { delay(600); shown = true }
    /* closing: slide out, then go */
    LaunchedEffect(closed) { if (closed) { delay(260); Cards.list.remove(card) } }
    AnimatedVisibility(shown, enter = slideInHorizontally(tween(500)) { it + 60 } + fadeIn(tween(300)), exit = slideOutHorizontally(tween(250)) { it + 60 } + fadeOut(tween(250))) {
        Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(Color(0xFF1D1512)).border(2.dp, Color(0xFFE9A21B), RoundedCornerShape(12.dp))
            .padding(start = 12.dp, top = 12.dp, bottom = 12.dp, end = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(44.dp).clip(RoundedCornerShape(9.dp)).background(Color(0xFFB3261E)), contentAlignment = Alignment.Center) {
                Canvas(Modifier.size(30.dp)) {
                    if (card.icon == "trophy") {
                        svg(24f, "M7 4h10v4a5 5 0 0 1-10 0z", fill = Color.White)
                        svg(24f, "M7 6H4.5a2.5 2.5 0 0 0 2.6 3.3M17 6h2.5a2.5 2.5 0 0 1-2.6 3.3", stroke = Color.White, width = 1.8f)
                        svg(24f, "M12 13v4M8.5 20h7", stroke = Color.White, width = 2f)
                    } else {
                        svg(24f, "M14.7 6.3a4 4 0 0 0-5.2 5.2l-5.3 5.3a1.6 1.6 0 0 0 2.3 2.3l5.3-5.3a4 4 0 0 0 5.2-5.2l-2.4 2.4-2.2-.6-.6-2.2z", fill = Color.White)
                        svg(24f, "M15.5 15.5l2 2 3.5-4", stroke = Color(0xFFE9A21B), width = 2f)
                    }
                }
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Text(card.title, color = Color(0xFFE9A21B), fontSize = 15.sp, fontWeight = FontWeight.Bold)
                Text(card.text, color = Color(0xFFF3EAE0).copy(alpha = .9f), fontSize = 14.sp, lineHeight = 19.sp)
            }
            Box(Modifier.align(Alignment.Top).size(32.dp).clip(RoundedCornerShape(8.dp)).clickable {
                if (!closed) { shown = false; closed = true; card.onClose() }
            }, contentAlignment = Alignment.Center) { Text("×", color = Color(0xFFF3EAE0).copy(alpha = .7f), fontSize = 22.sp) }
        }
    }
}

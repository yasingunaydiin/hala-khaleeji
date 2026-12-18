package com.learnkhaleeji.hala.lessons

import android.content.Context
import android.content.SharedPreferences
import android.os.Build
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.learnkhaleeji.hala.Hala
import kotlinx.coroutines.tasks.await
import org.json.JSONObject

/* "Report a problem" from inside a lesson (src/lessons/report.js), saved to reports/{id} for the admin.
   One report per question: once sent, the button says "Reported ✓" on that question, in any lesson it comes up in,
   for two weeks. Kept on this device: {key: time sent}, key = the band and the question (without its number). */
object Report {
    val KINDS = listOf("audio" to "The audio is wrong or missing", "answer" to "My answer should have been accepted",
        "content" to "The question or answer has a mistake", "other" to "Something else")
    private const val KEEP = 14 * 86_400_000L
    private lateinit var prefs: SharedPreferences
    fun init(c: Context) { prefs = c.getSharedPreferences("hala-reported", Context.MODE_PRIVATE) }

    private fun qText(q: Q) = "${q.y}: ${q.p.ifEmpty { q.item?.ar.orEmpty() }} ${q.big.ifEmpty { q.lis }}".trim()
    private fun key(run: LessonRun): String { val q = run.qs.getOrNull(run.n) ?: return ""; return run.st.id + "|" + qText(q) }
    private fun sent(): JSONObject {
        val m = runCatching { JSONObject(prefs.getString("sent", "{}")!!) }.getOrDefault(JSONObject())
        val now = System.currentTimeMillis()
        m.keys().asSequence().toList().forEach { if (now - m.optLong(it) > KEEP) m.remove(it) }
        return m
    }
    fun reported(run: LessonRun): Boolean { val k = key(run); return k.isNotEmpty() && sent().has(k) }

    /* picked: what the learner chose, if anything */
    suspend fun send(run: LessonRun, kind: String, note: String, picked: String) {
        val q = run.qs.getOrNull(run.n)
        fun cut(v: String, n: Int) = v.take(n)
        val d = hashMapOf<String, Any>(
            "uid" to (Hala.me?.uid ?: ""), "kind" to cut(kind, 40), "note" to cut(note.trim(), 1000),
            "lesson" to cut(run.st.n + " (" + run.st.id + ")", 200), "question" to cut("#${run.n + 1} ${q?.let { qText(it) }.orEmpty()}", 500),
            "answer" to cut(q?.show?.ifEmpty { q.ans }.orEmpty(), 300), "picked" to cut(picked, 300),
            "page" to cut("Hala Android app · ${Build.MANUFACTURER} ${Build.MODEL} · Android ${Build.VERSION.RELEASE}", 300),
            "at" to FieldValue.serverTimestamp())
        FirebaseFirestore.getInstance().collection("reports").add(d).await()
        val k = key(run)
        if (k.isNotEmpty()) prefs.edit().putString("sent", sent().put(k, System.currentTimeMillis()).toString()).apply()
    }
}

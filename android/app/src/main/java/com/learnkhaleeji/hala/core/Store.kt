package com.learnkhaleeji.hala.core

import android.content.Context
import com.learnkhaleeji.hala.sync.Js
import com.learnkhaleeji.hala.sync.Merge
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import java.io.File
import java.time.LocalDate

/* The learner's saved progress, kept the way the website keeps it (src/core/store.js), so the same JSON goes
   to and from progress/{uid} in the cloud. In memory it is plain maps; numbers are Doubles. */

/* calendar days as the website writes them: "2026-12-8", no leading zeros (src/core/util.js) */
object Days {
    private fun ds(d: LocalDate) = "${d.year}-${d.monthValue}-${d.dayOfMonth}"
    fun today() = ds(LocalDate.now())
    fun plus(n: Int) = ds(LocalDate.now().plusDays(n.toLong()))
    fun dv(x: Any?): Long = Js.dv(Mj.toJ(x))
    fun between(a: Any?, b: Any?): Long = dv(b) - dv(a)
}

/* plain maps and lists <-> JSON */
@Suppress("UNCHECKED_CAST")
object Mj {
    fun toM(e: JsonElement?): Any? = when (e) {
        null, is JsonNull -> null
        is JsonObject -> LinkedHashMap<String, Any?>().apply { e.forEach { (k, v) -> put(k, toM(v)) } }
        is JsonArray -> e.mapTo(ArrayList()) { toM(it) }
        is JsonPrimitive -> when {
            e.isString -> e.content
            e.content == "true" -> true
            e.content == "false" -> false
            else -> e.content.toDoubleOrNull() ?: e.content
        }
    }
    fun toJ(v: Any?): JsonElement = when (v) {
        null -> JsonNull
        is JsonElement -> v
        is String -> JsonPrimitive(v)
        is Boolean -> JsonPrimitive(v)
        is Number -> Js.number(v.toDouble())
        is Map<*, *> -> JsonObject(v.entries.associate { (k, x) -> k.toString() to toJ(x) })
        is List<*> -> JsonArray(v.map { toJ(it) })
        else -> JsonPrimitive(v.toString())
    }
    fun obj(m: MutableMap<String, Any?>, k: String): MutableMap<String, Any?> =
        (m[k] as? MutableMap<String, Any?>) ?: LinkedHashMap<String, Any?>().also { m[k] = it }
    /* `+x||0` */
    fun n(v: Any?): Double = Js.num(toJ(v).let { if (v == null) null else it }).let { if (it.isNaN()) 0.0 else it }
    fun s(v: Any?): String = (v as? String) ?: if (v == null) "" else Js.str(toJ(v))
    fun truthy(v: Any?): Boolean = Js.truthy(if (v == null) null else toJ(v))
}

typealias State = MutableMap<String, Any?>

class Store(ctx: Context) {
    companion object {
        const val KEY = "hala-khaleeji-v1"
        const val GOAL = 30
        /* course lines that were rewritten: loose threads saved under the old words move to the new ones (store.js) */
        val RENAMED = mapOf("ما في" to "ماكو")
        val RENAMED_DL = mapOf("sa" to mapOf(
            "واجد" to "مرة", "أنا واجد زين" to "أنا مرة زين", "واجد حلو" to "مرة حلو", "واجد غالي" to "مرة غالي",
            "قريب واجد" to "قريب مرة", "لا، قريب واجد" to "لا، قريب مرة", "حر واجد!" to "حر مرة!",
            "الصيف هنا واجد حار" to "الصيف هنا مرة حار", "لا والله، أكله واجد حار" to "لا والله، أكله مرة حار",
            "في الصيف الظهر واجد حار" to "في الصيف الظهر مرة حار",
            "شلونك؟" to "كيفَك؟", "شلونچ؟" to "كيفِك؟", "وانت شلونك؟" to "وانت كيفك؟", "شلون الأهل؟" to "كيف الأهل؟",
            "شلون كانت الطلعة؟" to "كيف كانت الطلعة؟", "شلونك الحين؟" to "كيفك الحين؟"))
    }

    private val dir = File(ctx.filesDir, "progress").apply { mkdirs() }
    /* where this device keeps a copy: "hala-khaleeji-v1" for a guest, "hala-khaleeji-v1:<uid>" for a learner */
    var localKey = KEY

    var s: State = blank(); private set

    fun blank(): State = Mj.toM(Merge.blank()) as State

    private fun file(k: String) = File(dir, k.replace(':', '_') + ".json")
    /* a saved copy, or null (the website's readLocal: only a copy with "done" counts) */
    fun readLocal(k: String): JsonObject? = try {
        val f = file(k); if (!f.exists()) null
        else (Json.parseToJsonElement(f.readText()) as? JsonObject)?.takeIf { it["done"] != null && it["done"] !is JsonNull && Js.truthy(it["done"]) }
    } catch (_: Exception) { null }
    fun removeLocal(k: String) { file(k).delete() }

    /* write this device's copy; the cloud copy is the caller's (Cloud.save) */
    fun saveLocal() {
        val f = file(localKey); val tmp = File(f.path + ".tmp")
        tmp.writeText(json().toString()); tmp.renameTo(f)   /* written whole, then swapped in, so a crash never leaves half a file */
    }
    fun json(): JsonObject = Mj.toJ(s) as JsonObject

    /* setS in store.js: a state becomes the current one */
    fun set(v: JsonObject) {
        val st = Mj.toM(v) as State
        st["dial"] = Merge.okDial(st["dial"]?.let { Mj.toJ(it) })
        if (st["dl"] !is MutableMap<*, *>) st["dl"] = LinkedHashMap<String, Any?>()
        renameRv(st["rv"], RENAMED)
        val dl = Mj.obj(st, "dl")
        for ((d, map) in RENAMED_DL) (dl[d] as? MutableMap<*, *>)?.let { renameRv(it["rv"], map) }
        s = st
        dialVoice()
    }
    @Suppress("UNCHECKED_CAST")
    private fun renameRv(rv0: Any?, map: Map<String, String>) {
        val rv = rv0 as? MutableMap<String, Any?> ?: return
        for (k in rv.keys.toList()) {
            val i = k.indexOf('~'); val n = map[k.substring(i + 1)] ?: continue
            val nk = k.substring(0, i + 1) + n
            if (!Mj.truthy(rv[nk])) rv[nk] = rv[k]
            rv.remove(k)
        }
    }
    /* once a dialect is chosen, the voice is always from its country; only man or woman is the learner's choice */
    fun dialVoice() {
        if (Mj.truthy(s["dlt"])) {
            val sx = if (Mj.s(s["vc"]).split("-").getOrNull(1) == "f") "f" else "m"
            s["vc"] = dial + "-" + sx
        }
    }

    val dial: String get() = Mj.s(s["dial"]).takeIf { it in Merge.DIALECTS } ?: Merge.BASE
    val dialChosen: Boolean get() = Mj.truthy(s["dlt"])
    val voice: String get() = Mj.s(s["vc"]).ifEmpty { "kw-m" }

    /* rec in store.js: where a unit's progress is kept in the dialect being learned (done, tests and rv) */
    fun rec(shared: Boolean): State {
        if (dial == Merge.BASE || shared) {
            Mj.obj(s, "done"); Mj.obj(s, "tests"); Mj.obj(s, "rv"); return s
        }
        val r = Mj.obj(Mj.obj(s, "dl"), dial)
        Mj.obj(r, "done"); Mj.obj(r, "tests"); Mj.obj(r, "rv"); return r
    }
}

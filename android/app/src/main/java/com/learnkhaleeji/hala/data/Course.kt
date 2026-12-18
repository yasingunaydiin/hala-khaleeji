package com.learnkhaleeji.hala.data

import android.content.Context
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.jsonPrimitive

/* The course, read from the files tools/export-app.js makes out of the website's src/data.
   The fields keep the website's short names, so the two are easy to compare. */

@Serializable data class Msa(val ar: String, val tr: String = "", val note: String = "")
@Serializable data class Item(
    val ar: String, val tr: String = "", val en: String = "", val note: String = "",
    val c: String = "", val rg: String = "", val cs: List<String> = emptyList(), val az: String = "",
    val msa: Msa? = null,
) { fun field(m: String) = when (m) { "tr" -> tr; "az" -> az; else -> en } }
@Serializable data class Said(val ar: String, val tr: String = "", val en: String = "")
@Serializable data class Chat(val them: Said, val you: Said)
@Serializable data class Ask(val p: String, val ans: String)
@Serializable data class ReadQ(val msg: String = "", val p: String, val ans: String, val wrong: List<String>)
@Serializable data class TalkLine(val sp: String, val ar: String, val tr: String = "", val en: String = "")
@Serializable data class Fill(val s: String, val ans: String, val wrong: List<String>, val tr: String = "", val en: String = "", val full: String)
@Serializable data class Form(val ar: String, val tr: String = "")
@Serializable data class Six(val en: String, val forms: Map<String, Form>)
@Serializable data class Link(val n: String, val u: String)
@Serializable data class Explain(val t: String, val lk: List<Link> = emptyList())

@Serializable data class Band(
    val id: String, val n: String, val arn: String = "", val g: String = "", val k: String = "V", val m: String = "en",
    val L: String = "", val rev: Int = 0, val P: Int = 0, val mot: String = "",
    val items: List<Item> = emptyList(), val chat: List<Chat> = emptyList(), val ask: List<Ask> = emptyList(),
    val qs: List<ReadQ> = emptyList(), val read: List<List<String>> = emptyList(), val talk: List<TalkLine> = emptyList(),
    val who: String = "", val fill: List<Fill> = emptyList(), val six: List<Six> = emptyList(), val ex: Explain? = null,
) {
    @kotlinx.serialization.Transient lateinit var unit: Unit
    @kotlinx.serialization.Transient var si: Int = 0
    val isLetters get() = k == "L"
    val glyph get() = g.ifEmpty { L.take(1) }
    /* the words wrong answers are picked from: the band's own for practice and country bands, otherwise the unit's */
    val pool: List<Item> get() = if (m != "en" || mot.isNotEmpty()) items else unit.pool
}

@Serializable data class Unit(
    val key: String, val lv: String = "A0", val li: Int = 0, val t: String, val ar: String = "", val c: String = "#b3261e",
    val sc: String = "", val shared: Int = 0, val free: Int = 0, val tip: String = "", val st: List<Band>,
) {
    /* the unit's words for wrong answers: every band with words, except practice bands */
    @kotlinx.serialization.Transient val pool: List<Item> = st.filter { it.items.isNotEmpty() && it.m == "en" }.flatMap { it.items }
    val isShared get() = shared == 1
    val isFree get() = free == 1
}

@Serializable data class Level(val id: String, val nm: String, val d: String)
/* the admin's "Coming up" list (src/data/gulfdays.js): yearly dates, Islamic dates and one-off events */
@Serializable data class GulfDay(val m: Int = 0, val d: Int = 0, val len: Int = 1, val from: String = "", val to: String = "",
                                 val name: String, val c: List<String> = emptyList(), val idea: String = "")
@Serializable data class Gulf(val yearly: List<GulfDay> = emptyList(), val hijri: List<GulfDay> = emptyList(), val events: List<GulfDay> = emptyList())
/* a special day (src/data/festive.js): when, its colours, the banner's art and words */
@Serializable data class FestDay(
    val key: String, val date: List<Int>? = null, val hijri: List<Int>? = null, val bg: String, val fg: String, val acc: String,
    val edge: String = "sadu", val points: Int = 0, val cf: List<String>? = null,
    val kick: String, val ar: String, val tr: String, val en: String, val wl: String = "", val word: List<String?>, val also: String = "",
)
@Serializable data class DialectInfo(val nm: String, val land: String)
@Serializable data class VoiceInfo(val loc: String, val f: String, val m: String)
@Serializable data class Letter(val ar: String, val nm: String, val tr: String = "", val hint: String = "", val w: String = "", val wt: String = "", val we: String = "", val forms: List<List<String>> = emptyList()) {
    /* how a letter's sound is shown: “b” in quotes; ʿain has no Latin letter, so its name instead */
    val sndLabel get() = "“" + (if (tr.any { it in 'a'..'z' || it in 'A'..'Z' }) tr else nm) + "”"
}

@Serializable data class Har(val k: String, val nm: String, val mk: String, val ar: String, val tr: String, val where: String = "", val say: String = "")

@Serializable data class Shared(
    val levels: List<Level>, val pass: Int, val lmax: Int,
    val dialects: Map<String, DialectInfo>, val voices: Map<String, VoiceInfo>, val defaultVoice: String,
    val letters: List<Letter>, val gloss: List<List<String>> = emptyList(),
    /* short vowels: the marks, the consonants and words they are practised on, and the examples on each mark's card */
    val harakat: List<Har> = emptyList(), val hc: List<List<String>> = emptyList(), val hw: List<List<String>> = emptyList(),
    val hex: Map<String, List<List<String>>> = emptyMap(),
    /* the profile's landmarks: each country's six names (drawings in lm/<country>-<n>.png) and its colour */
    val scenes: Map<String, List<String>> = emptyMap(), val scc: Map<String, String> = emptyMap(),
    val days: List<FestDay> = emptyList(),
    val gulf: Gulf = Gulf(),
)

@Serializable data class CourseFile(val dialect: String, val units: List<Unit>, val textCountries: Map<String, List<String>> = emptyMap())

class Course(val dialect: String, val units: List<Unit>, val textCountries: Map<String, List<String>>) {
    val flat: List<Band> = units.flatMap { u -> u.st.mapIndexed { i, b -> b.unit = u; b.si = i; b } }
    private val byId = flat.associateBy { it.id }
    fun band(id: String) = byId[id]
    fun unit(key: String) = units.firstOrNull { it.key == key }
    fun levelUnits(lv: String) = units.filter { it.lv == lv }
}

object Content {
    internal val json = Json { ignoreUnknownKeys = true; coerceInputValues = true }
    lateinit var shared: Shared; private set
    private val courses = HashMap<String, Course>()
    private lateinit var ctx: Context

    fun init(c: Context) {
        ctx = c.applicationContext
        shared = json.decodeFromString(read("content/shared.json"))
    }
    private fun read(path: String) = ctx.assets.open(path).bufferedReader().use { it.readText() }

    /* the course in one dialect: read once, then kept */
    @Synchronized fun course(dialect: String): Course = courses.getOrPut(dialect) {
        val f = json.decodeFromString<CourseFile>(read("content/course-$dialect.json"))
        Course(f.dialect, f.units, f.textCountries)
    }
    val letterBy by lazy { shared.letters.associateBy { it.ar } }
}

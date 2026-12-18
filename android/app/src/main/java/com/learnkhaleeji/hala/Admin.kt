package com.learnkhaleeji.hala

import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import com.google.firebase.firestore.QuerySnapshot
import com.learnkhaleeji.hala.data.Band
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.Unit
import com.learnkhaleeji.hala.sync.Cloud
import com.learnkhaleeji.hala.sync.Js
import com.learnkhaleeji.hala.sync.Merge
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.tasks.await
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import java.time.Instant
import java.time.LocalDate
import java.time.ZoneId

/* What only the admin can read (src/account/admin.js): everyone's saved progress, "Soon" votes, home screen asks,
   account dates and tagged-link visits, turned into totals (src/core/stats.js), and the problem reports from lessons.
   firestore.rules allows these reads for the admin's user id only. */
object Admin {
    const val UID = "IsOW7gxWOzbLwftw9asEIxqu5h22"   /* admin in src/config.js; firestore.rules has the same id */
    /* debug builds only: `--ez admin true` shows the tab while signed out, to check its layout (its data can't load then) */
    var preview = false
    fun isAdmin(uid: String?) = uid == UID || preview
    private val db get() = FirebaseFirestore.getInstance()

    class Data(val states: List<JsonObject>, val votes: List<List<String>>, val asks: List<Map<String, Any?>>, val made: List<Long>,
               val visits: List<String>, val signups: List<String>)
    /* everyone's progress (with their dialect copy added), votes, asks and where they came from, leaving out the admin's own */
    suspend fun data(): Data = coroutineScope {
        val p = async { db.collection("progress").get().await() }
        val w = async { db.collection("wants").get().await() }
        val a = async { db.collection("asks").get().await() }
        /* these are extra: if they can't be read, the rest still shows */
        val j = async { runCatching { db.collection("joined").get().await() }.getOrNull() }
        val dd = async { runCatching { db.collection("dialects").get().await() }.getOrNull() }
        val vv = async { runCatching { db.collection("visits").get().await() }.getOrNull() }
        val dia = dd.await()?.documents?.associate { it.id to Cloud.toJson(it.data) } ?: emptyMap()
        val states = p.await().documents.filter { it.id != UID }.mapNotNull { d ->
            (d.get("state")?.let { Cloud.toJson(it) } as? JsonObject)?.let { Merge.withDial(it, dia[d.id]) }
        }
        @Suppress("UNCHECKED_CAST")
        val votes = w.await().documents.filter { it.id != UID }.map { (it.get("lv") as? List<String>) ?: emptyList() }
        val asks = a.await().documents.filter { it.id != UID }.map { it.data ?: emptyMap() }
        val js = j.await()?.documents?.filter { it.id != UID } ?: emptyList()
        val made = js.mapNotNull { (it.get("made") as? Number)?.toLong()?.takeIf { m -> m > 0 } }
        val signups = js.mapNotNull { it.getString("src")?.takeIf { s -> s.isNotEmpty() } }
        val visits = vv.await()?.documents?.mapNotNull { it.getString("src")?.takeIf { s -> s.isNotEmpty() } } ?: emptyList()
        Data(states, votes, asks, made, visits, signups)
    }

    /* ---- the totals (src/core/stats.js) ---- */
    class Furthest(val lv: String, val t: String, val n: Int)
    class BandN(val n: String, val done: Int)
    class UnitN(val lv: String, val t: String, val started: Int, val woven: Int, val test: Int, val bands: List<BandN>)
    class Stats(val n: Int, val started: Int, val active1: Int, val active7: Int, val active30: Int, val streak3: Int,
                val medXP: Int, val maxXP: Int, val medBands: Int, val bandsTotal: Int, val furthest: List<Furthest>, val units: List<UnitN>,
                val side: List<BandN>, val sideStarted: Int, val goals: List<Pair<String, Int>>, val voices: List<Pair<String, Int>>,
                val dialects: List<Pair<String, Int>>, val noDialect: Int, val twoDialects: Int, val looseMed: Int)

    private fun median(a: List<Int>): Int = if (a.isEmpty()) 0 else a.sorted()[a.size / 2]
    private fun num(e: JsonElement?) = Js.num(e).let { if (it.isNaN()) 0.0 else it }
    private fun obj(e: JsonElement?) = e as? JsonObject ?: JsonObject(emptyMap())
    private fun <T> tally(xs: List<T>): List<Pair<T, Int>> = xs.groupingBy { it }.eachCount().entries.sortedByDescending { it.value }.map { it.key to it.value }

    fun stats(L: List<JsonObject>, course: com.learnkhaleeji.hala.data.Course = Hala.course, pass: Int = Content.shared.pass,
              today: LocalDate = LocalDate.now()): Stats {
        val flat = course.flat; val units = course.units
        fun daysAgo(x: JsonElement?): Long = if (!Js.truthy(x)) Long.MAX_VALUE else today.toEpochDay() - Js.dv(x)
        /* a band or test counts if it is done in any dialect: the fields at the top, or one of dl */
        fun recs(s: JsonObject) = listOf(s) + obj(s["dl"]).values.map { obj(it) }
        fun did(s: JsonObject, b: Band) = recs(s).any { num(obj(it["done"])[b.id]) > 0 }
        fun passed(s: JsonObject, u: Unit) = recs(s).any { num(obj(it["tests"])[u.key]) >= pass }
        fun nDone(s: JsonObject) = flat.count { did(s, it) }
        val started = L.filter { nDone(it) > 0 }
        val main = flat.filter { !it.unit.isFree }; val mainU = units.filter { !it.isFree }
        /* each learner's furthest finished band in the main course, counted by unit (null: only side trips) */
        val far = HashMap<Unit?, Int>()
        started.forEach { s -> var u: Unit? = null; main.forEach { b -> if (did(s, b)) u = b.unit }; far[u] = (far[u] ?: 0) + 1 }
        return Stats(
            n = L.size, started = started.size,
            active1 = L.count { daysAgo(it["last"]) <= 1 }, active7 = L.count { daysAgo(it["last"]) <= 7 }, active30 = L.count { daysAgo(it["last"]) <= 30 },
            streak3 = L.count { num(it["streak"]) >= 3 && daysAgo(it["last"]) <= 1 },
            medXP = median(started.map { num(it["xp"]).toInt() }), maxXP = maxOf(0, L.maxOfOrNull { num(it["xp"]).toInt() } ?: 0),
            medBands = median(started.map { nDone(it) }), bandsTotal = flat.size,
            furthest = mainU.filter { far.containsKey(it) }.map { Furthest(it.lv, it.t, far[it]!!) } + (far[null]?.let { listOf(Furthest("", "Only side trips", it)) } ?: emptyList()),
            units = mainU.map { u -> UnitN(u.lv, u.t, L.count { s -> u.st.any { did(s, it) } }, L.count { s -> u.st.all { did(s, it) } }, L.count { passed(it, u) },
                u.st.map { b -> BandN(b.n, L.count { did(it, b) }) }) },
            side = flat.filter { it.unit.isFree }.map { b -> BandN(b.n, L.count { did(it, b) }) },
            sideStarted = L.count { s -> flat.any { it.unit.isFree && did(s, it) } },
            goals = tally(L.map { "${num(it["goal"]).toInt().takeIf { g -> g != 0 } ?: 30} XP" }),
            voices = tally(L.map { Js.str(it["vc"]).takeIf { v -> Js.truthy(it["vc"]) } ?: "kw-m" }),
            dialects = tally(L.filter { num(it["dlt"]) != 0.0 }.map { Js.str(it["dial"]).takeIf { d -> Js.truthy(it["dial"]) } ?: "kw" }),
            noDialect = L.count { num(it["dlt"]) == 0.0 },
            twoDialects = L.count { s -> obj(s["dl"]).values.any { obj(obj(it)["done"]).isNotEmpty() } },
            looseMed = median(L.map { s -> recs(s).sumOf { obj(it["rv"]).size } }),
        )
    }
    /* votes counted by level */
    fun wantTally(lists: List<List<String>>) = lists.flatten().groupingBy { it }.eachCount()
    class Asks(val tapped: Int, val accepted: Int, val dismissed: Int, val home: Int, val ios: Int, val android: Int, val either: Int)
    @Suppress("UNCHECKED_CAST")
    fun askTally(docs: List<Map<String, Any?>>): Asks {
        fun app(d: Map<String, Any?>) = (d["app"] as? List<String>) ?: emptyList()
        fun truthy(v: Any?) = v != null && v != false && v != "" && v != 0L && v != 0.0
        return Asks(docs.count { truthy(it["add"]) }, docs.count { it["add"] == "accepted" }, docs.count { it["add"] == "dismissed" },
            docs.count { truthy(it["home"]) }, docs.count { "ios" in app(it) }, docs.count { "android" in app(it) }, docs.count { app(it).isNotEmpty() })
    }
    class Day(val d: LocalDate, val n: Int)
    class Joins(val total: Int, val today: Int, val yesterday: Int, val week: Int, val month: Int, val days: List<Day>)
    /* new learners: account creation times counted by local day; days: the last n days, oldest first */
    fun joinTally(made: List<Long>, n: Int = 14, today: LocalDate = LocalDate.now()): Joins {
        val zone = ZoneId.systemDefault(); fun day(t: Long) = Instant.ofEpochMilli(t).atZone(zone).toLocalDate()
        val c = made.groupingBy { day(it) }.eachCount()
        fun since(k: Long) = made.count { !day(it).isBefore(today.minusDays(k)) }
        return Joins(made.size, c[today] ?: 0, c[today.minusDays(1)] ?: 0, since(6), since(29),
            (0 until n).map { i -> val d = today.minusDays((n - 1 - i).toLong()); Day(d, c[d] ?: 0) })
    }
    class Source(val src: String, val visits: Int, val signups: Int)
    fun sourceTally(visits: List<String>, signups: List<String>): List<Source> {
        val v = visits.groupingBy { it }.eachCount(); val j = signups.groupingBy { it }.eachCount()
        return (v.keys + j.keys).map { Source(it, v[it] ?: 0, j[it] ?: 0) }.sortedWith(compareByDescending<Source> { it.visits }.thenByDescending { it.signups })
    }
    /* how a source is named (sources.js) */
    private val NAMES = mapOf("cafe/qr" to "QR cards", "instagram/social" to "Instagram")
    fun sourceName(s: String): String { val p = s.split("/"); val n = NAMES[p.getOrElse(0) { "" } + "/" + p.getOrElse(1) { "" }]
        return if (n != null) n + (if (p.size > 2) " · " + p.drop(2).joinToString("/") else "") else s }

    /* the learner milestone everyone sees (milestones.js noteMilestone): the hundred reached, if higher than the saved one */
    suspend fun noteMilestone(count: Int) {
        val n = count / 100 * 100; if (n <= 100) return
        val d = db.collection("milestones").document("learners")
        val cur = (d.get().await().getLong("n") ?: 0L).toInt(); if (cur >= n) return
        d.set(mapOf("n" to n, "at" to FieldValue.serverTimestamp())).await()
    }

    /* ---- problem reports, newest first; Done deletes one and tells a signed-in reporter it's fixed ---- */
    class Rep(val id: String, val kind: String, val note: String, val lesson: String, val question: String, val answer: String, val picked: String,
              val uid: String, val at: java.util.Date?)
    suspend fun reports(n: Long = 50): List<Rep> {
        val q: QuerySnapshot = db.collection("reports").orderBy("at", Query.Direction.DESCENDING).limit(n).get().await()
        /* read loosely, like the website: a field of another type shows as text rather than failing the whole list */
        fun str(d: com.google.firebase.firestore.DocumentSnapshot, k: String) = d.get(k)?.let { if (it is String) it else it.toString() }.orEmpty()
        return q.documents.map { d -> Rep(d.id, str(d, "kind"), str(d, "note"), str(d, "lesson"), str(d, "question"), str(d, "answer"), str(d, "picked"),
            str(d, "uid"), (d.get("at") as? com.google.firebase.Timestamp)?.toDate()) }
    }
    suspend fun reportDone(r: Rep) {
        /* the "Fixed, thank you!" note (fixed.js); never blocks Done */
        if (r.uid.isNotEmpty()) runCatching {
            db.collection("fixed").document(r.uid).collection("notes").document(r.id)
                .set(mapOf("lesson" to r.lesson.take(200), "at" to FieldValue.serverTimestamp())).await()
        }
        db.collection("reports").document(r.id).delete().await()
    }
}

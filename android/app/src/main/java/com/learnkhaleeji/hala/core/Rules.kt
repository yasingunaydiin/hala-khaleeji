package com.learnkhaleeji.hala.core

import com.learnkhaleeji.hala.data.Band
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.Course
import com.learnkhaleeji.hala.data.Item
import com.learnkhaleeji.hala.data.Unit

/* What is done, open, next, and streaks and loose threads: src/core/progress.js and src/core/review.js. */
class Rules(private val store: Store, val course: Course, private val onRemoved: (String) -> kotlin.Unit = {}) {
    private val s get() = store.s
    val pass get() = Content.shared.pass
    val lmax get() = Content.shared.lmax

    fun rec(u: Unit?) = store.rec(u?.isShared == true)
    fun stars(b: Band) = Mj.n(Mj.obj(rec(b.unit), "done")[b.id]).toInt()
    fun isDone(b: Band) = Mj.n(Mj.obj(rec(b.unit), "done")[b.id]) != 0.0   /* !!(+done[id]||0) */
    /* the best test score, or null before the first try */
    fun testBest(u: Unit): Int? = Mj.obj(rec(u), "tests")[u.key]?.let { Mj.n(it).toInt() }
    fun testOk(u: Unit) = Mj.n(Mj.obj(rec(u), "tests")[u.key]) >= pass

    private val units get() = course.units
    private val flat get() = course.flat
    /* free units are side trips: the unit before a unit is the last one that isn't free */
    fun prevUnit(u: Unit): Unit? { for (i in units.indexOf(u) - 1 downTo 0) if (!units[i].isFree) return units[i]; return null }
    fun unitOpen(u: Unit): Boolean { val p = prevUnit(u); return p == null || u.isFree || testOk(p) || u.st.any { isDone(it) } }
    fun unlocked(i: Int): Boolean { val b = flat[i]; return if (b.si == 0) unitOpen(b.unit) else b.unit.isFree || isDone(flat[i - 1]) }
    fun testOpen(u: Unit) = u.st.all { isDone(it) } || testBest(u) != null

    sealed interface Next { val u: Unit }
    data class NextBand(val band: Int, override val u: Unit) : Next
    data class NextTest(override val u: Unit) : Next
    /* what to do next: the first band not yet woven, or a unit test still to pass */
    fun nextStep(): Next? {
        for (u in units) {
            if (u.isFree && u.st.none { isDone(it) }) continue
            val b = u.st.firstOrNull { !isDone(it) }
            if (b != null) { val i = flat.indexOf(b); return if (unlocked(i)) NextBand(i, u) else null }
            if (!testOk(u)) return NextTest(u)
        }
        return null
    }
    fun curIdx() = (nextStep() as? NextBand)?.band ?: -1
    fun lvUnits(id: String) = course.levelUnits(id)
    fun lvSteps(id: String) = lvUnits(id).sumOf { it.st.size + 1 }
    fun lvDone(id: String) = lvUnits(id).sumOf { u -> u.st.count { isDone(it) } + if (testOk(u)) 1 else 0 }
    fun curLevel(): String = nextStep()?.u?.lv ?: Content.shared.levels.last { lvUnits(it.id).isNotEmpty() }.id
    /* a jump test covers everything before this unit in its level, or the whole previous level for a level's first unit */
    fun jumpUnits(u: Unit): List<Unit> {
        val same = lvUnits(u.lv).filter { !it.isFree }; val i = same.indexOf(u)
        if (i > 0) return same.subList(0, i)
        val levels = Content.shared.levels; val li = levels.indexOfFirst { it.id == u.lv }
        for (k in li - 1 downTo 0) { val p = lvUnits(levels[k].id).filter { !it.isFree }; if (p.isNotEmpty()) return p }
        return emptyList()
    }
    /* a letter's (or "harakat"'s) practice level, 0 to lmax; kept for all dialects alike */
    fun lmOf(c: String) = minOf(lmax, Mj.n(Mj.obj(store.s, "lm")[c]).toInt())
    /* bands done in a dialect, shared ones counting in all (progress.js bandsIn); reads only, never adds a dialect */
    @Suppress("UNCHECKED_CAST")
    fun bandsIn(d: String): Int {
        val top = s["done"] as? Map<String, Any?> ?: emptyMap()
        val r = if (d == com.learnkhaleeji.hala.sync.Merge.BASE) top else ((s["dl"] as? Map<String, Any?>)?.get(d) as? Map<String, Any?>)?.get("done") as? Map<String, Any?> ?: emptyMap()
        return flat.count { b -> Mj.n((if (b.unit.isShared) top else r)[b.id]) != 0.0 }
    }
    fun unitDone(u: Unit) = u.st.all { isDone(it) }
    /* the band at the top of the profile: the one picked, if its unit is finished, else the latest woven (hdrStage) */
    fun hdrStage(): Band? = flat.firstOrNull { it.id == Mj.s(s["hdr"]) && unitDone(it.unit) } ?: flat.lastOrNull { isDone(it) }
    /* the landmark a unit brings to life, in the dialect's country (scenes.js lmOf): its index in lm/<country>-<n>.png */
    fun lmIndex(u: Unit): Int {
        val lu = units.filter { it.lv == u.lv && it.sc.isNotEmpty() }; val li = Content.shared.levels.indexOfFirst { it.id == u.lv }
        val n = Content.shared.scenes[store.dial]?.size ?: 6
        return (lu.indexOf(u) + maxOf(li, 0)) % n
    }
    fun learned(): Set<String> = flat.filter { it.isLetters && it.rev == 0 && isDone(it) }.flatMap { b -> b.L.map { it.toString() } }.toSet()

    /* streaks: a missed day is covered by a streak saver if one is left */
    private fun sav() = s["sav"].let { if (it == null) 0.0 else Mj.n(it) }
    private fun gapNow(): Long? = Mj.s(s["last"]).takeIf { Mj.truthy(s["last"]) }?.let { Days.between(it, Days.today()) }
    fun streakNow(): Int { val g = gapNow() ?: return 0; return if (g <= 1 || g - 1 <= sav()) Mj.n(s["streak"]).toInt() else 0 }
    data class StreakNews(val saved: Int, val earned: Boolean)
    /* when a lesson, test or review is finished */
    fun bumpStreak(): StreakNews {
        val t = Days.today(); val g = gapNow()
        var saved = 0; var earned = false
        if (Mj.s(s["last"]) == t) return StreakNews(0, false)
        val streak = Mj.n(s["streak"])
        if (g == 1L) s["streak"] = streak + 1
        else if (g != null && g - 1 <= sav()) {
            s["sav"] = sav() - (g - 1); s["streak"] = streak + 1; saved = (g - 1).toInt(); s["svd"] = "$t:${g - 1}"
        } else s["streak"] = 1.0
        s["last"] = t
        if (Mj.n(s["streak"]).toLong() % 7 == 0L && sav() < 2) { s["sav"] = sav() + 1; earned = true }
        return StreakNews(saved, earned)
    }
    fun goal() = Mj.n(s["goal"]).toInt().takeIf { it != 0 } ?: Store.GOAL
    fun todayXp() = if (Mj.s(s["day"]) == Days.today()) Mj.n(s["dx"]).toInt() else 0
    fun addXp(gain: Int) {
        s["xp"] = Mj.n(s["xp"]) + gain
        val t = Days.today()
        if (Mj.s(s["day"]) != t) { s["day"] = t; s["dx"] = 0.0 }
        s["dx"] = Mj.n(s["dx"]) + gain
    }

    /* loose threads: words got wrong come back in 2 days; right again: 5, then 12, then woven back in for good */
    private val gap = listOf(2, 5, 12)
    data class Found(val band: Band, val item: Item)
    fun findRv(k: String): Found? {
        val i = k.indexOf('~'); val b = course.band(k.substring(0, i)) ?: return null
        val it = b.items.firstOrNull { x -> x.ar == k.substring(i + 1) } ?: return null
        return Found(b, it)
    }
    private fun bandOf(k: String) = course.band(k.substring(0, k.indexOf('~')))
    private fun rvOf(k: String) = Mj.obj(rec(bandOf(k)?.unit), "rv")
    fun miss(k: String) { rvOf(k)[k] = linkedMapOf<String, Any?>("s" to 0.0, "d" to Days.plus(gap[0])) }
    @Suppress("UNCHECKED_CAST")
    fun rewoven(k: String) {
        val m = rvOf(k); val r = m[k] as? Map<String, Any?> ?: return
        val st = Mj.n(r["s"]).toInt()
        if (st + 1 >= gap.size) { m.remove(k); onRemoved(k) } else m[k] = linkedMapOf<String, Any?>("s" to (st + 1).toDouble(), "d" to Days.plus(gap[st + 1]))
    }
    /* every thread in the dialect being learned: its own, plus those of shared units */
    @Suppress("UNCHECKED_CAST")
    private fun allRv(): Map<String, Map<String, Any?>> {
        val top = Mj.obj(s, "rv") as Map<String, Map<String, Any?>>
        if (store.dial == com.learnkhaleeji.hala.sync.Merge.BASE) return top
        val o = LinkedHashMap<String, Map<String, Any?>>()
        for ((k, v) in top) if (bandOf(k)?.unit?.isShared == true) o[k] = v
        o.putAll(Mj.obj(rec(null), "rv") as Map<String, Map<String, Any?>>)
        return o
    }
    fun looseKeys() = allRv().keys.filter { findRv(it) != null }
    fun dueKeys(): List<String> {
        val m = allRv(); val today = Days.dv(Days.today())
        return m.keys.filter { findRv(it) != null && Days.dv(m[it]?.get("d")) <= today }.sortedBy { Days.dv(m[it]?.get("d")) }
    }
}

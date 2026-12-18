package com.learnkhaleeji.hala.lessons

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.learnkhaleeji.hala.Hala
import com.learnkhaleeji.hala.core.Mj
import com.learnkhaleeji.hala.core.Rules
import com.learnkhaleeji.hala.data.Band
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.Unit

/* One lesson, unit test or review, as src/lessons/runtime.js runs it: five lives, a missed question comes back once
   at the end, and finishing saves diamonds, XP, the streak and loose threads. */
class LessonRun private constructor(
    val st: Band, val pr: Boolean, qs0: List<Q>,
    val test: Test? = null, val review: List<String>? = null, val title: String = st.n,
    /* letter practice: the letter (or "harakat") and the level being practised */
    val drill: String? = null, val dlv: Int = 0, lives: Int = 5,
) {
    data class Test(val kind: String, val u: Unit, val units: List<Unit>)
    data class End(
        val title: String, val sub: String, val earned: Int = 0, val gain: Int, val accuracy: Int, val streak: Int,
        val note: String, val streakNote: String, val pct: Int = -1, val pass: Boolean = true, val ok: Int = 0, val of: Int = 0,
        val unitDone: Unit? = null, val rewoven: List<Triple<String, String, Boolean>> = emptyList(),
        val lvUp: Int = -1,
        val big: Boolean = false,   /* a test that opens a new level, or a jump: the big confetti */
    )

    val qs = mutableStateListOf<Q>().apply { addAll(qs0) }
    var n by mutableIntStateOf(0); private set
    var hearts by mutableIntStateOf(if (test != null) 1 else lives); private set
    val maxHearts = lives
    var mist = 0; private set
    var ok = 0; private set
    /* q: answering, next: answered (feedback shown), end: done, fail: out of lives */
    var state by mutableStateOf("q"); private set
    var right by mutableStateOf(false); private set
    var praise by mutableStateOf(""); private set
    var end by mutableStateOf<End?>(null); private set
    private val rbad = HashSet<String>()

    /* the same lesson built afresh, for "Try again" after running out of lives */
    var again: () -> LessonRun? = { null }; private set

    val q: Q get() = qs[n]
    val isTest get() = test != null
    val progress get() = if (state == "end") 1f else n.toFloat() / qs.size

    companion object {
        private val rules: Rules get() = Hala.rules
        fun lesson(i: Int, practice: Boolean): LessonRun {
            val st = Hala.course.flat[i]; val pr = practice || rules.isDone(st)
            return LessonRun(st, pr, Hala.questions.buildLesson(st, pr)).also { it.again = { lesson(i, practice) } }
        }
        fun unitTest(kind: String, key: String): LessonRun {
            val u = Hala.course.unit(key)!!; val units = if (kind == "unit") listOf(u) else rules.jumpUnits(u)
            return LessonRun(u.st.last(), false, Hala.questions.buildTest(units, if (kind == "unit") 15 else 20),
                test = Test(kind, u, units), title = if (kind == "unit") "Unit test: ${u.t}" else "Jump to ${u.t}").also { it.again = { unitTest(kind, key) } }
        }
        fun drillName(c: String) = if (c == "harakat") "Short vowels" else Content.letterBy.getValue(c).nm
        /* letter or short-vowel practice at the next level not yet done */
        fun drill(c: String): LessonRun {
            val lv = minOf(rules.lmOf(c), rules.lmax - 1); val C = Drills.LVL[lv]
            val qs = if (c == "harakat") Hala.drills.vowelQs(lv) else Hala.drills.drillQs(c, lv)
            return LessonRun(Hala.course.flat[0], true, qs, title = if (c == "harakat") "Short vowels" else "Letter " + drillName(c),
                drill = c, dlv = lv, lives = C.lives).also { it.again = { drill(c) } }
        }
        /* re-weave loose threads: up to 8 words that are due, two questions each, no new-word cards */
        fun review(): LessonRun? {
            val r = rules; val keys = r.dueKeys().take(8); if (keys.isEmpty()) return null
            val qs = keys.flatMap { k -> val f = r.findRv(k)!!; (if (f.band.m == "az") Hala.questions.azQs(f.item, f.band) else Hala.questions.vq(f.item, f.band)).filter { it.y == "mcq" }.shuffled().take(2) }
            return LessonRun(r.findRv(keys[0])!!.band, true, qs.shuffled(), review = keys, title = "Loose threads").also { it.again = { review() } }
        }
        private val PRAISE = listOf("Zain!", "Mumtaaz!", "Waayid zain!", "Tamaam!", "Shaatir!")
    }

    /* an answer: the option's key, the built words, or true for a finished match */
    fun check(answer: Any): Boolean {
        val q = q
        right = when (q.y) {
            "mcq" -> answer == q.ans
            "build" -> (answer as List<*>).joinToString(" ").lowercase() == q.ansList.joinToString(" ").lowercase()
            else -> true
        }
        state = "next"
        val r = rules
        if (right) { ok++; praise = PRAISE.random() }
        else {
            mist++
            if (q.rk.isNotEmpty()) { r.miss(q.rk); if (review != null) rbad += q.rk }
            if (test == null) {
                if (!Hala.testLives) hearts--
                if (!q.again && hearts > 0) qs += q.copy(again = true, opts = q.opts.shuffled(), bank = q.bank.shuffled())
            }
        }
        return right
    }
    /* a match round: a wrong pair is a mistake (no life lost); all matched counts as right, except in a test with a wrong pair */
    fun matchMiss() { mist++ }
    fun matched(hadError: Boolean) { state = "next"; right = true; if (!(isTest && hadError)) ok++; praise = "All pairs matched!" }
    fun introSeen() { state = "next" }
    fun next() {
        if (hearts <= 0) { state = "fail"; return }
        if (n + 1 >= qs.size) { finish(); return }
        n++; state = "q"
    }

    private fun streakNote(sk: Rules.StreakNews) = when {
        sk.saved > 1 -> "${sk.saved} streak savers kept your streak going."
        sk.saved == 1 -> "A streak saver kept your streak going."
        sk.earned -> "Seven days in a row! You earned a streak saver."
        else -> ""
    }
    private fun finish() {
        val r = rules
        when {
            test != null -> finishTest(r)
            review != null -> {
                val fixed = review.filter { it !in rbad }
                review.forEach { if (it in rbad) r.miss(it) else r.rewoven(it) }
                val gain = 5 + ok; r.addXp(gain); val sk = r.bumpStreak()
                Hala.save()
                end = End("Loose threads", "${fixed.size} of ${review.size} woven back in", gain = gain, accuracy = acc(), streak = Mj.n(Hala.store.s["streak"]).toInt(),
                    note = if (rbad.isEmpty()) "Every thread is back in your rug." else "The ones you missed come back in two days.", streakNote = streakNote(sk),
                    rewoven = review.mapNotNull { k -> r.findRv(k)?.let { Triple(it.item.ar, it.item.en.ifEmpty { it.item.tr }, k !in rbad) } })
            }
            drill != null -> {
                val earned = if (mist <= 1) 3 else if (mist <= 3) 2 else 1
                val gain = 5 + ok
                val lm = Mj.obj(Hala.store.s, "lm"); val b = r.lmOf(drill)
                val lvUp = if (b < r.lmax) { lm[drill] = (b + 1).toDouble(); b } else -1
                r.addXp(gain); val sk = r.bumpStreak()
                Hala.save()
                val now = r.lmOf(drill)
                end = End("Practice done", "You went over: $title", earned = earned, gain = gain, accuracy = acc(), streak = Mj.n(Hala.store.s["streak"]).toInt(),
                    note = when { lvUp == r.lmax - 1 -> "You have mastered this ${if (drill == "harakat") "skill" else "letter"}. Mabrook!"
                        lvUp < 0 -> "Already mastered. Practise any time to keep it sharp."
                        else -> "Next time is level ${now + 1}: ${Drills.LVL[now].nm.lowercase()}. It will be a little harder." },
                    streakNote = streakNote(sk), lvUp = lvUp)
            }
            else -> {
                val earned = if (mist <= 1) 3 else if (mist <= 3) 2 else 1
                val gain = (if (pr) 5 else 10) + ok
                val was = st.unit.st.all { r.isDone(it) }
                val d = Mj.obj(r.rec(st.unit), "done"); d[st.id] = maxOf(Mj.n(d[st.id]), earned.toDouble())
                val unitNew = if (!was && st.unit.st.all { r.isDone(it) }) st.unit else null
                r.addXp(gain); val sk = r.bumpStreak()
                Hala.save()
                end = End(if (pr) "Practice done" else "Stage complete", (if (pr) "You went over" else "A new band for your rug") + ": " + st.n,
                    earned = earned, gain = gain, accuracy = acc(), streak = Mj.n(Hala.store.s["streak"]).toInt(),
                    note = if (earned < 3) "Practise this band again any time to earn all three diamonds." else "Perfect run. Yalla, on to the next stage.",
                    streakNote = streakNote(sk), unitDone = unitNew)
            }
        }
        state = "end"
    }
    private fun acc() = (ok + mist).let { if (it == 0) 100 else Math.round(ok * 100f / it) }

    /* tests: score out of 100, 80 passes; a pass opens the next unit (a jump also marks the skipped bands as woven) */
    private fun finishTest(r: Rules) {
        val (kind, u, units) = test!!
        val pct = Math.round(ok * 100f / qs.size); val pass = pct >= r.pass
        val all = Hala.course.units; val nextU = if (kind == "unit") all.getOrNull(all.indexOf(u) + 1) else u
        val before = kind == "unit" && r.testOk(u)
        fun bump(x: Unit) { val t = Mj.obj(r.rec(x), "tests"); t[x.key] = maxOf(Mj.n(t[x.key]), pct.toDouble()) }
        if (kind == "unit") bump(u)
        if (kind == "jump" && pass) units.forEach { x -> bump(x); val d = Mj.obj(r.rec(x), "done"); x.st.forEach { s -> if (!Mj.truthy(d[s.id])) d[s.id] = 1.0 } }
        val gain = if (pass) (if (kind == "jump") 30 else 20) else 5
        r.addXp(gain); val sk = r.bumpStreak()
        Hala.save()
        val newLv = pass && nextU != null && nextU.lv != u.lv && kind == "unit"
        val lvName = Content.shared.levels.firstOrNull { it.id == nextU?.lv }?.nm
        val msg = when {
            !pass -> "You need ${r.pass}% to pass. Go over the bands that felt hard, then retake the test whenever you like."
            kind == "jump" -> "You jumped ahead. Unit ${u.li + 1}, ${u.t}, is open, and the bands before it count as woven."
            before -> "You passed again. Nice and sharp."
            newLv -> "Level ${nextU!!.lv}, $lvName, is now open. Mabrook!"
            nextU != null -> "Unit ${nextU.li + 1}, ${nextU.t}, is now open."
            else -> "You have passed every unit test. Mabrook!"
        }
        end = End(if (pass) "Test passed" else "Not quite yet", title, gain = gain, accuracy = acc(), streak = Mj.n(Hala.store.s["streak"]).toInt(),
            note = msg, streakNote = streakNote(sk), pct = pct, pass = pass, ok = ok, of = qs.size, big = newLv || kind == "jump")
    }

    /* "Can't listen now": listening questions are skipped for this lesson and the next hour; no life is lost */
    fun dropListening() {
        Hala.listenOffUntil = System.currentTimeMillis() + 3600_000
        val skip = state == "q" && q.lis.isNotEmpty()
        val keep = qs.filterIndexed { i, x -> i < n || (i == n && !skip) || x.lis.isEmpty() }
        qs.clear(); qs.addAll(keep)
        if (skip) { if (n >= qs.size) finish() else state = "q" }
    }
}

package com.learnkhaleeji.hala.lessons

import com.learnkhaleeji.hala.data.Band
import com.learnkhaleeji.hala.data.Chat
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.Explain
import com.learnkhaleeji.hala.data.Form
import com.learnkhaleeji.hala.data.Har
import com.learnkhaleeji.hala.data.Item
import com.learnkhaleeji.hala.data.Letter
import com.learnkhaleeji.hala.data.Msa
import com.learnkhaleeji.hala.data.Said
import com.learnkhaleeji.hala.data.Six
import com.learnkhaleeji.hala.data.TalkLine
import com.learnkhaleeji.hala.data.Unit

/* Builds lesson and test questions, as src/lessons/questions.js and tests.js do. */

/* an answer option: k is what is compared, a what is shown, b a small line under it, ar = Arabic text */
/* mute: tapping it says nothing (letter practice, where hearing it would give the answer away); xl: extra large Arabic */
data class Opt(val k: String, val a: String, val b: String = "", val ar: Boolean = false, val sm: Boolean = false, val say: String = "",
               val mute: Boolean = false, val xl: Boolean = false)

data class Q(
    val y: String,                       /* intro, mcq, match, build */
    val p: String = "",                  /* the question */
    val s: String = "",                  /* a small line under it */
    val big: String = "", val bw: Boolean = false, val ph: Boolean = false, val lat: Boolean = false,
    val lis: String = "",                /* listening: the text to play */
    val say: String = "",                /* spoken after a right answer */
    val opts: List<Opt> = emptyList(),
    val ans: String = "", val ansList: List<String> = emptyList(), val show: String = "",
    val bank: List<String> = emptyList(), val arBuild: Boolean = false,
    val pairs: List<Pair<String, String>> = emptyList(),
    val rk: String = "",                 /* the loose-thread key of the word asked about */
    val msa: Msa? = null, val loc: String = "", val rg: String = "",
    val ctx: List<Said> = emptyList(),
    val hint: String = "",               /* "" none, "all" or "part": words of the sentence can be tapped */
    val gap: Boolean = false,            /* big is a fill-the-gap sentence with ___ */
    /* intro cards */
    val item: Item? = null, val letter: Letter? = null, val ex: Explain? = null, val har: Har? = null,
    val sayL: String = "",               /* match: what tapping a left card says, when not its own text */
    val pass: List<List<String>> = emptyList(), val talk: List<TalkLine> = emptyList(), val who: String = "",
    val six: Six? = null, val title: String = "",
    val again: Boolean = false,
)

class Questions(private val canHear: () -> Boolean) {
    companion object {
        val GULF = listOf("kw", "bh", "qa", "ae", "om", "sa")
        val CN = mapOf("kw" to "Kuwait", "bh" to "Bahrain", "qa" to "Qatar", "ae" to "the UAE", "om" to "Oman", "sa" to "Saudi Arabia")
        private val PUNCT = Regex("[?!.,؟،]")
        fun toks(s: String) = s.replace(PUNCT, "").split(Regex("\\s+")).filter { it.isNotEmpty() }
    }
    private val LET get() = Content.shared.letters
    private val LBY get() = Content.letterBy

    private fun <T> sh(a: List<T>) = a.shuffled()
    /* the right answer and up to three others, no two the same */
    private fun <T> uniqOpts(ans: T, pool: List<T>, f: (T) -> Opt): List<Opt> {
        val first = f(ans); val seen = hashSetOf(first.k); val o = arrayListOf(first)
        for (x in sh(pool)) { val v = f(x); if (v.k !in seen && o.size < 4) { seen += v.k; o += v } }
        return sh(o)
    }
    private val oName = { l: Letter -> Opt(k = l.nm, a = l.nm, b = l.sndLabel) }
    private val oLet = { l: Letter -> Opt(k = l.ar, a = l.ar, ar = true) }
    fun qName(l: Letter) = Q("mcq", p = "What is this letter called?", big = l.ar, say = l.ar, opts = uniqOpts(l, LET, oName), ans = l.nm, show = l.nm)
    fun qSound(l: Letter) = Q("mcq", p = "Which letter makes the sound ${l.sndLabel}?", s = l.hint, say = l.ar, opts = uniqOpts(l, LET, oLet), ans = l.ar, show = l.ar)
    fun qWord(l: Letter) = Q("mcq", p = "Which letter does this word start with?", big = l.w, bw = true, s = "${l.wt}, ${l.we}", say = l.w, opts = uniqOpts(l, LET, oLet), ans = l.ar, show = l.ar)
    fun qLisL(l: Letter) = Q("mcq", p = "Tap the letter you hear", lis = l.ar, opts = uniqOpts(l, LET, oLet), ans = l.ar, show = l.ar)
    private fun letterQs(l: Letter) = listOf(qName(l), qSound(l), qWord(l)) + if (canHear()) listOf(qLisL(l)) else emptyList()

    private fun oAr(x: Item) = Opt(k = x.ar, a = x.ar, ar = true, sm = x.ar.length > 6)
    /* the questions one word or phrase can ask */
    fun vq(it: Item, st: Band): List<Q> {
        val m = st.m; val pool = st.pool; val long = it.ar.length > 6
        val oM = { x: Item -> Opt(k = x.field(m), a = x.field(m), say = x.ar) }
        val q = arrayListOf(
            Q("mcq", p = if (m == "tr") "How do you read this?" else "What does this mean?", big = it.ar, bw = true, ph = long, say = it.ar, opts = uniqOpts(it, pool, oM), ans = it.field(m), show = it.field(m)),
            Q("mcq", p = if (m == "tr") "Which one reads “${it.tr}”?" else "How do you say “${it.en}”?", say = it.ar, opts = uniqOpts(it, pool, ::oAr), ans = it.ar, show = it.ar))
        if (canHear()) q += Q("mcq", p = "Tap what you hear", lis = it.ar, opts = uniqOpts(it, pool, ::oAr), ans = it.ar, show = it.ar)
        if (st.P == 1 && toks(it.en).size > 1) {
            val t = toks(it.en)
            val ex = sh(pool.flatMap { toks(it.en) }.distinct().filter { w -> t.none { v -> v.equals(w, ignoreCase = true) } }).take(3)
            q += Q("build", p = "Translate this sentence", big = it.ar, hint = "part", ph = true, s = it.tr, say = it.ar, bank = sh(t + ex), ansList = t, show = it.en)
        }
        if (st.P == 1 && toks(it.ar).size > 1) {
            val t = toks(it.ar)
            val ex = sh(pool.flatMap { toks(it.ar) }.distinct().filter { w -> w !in t }).take(3)
            q += Q("build", arBuild = true, p = "Write “${it.en}” in Arabic", s = "Hint: " + it.tr, say = it.ar, bank = sh(t + ex), ansList = t, show = it.ar)
        }
        val ms = if (st.unit.isShared) null else it.msa
        val out = q.map { x -> x.copy(rk = st.id + "~" + it.ar, msa = ms ?: x.msa) }.toMutableList()
        if (it.c.isNotEmpty()) out[0] = out[0].copy(loc = it.c, rg = it.rg)   /* only where the word itself is shown */
        return out
    }
    /* "Choose your reply" */
    fun chatQs(st: Band) = st.chat.map { c ->
        Q("mcq", p = "Choose your reply", ctx = listOf(c.them), say = c.you.ar, ans = c.you.ar, show = c.you.ar,
            opts = uniqOpts(c, st.chat) { x: Chat -> Opt(k = x.you.ar, a = x.you.ar, ar = true, sm = x.you.ar.length > 6, b = x.you.tr) })
    }
    /* "What would you say?" */
    fun askQs(st: Band) = st.ask.mapNotNull { a ->
        val it = st.items.firstOrNull { x -> x.ar == a.ans } ?: return@mapNotNull null
        Q("mcq", rk = st.id + "~" + a.ans, msa = it.msa, p = a.p, say = a.ans, ans = a.ans, show = a.ans,
            opts = uniqOpts(it, st.items) { x: Item -> Opt(k = x.ar, a = x.ar, ar = true, sm = x.ar.length > 6, b = x.tr) })
    }
    /* questions about a passage, a conversation or a message, with English answers */
    fun readQs(st: Band) = st.qs.map { x ->
        Q("mcq", p = x.p, big = x.msg, lat = x.msg.isNotEmpty(), pass = st.read, talk = st.talk, who = st.who,
            opts = sh((listOf(x.ans) + x.wrong).map { t -> Opt(k = t, a = t) }), ans = x.ans, show = x.ans)
    }
    fun fillQs(st: Band) = st.fill.map { f ->
        Q("mcq", p = "Fill the gap", big = f.s, gap = true, hint = "all", bw = true, ph = true, s = "“${f.en}”", say = f.full,
            opts = sh((listOf(f.ans) + f.wrong).map { a -> Opt(k = a, a = a, ar = true, sm = a.length > 6) }), ans = f.ans, show = f.full)
    }
    /* WhatsApp Arabic */
    fun azQs(it: Item, st: Band): List<Q> {
        val pool = st.pool; val oZ = { x: Item -> Opt(k = x.az, a = x.az) }
        val q = arrayListOf(
            Q("mcq", p = "What does this message say?", big = it.az, lat = true, opts = uniqOpts(it, pool) { x -> Opt(k = x.en, a = x.en) }, ans = it.en, show = it.en),
            Q("mcq", p = "Which Arabic matches this message?", big = it.az, lat = true, say = it.ar, opts = uniqOpts(it, pool, ::oAr), ans = it.ar, show = it.ar),
            Q("mcq", p = "How would you type this in a message?", big = it.ar, bw = true, ph = it.ar.length > 6, say = it.ar, opts = uniqOpts(it, pool, oZ), ans = it.az, show = it.az))
        if (canHear()) q += Q("mcq", p = "Which message says what you hear?", lis = it.ar, opts = uniqOpts(it, pool, oZ), ans = it.az, show = it.az)
        return q.map { it2 -> it2.copy(rk = st.id + "~" + it.ar) }
    }
    /* one word, six countries */
    private fun sixQs(st: Band, c: Six): Pair<List<Q>, List<Q>> {
        val other = st.six.filter { it != c }.flatMap { it.forms.values }; val own = c.forms.values.toList()
        val fo = { f: Form -> Opt(k = f.ar, a = f.ar, ar = true, sm = f.ar.length > 6, b = f.tr) }
        fun pickOpts(ans: Form): List<Opt> {
            val seen = hashSetOf(ans.ar); val o = arrayListOf(fo(ans))
            for (f in sh(own) + sh(other)) if (f.ar !in seen && o.size < 4) { seen += f.ar; o += fo(f) }
            return sh(o)
        }
        val how = GULF.map { k -> val f = c.forms.getValue(k); Q("mcq", p = "How do people in ${CN[k]} say “${c.en}”?", say = f.ar, opts = pickOpts(f), ans = f.ar, show = f.ar) }
        val where = GULF.filter { k -> GULF.count { j -> c.forms[j]?.ar == c.forms[k]?.ar } == 1 }.map { k ->
            val f = c.forms.getValue(k); val others = sh(GULF.filter { j -> c.forms[j]?.ar != f.ar }).take(3)
            Q("mcq", p = "Where would you hear this for “${c.en}”?", big = f.ar, bw = true, say = f.ar,
                opts = sh((listOf(k) + others).map { j -> Opt(k = CN.getValue(j), a = CN.getValue(j)) }), ans = CN.getValue(k), show = CN.getValue(k))
        }
        return how to where
    }
    private fun sixPairs(st: Band): List<Pair<String, String>> {
        val seen = HashSet<String>(); val out = ArrayList<Pair<String, String>>()
        for (it in sh(st.items)) if (it.cs.size == 1 && seen.add(it.cs[0])) out += it.ar to CN.getValue(it.cs[0])
        return out.take(5)
    }
    /* every question a band can ask (unit tests) */
    fun bandQs(st: Band): List<Q> {
        if (st.isLetters) {
            val ls = if (st.rev == 1) sh(LET).take(8) else st.L.map { LBY.getValue(it.toString()) }
            return ls.flatMap { letterQs(it) }
        }
        if (st.six.isNotEmpty()) return st.six.flatMap { c -> val (h, w) = sixQs(st, c); h + w }
        return st.items.flatMap { if (st.m == "az") azQs(it, st) else vq(it, st) } + chatQs(st) + askQs(st) + readQs(st) + fillQs(st)
    }

    /* a lesson: its explanation first, then new words two at a time, then mixed questions and a matching round */
    fun buildLesson(st: Band, pr: Boolean): List<Q> { val q = lessonQs(st, pr); return if (st.ex != null) listOf(Q("intro", ex = st.ex, title = st.n)) + q else q }
    private fun lessonQs(st: Band, pr: Boolean): List<Q> {
        val out = ArrayList<Q>(); var rest = ArrayList<Q>()
        if (st.six.isNotEmpty()) {
            for (c in sh(st.six)) { val (how, where) = sixQs(st, c); if (!pr) out += Q("intro", six = c); out += sh(sh(how).take(2) + sh(where).take(2)) }
            out += Q("match", pairs = sixPairs(st)); return out
        }
        if (st.isLetters && st.rev == 1) {
            val ls = sh(LET)
            return ls.take(12).map { sh(letterQs(it))[0] } + Q("match", pairs = ls.subList(12, 17).map { it.ar to it.nm })
        }
        if (st.read.isNotEmpty()) { out += Q("intro", pass = st.read, title = st.n); out += readQs(st) }
        if (st.talk.isNotEmpty()) { out += Q("intro", talk = st.talk, who = st.who, title = st.n); out += readQs(st) }
        if (st.isLetters) {
            val ls = st.L.map { LBY.getValue(it.toString()) }
            for (ch in ls.chunked(2)) {
                if (!pr) ch.forEach { out += Q("intro", letter = it) }
                ch.forEach { val qq = sh(letterQs(it)); out += qq[0]; rest.addAll(qq.drop(1)) }
            }
        } else {
            for (ch in st.items.take(6).chunked(2)) {
                if (!pr) ch.forEach { out += Q("intro", item = it) }
                ch.forEach { val qq = sh(if (st.m == "az") azQs(it, st) else vq(it, st)); out += qq[0]; rest.addAll(qq.drop(1)) }
            }
        }
        rest = if (st.P == 1) ArrayList(rest.filter { it.y == "build" } + rest.filter { it.y != "build" }) else ArrayList(sh(rest))
        val ex = if (st.isLetters) emptyList() else
            sh(chatQs(st) + askQs(st)).take(4) + sh(fillQs(st)).take(4) + (if (st.read.isNotEmpty() || st.talk.isNotEmpty()) emptyList() else readQs(st))
        out += sh(ex + rest.take(maxOf(3, (if (pr) 9 else 7) + 2 - ex.size)))
        out += Q("match", pairs = if (st.isLetters) sh(st.L.map { LBY.getValue(it.toString()) }).take(5).map { it.ar to it.nm }
            else sh(st.items).take(5).map { it.ar to it.field(st.m) })
        return out
    }

    /* unit tests and jump tests: n questions spread evenly over the bands, no hints, then a matching round */
    fun buildTest(units: List<Unit>, n: Int): List<Q> {
        val bands = units.flatMap { it.st }; val pools = bands.map { ArrayList(sh(bandQs(it))) }
        val out = ArrayList<Q>(); var k = 0
        while (out.size < n && pools.any { it.isNotEmpty() }) { val p = pools[k++ % pools.size]; if (p.isNotEmpty()) out += p.removeAt(p.size - 1) }
        val qs = sh(out).map { if (it.y == "mcq") it.copy(s = "") else it }.toMutableList()
        val items = sh(bands.flatMap { b ->
            when {
                b.isLetters -> if (b.rev == 1) emptyList() else b.L.map { val l = LBY.getValue(it.toString()); l.ar to l.nm }
                b.six.isNotEmpty() -> emptyList()
                else -> b.items.map { it.ar to it.field(b.m) }
            }
        })
        val seenL = HashSet<String>(); val seenR = HashSet<String>(); val pairs = ArrayList<Pair<String, String>>()
        for (pr in items) { if (pr.first in seenL || pr.second in seenR) continue; seenL += pr.first; seenR += pr.second; pairs += pr; if (pairs.size == 5) break }
        if (pairs.size >= 3) qs += Q("match", pairs = pairs)
        return qs
    }
}

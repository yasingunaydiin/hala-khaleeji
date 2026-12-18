package com.learnkhaleeji.hala.lessons

import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.Letter

/* Letter practice and short-vowel practice, harder at each of 5 levels: ports of src/lessons/letterDrill.js and vowelDrill.js. */
class Drills(private val canHear: () -> Boolean, private val words: () -> List<String>) {
    data class Lvl(val nm: String, val opts: Int, val lives: Int, val hints: Boolean, val intro: Boolean)

    companion object {
        /* level 1-5: what changes as a letter gets harder */
        val LVL = listOf(
            Lvl("Meet it", 3, 5, true, true),
            Lvl("Shapes", 4, 5, true, false),
            Lvl("Look-alikes", 4, 4, false, false),
            Lvl("Words", 4, 4, false, false),
            Lvl("Mastery", 4, 3, false, false))
        private val FAM = listOf("بتثني", "جحخ", "دذ", "رز", "سش", "صض", "طظ", "عغ", "فق", "كل", "هم", "وي")
        const val NJ = "اأدذرزو"
        private val POS = listOf("alone", "start", "middle", "end")
        private val ALIF = Regex("[اأإآ]")
        private val MARKS = Regex("[\u064B-\u0652؟?!.]")
    }
    private val LET get() = Content.shared.letters
    private val LBY get() = Content.letterBy
    private fun <T> sh(a: List<T>) = a.shuffled()
    private fun oName(l: Letter) = Opt(k = l.nm, a = l.nm, b = l.sndLabel)

    /* look-alike letters, from the same family of shapes */
    private fun kin(c: String) = FAM.filter { c in it }.joinToString("").map { it.toString() }.distinct().filter { it != c && LBY.containsKey(it) }
    private fun four(c: String, n: Int = 4): List<String> {
        val k = sh(kin(c)); val r = sh(LET.map { it.ar }.filter { it != c && it !in k })
        return sh(listOf(c) + (k + r).take(n - 1))
    }
    private fun hasL(w: String, c: String) = if (c == "ا") ALIF.containsMatchIn(w) else w.contains(c)
    private fun formOf(x: String, i: Int) = LBY.getValue(x).forms[i][1]

    fun drillQs(c: String, lv: Int = 0): List<Q> {
        val l = LBY.getValue(c); val F = l.forms; val nj = c in NJ; val C = LVL[minOf(lv, 4)]; val N = C.opts
        fun H(x: String) = if (C.hints) x else ""
        fun letOpts() = four(c, N).map { Opt(k = it, a = it, ar = true, mute = true) }
        fun formQ(i: Int) = Q("mcq", p = "Which is ${l.nm} at the ${POS[i]} of a word?",
            s = if (nj && i == 1 && lv < 3) "${l.nm} never joins the letter after it, so it keeps its full shape." else "",
            say = c, opts = four(c, N).map { Opt(k = it, a = formOf(it, i), ar = true, mute = true) }, ans = c, show = F[i][1])
        fun whichQ(i: Int) = Q("mcq", p = "Which letter is this?", s = H("It is written the way it looks in the ${POS[i]} of a word."),
            big = F[i][1], say = c, opts = four(c, N).map { oName(LBY.getValue(it)) }, ans = l.nm, show = l.nm)
        val vw = (LET.map { it.w } + words()).distinct().filter { w -> !w.any { it.isWhitespace() } && w.length > 2 && !MARKS.containsMatchIn(w) }
        val yes = sh(vw.filter { hasL(it, c) }); val no = vw.filter { !hasL(it, c) }
        /* harder levels pick wrong words that contain look-alike letters */
        val k = kin(c); val noK = sh(no.filter { w -> k.any { w.contains(it) } }); val noR = sh(no.filter { w -> k.none { w.contains(it) } })
        val used = HashSet<String>()
        fun bad(n: Int): List<String> {
            val src = if (lv >= 3) noK + noR else noR + noK
            return src.distinct().filter { it !in used }.take(n).also { used += it }
        }
        fun hasQ(w: String) = Q("mcq", p = "Which word has ${l.nm} in it?", s = H("Look at the start, the middle and the end."), say = w,
            opts = sh(listOf(w) + bad(N - 1)).map { Opt(k = it, a = it, ar = true) }, ans = w, show = w)
        val startW = (if (lv >= 3) sh(LET.filter { it.ar in k }) + sh(LET.filter { it.ar != c && it.ar !in k }) else sh(LET.filter { it.ar != c })).take(N - 1)
        fun find(p: String, t: String) = Q("mcq", p = p, s = H(t), say = c, opts = letOpts(), ans = c, show = c)
        fun lis() = Q("mcq", p = "Tap the letter you hear", lis = c, opts = letOpts(), ans = c, show = c)
        fun name() = Q("mcq", p = "What is this letter called?", big = c, say = c, opts = four(c, N).map { oName(LBY.getValue(it)) }, ans = l.nm, show = l.nm)
        fun startQ() = Q("mcq", p = "Which word starts with ${l.nm}?", s = H("${l.wt} means ${l.we}."), say = l.w,
            opts = sh(listOf(l.w) + startW.map { it.w }).map { Opt(k = it, a = it, ar = true) }, ans = l.w, show = l.w)
        val fin = if (nj) listOf(3) else listOf(1, 2, 3)          /* the shapes this letter has besides "alone" */
        var mid = mutableListOf<Q>()
        mid += find("Find ${l.nm}", "Look closely at the dots and the shape."); mid += name()
        if (canHear()) mid += lis()
        mid += formQ(fin[0])
        if (lv >= 1) fin.drop(1).forEach { mid += formQ(it) }
        mid += whichQ(if (nj) 3 else 2)
        if (lv >= 2) mid += whichQ(if (nj) 0 else 1)
        if (lv >= 3 && !nj) mid += whichQ(3)
        mid += startQ()
        repeat(if (lv >= 3) 3 else 2) { i -> yes.getOrNull(i)?.let { mid += hasQ(it) } }
        mid += find("Find ${l.nm} again", "Same letter, new neighbours.")
        if (canHear()) { mid += lis(); if (lv >= 2) mid += lis() }
        if (lv >= 4) { mid += name(); yes.getOrNull(3)?.let { mid += hasQ(it) } }
        /* from level 3 the order is mixed, so you cannot predict what comes next */
        if (lv >= 2) mid = mid.shuffled().toMutableList()
        val qs = mutableListOf<Q>()
        if (C.intro) qs += Q("intro", letter = l)
        qs += mid
        qs += Q("match", sayL = c, pairs = (if (nj) listOf(F[0], F[3]) else F).map { it[1] to it[0] })
        return qs
    }

    fun vowelQs(lv: Int = 0): List<Q> {
        val sd = Content.shared; val HBY = sd.harakat.associateBy { it.k }; val C = LVL[minOf(lv, 4)]
        fun H(x: String) = if (C.hints) x else ""
        val vs = sd.harakat.map { it.k }
        fun syl(c: List<String>, v: String) = c[0] + HBY.getValue(v).mk
        fun sylT(c: List<String>, v: String) = c[1] + HBY.getValue(v).tr
        fun vary(t: String): List<String> {
            val o = LinkedHashSet<String>(); val V = "aiu"
            for (i in t.indices) if (t[i] in V) for (v in V) if (v != t[i]) o += t.substring(0, i) + v + t.substring(i + 1)
            for (i in t.indices) for (j in i + 1 until t.length) if (t[i] in V && t[j] in V)
                for (a in V) for (b in V) o += t.substring(0, i) + a + t.substring(i + 1, j) + b + t.substring(j + 1)
            o -= t; return sh(o.toList())
        }
        fun cons() = sh(sd.hc)[0]
        /* 3 vowels on one consonant; at level 5 a look-alike consonant joins in */
        fun vopts(c: List<String>, v: String): List<Pair<List<String>, String>> {
            val o = vs.map { c to it }.toMutableList()
            if (C.opts > 3 && lv >= 4) o += sh(sd.hc.filter { it != c })[0] to v
            return sh(o)
        }
        fun arOpts(c: List<String>, v: String) = vopts(c, v).map { (cc, x) -> Opt(k = syl(cc, x), a = syl(cc, x), ar = true, mute = true, xl = true) }
        fun soundQ(): Q { val c = cons(); val v = vs.random()
            return Q("mcq", p = "How do you read this?", s = H("Look for the small mark above or below ${LBY.getValue(c[0]).nm}."), big = syl(c, v), say = syl(c, v),
                opts = vopts(c, v).map { (cc, x) -> Opt(k = sylT(cc, x), a = sylT(cc, x), say = syl(cc, x)) }, ans = sylT(c, v), show = sylT(c, v)) }
        fun pickQ(): Q { val c = cons(); val v = vs.random()
            return Q("mcq", p = "Which one reads “${sylT(c, v)}”?", say = syl(c, v), opts = arOpts(c, v), ans = syl(c, v), show = syl(c, v)) }
        fun lisQ(): Q { val c = cons(); val v = vs.random()
            return Q("mcq", p = "Tap what you hear", lis = syl(c, v), opts = arOpts(c, v), ans = syl(c, v), show = syl(c, v)) }
        fun nameQ(): Q { val c = cons(); val v = vs.random()
            return Q("mcq", p = "What is this mark called?", s = H("Above or below? Dash or curl?"), big = syl(c, v), say = syl(c, v),
                opts = sh(sd.harakat).map { Opt(k = it.nm, a = it.nm, b = "short “${it.tr}”") }, ans = HBY.getValue(v).nm, show = HBY.getValue(v).nm) }
        fun wordQ(): Q { val (a, t, e) = sh(sd.hw)[0]
            return Q("mcq", p = "How do you read this word?", s = H("It means “$e”."), big = a, bw = true, say = a,
                opts = sh(listOf(t) + vary(t).take(C.opts - 1)).map { Opt(k = it, a = it) }, ans = t, show = "$t ($e)") }
        fun wlisQ(): Q { val ws = sh(sd.hw)
            return Q("mcq", p = "Tap the word you hear", lis = ws[0][0], opts = sh(ws.take(C.opts)).map { Opt(k = it[0], a = it[0], ar = true, mute = true) },
                ans = ws[0][0], show = ws[0][0]) }
        val qs = mutableListOf<Q>()
        if (C.intro) sd.harakat.forEach { qs += Q("intro", har = it) }
        var mid = mutableListOf(soundQ(), soundQ(), nameQ(), pickQ())
        if (canHear()) { mid += lisQ(); mid += lisQ() }
        mid += nameQ(); mid += soundQ(); mid += pickQ()
        if (lv >= 1) { mid += wordQ(); mid += soundQ() }
        if (lv >= 2) { mid += wordQ(); mid += pickQ(); if (canHear()) { mid += lisQ(); mid += wlisQ() } }
        if (lv >= 3) { mid += wordQ(); mid += wordQ(); if (canHear()) mid += wlisQ() }
        if (lv >= 4) { mid += soundQ(); mid += wordQ(); mid += pickQ() }
        if (lv >= 2) mid = mid.shuffled().toMutableList()
        qs += mid
        val c = cons(); qs += Q("match", pairs = vs.map { syl(c, it) to sylT(c, it) })
        return qs
    }
}

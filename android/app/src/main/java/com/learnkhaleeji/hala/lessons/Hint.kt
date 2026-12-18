package com.learnkhaleeji.hala.lessons

import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.Course

/* Tap a word for its meaning (src/ui/hint.js): Arabic sentences in lessons are split into words (or whole known phrases);
   tapping one shows its transliteration, its meaning and its letters. Meanings come from the course's own words in the
   learner's dialect, then from the shared glossary. Never in tests. */
object Hint {
    data class Gloss(val tr: String, val en: String)
    /* a piece of a line: plain text (spaces), or a word to tap with its meaning if one is known */
    data class Seg(val text: String, val key: String = "", val g: Gloss? = null) { val word get() = key.isNotEmpty() }

    private val PUN = Regex("[?!.,؟،«»\"“”:()]"); private val MARKS = Regex("[\u064B-\u0652ـ]")
    fun clean(w: String) = MARKS.replace(PUN.replace(w, ""), "")

    private var ix: Map<String, Gloss> = emptyMap(); private var ixOf: Course? = null
    /* the course's words and phrases, built again when the dialect (and so the course) changes */
    private fun index(c: Course): Map<String, Gloss> {
        if (ixOf === c) return ix
        val m = LinkedHashMap<String, Gloss>()
        c.flat.forEach { s -> if (s.m == "tr") return@forEach
            s.items.forEach { it -> if (it.en.isEmpty()) return@forEach
                val k = it.ar.split(Regex("\\s+")).map(::clean).filter { it.isNotEmpty() }.joinToString(" ")
                if (k.isNotEmpty() && k !in m) m[k] = Gloss(it.tr, it.en) } }
        ix = m; ixOf = c; return m
    }
    private val gloss by lazy { Content.shared.gloss.associate { it[0] to Gloss(it.getOrElse(1) { "" }, it.getOrElse(2) { "" }) } }
    private fun base(c: Course, w: String) = index(c)[w] ?: gloss[w]

    /* il- takes on a "sun letter" after it: il- + naas → in-naas */
    private val SUN = Regex("^(sh|th|dh|[tdrzsṣḍṭẓln])"); private val ASSIM = Regex("^i[a-zṣḍṭẓ]{1,2}-")
    private fun joinTr(p: String, t: String): String {
        if (!p.endsWith("il-") || ASSIM.containsMatchIn(t)) return if (p.endsWith("il-") && ASSIM.containsMatchIn(t)) p.dropLast(3) + t else p + t
        val m = SUN.find(t); return if (m != null) p.dropLast(2) + m.groupValues[1] + "-" + t else p + t
    }
    /* small words joined to the front: و and, ال the, … */
    private val PRE = listOf(Triple("وال", "w-il-", "and the "), Triple("بال", "bil-", "in the "), Triple("لل", "lil-", "for the "),
        Triple("هال", "hal-", "this "), Triple("ال", "il-", "the "), Triple("و", "w-", "and "), Triple("ب", "b-", "with "))
    private val THE = Regex("^the ", RegexOption.IGNORE_CASE)
    fun look(c: Course, w: String): Gloss? {
        base(c, w)?.let { return it }
        for ((p, tr, en) in PRE) {
            if (!w.startsWith(p) || w.length < p.length + 2) continue
            val r = w.substring(p.length); val b = base(c, r) ?: (if (p.endsWith("ال")) null else base(c, "ال$r"))
            if (b != null) return Gloss(joinTr(tr, b.tr), if (THE.containsMatchIn(b.en) && en.endsWith("the ")) en.removeSuffix("the ") + b.en else en + b.en)
        }
        return null
    }

    /* a line of Arabic as tappable words; whole = false keeps a phrase that is the whole line from being one word
       (so a sentence to translate is not translated in one tap) */
    fun split(c: Course, text: String, whole: Boolean = true): List<Seg> {
        val parts = Regex("\\s+|[^\\s]+").findAll(text).map { it.value }.toList()
        val words = parts.withIndex().filter { it.value.isNotBlank() }.map { it.index to clean(it.value) }
        if (!whole && words.size < 2) return listOf(Seg(text))
        val out = parts.map { Seg(it) }.toMutableList<Seg?>(); val idx = index(c); var j = 0
        while (j < words.size) {
            var n = minOf(5, words.size - j); var g: Gloss? = null
            while (n > 1) {
                if (!whole && n == words.size) { n--; continue }
                val k = words.subList(j, j + n).joinToString(" ") { it.second }
                idx[k]?.let { g = it }; if (g != null) break; n--
            }
            if (g == null) { n = 1; g = words[j].second.takeIf { it.isNotEmpty() }?.let { look(c, it) } }
            val a = words[j].first; val b = words[j + n - 1].first
            val key = words.subList(j, j + n).joinToString(" ") { it.second }
            if (key.isNotEmpty()) {
                out[a] = Seg(parts.subList(a, b + 1).joinToString(""), key, g)
                for (x in a + 1..b) out[x] = null
            }
            j += n
        }
        return out.filterNotNull()
    }

    /* the letters of a word, by name */
    private val EXTRA = mapOf("أ" to "alif with hamza", "إ" to "alif with hamza", "آ" to "alif madda", "ة" to "taa marbooṭa (an “a” ending)",
        "ى" to "alif maqṣoora (an “a” ending)", "ء" to "hamza (a catch in the voice)", "ؤ" to "waaw with hamza", "ئ" to "yaa with hamza",
        "چ" to "chaa (the Gulf “ch”)", "گ" to "gaaf (a hard “g”)", "ڤ" to "vaa")
    fun letters(w: String): List<Pair<String, String>> = w.filter { !it.isWhitespace() }.map { it.toString() }
        .mapNotNull { ch -> (Content.letterBy[ch]?.nm ?: EXTRA[ch])?.let { ch to it } }
}

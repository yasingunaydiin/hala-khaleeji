package com.learnkhaleeji.hala.sync

import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import java.time.LocalDate

/* JavaScript's rules for values in saved progress, so Kotlin reads them exactly as the website does.
   Kotlin null stands for JavaScript's undefined (a missing field); JsonNull is a saved null. */
object Js {
    fun prop(e: JsonElement?, k: String): JsonElement? = (e as? JsonObject)?.get(k)

    /* Number(x) / +x */
    fun num(e: JsonElement?): Double = when (e) {
        null -> Double.NaN
        is JsonNull -> 0.0
        is JsonObject -> Double.NaN
        is JsonArray -> when (e.size) { 0 -> 0.0; 1 -> num(e[0].let { if (it is JsonArray || it is JsonObject) it else JsonPrimitive(str(it)) }); else -> Double.NaN }
        is JsonPrimitive -> if (e.isString) strToNum(e.content) else when (e.content) {
            "true" -> 1.0; "false" -> 0.0; else -> e.content.toDoubleOrNull() ?: Double.NaN
        }
    }

    /* String(x) for a primitive */
    fun str(e: JsonElement?): String = when (e) {
        null -> "undefined"
        is JsonNull -> "null"
        is JsonPrimitive -> if (e.isString) e.content else numText(e)
        is JsonArray -> e.joinToString(",") { if (it is JsonNull) "" else str(it) }
        is JsonObject -> "[object Object]"
    }
    private fun numText(p: JsonPrimitive): String {
        if (p.content == "true" || p.content == "false") return p.content
        val d = p.content.toDoubleOrNull() ?: return p.content
        return if (d == Math.floor(d) && !d.isInfinite() && Math.abs(d) < 1e21) d.toLong().toString() else d.toString()
    }

    fun strToNum(s0: String): Double {
        val s = s0.trim { it.isWhitespace() || it == '\uFEFF' }
        if (s.isEmpty()) return 0.0
        val lower = s.lowercase()
        if (lower.startsWith("0x")) return s.substring(2).toLongOrNull(16)?.toDouble() ?: Double.NaN
        if (lower.startsWith("0o")) return s.substring(2).toLongOrNull(8)?.toDouble() ?: Double.NaN
        if (lower.startsWith("0b")) return s.substring(2).toLongOrNull(2)?.toDouble() ?: Double.NaN
        if (s == "Infinity" || s == "+Infinity") return Double.POSITIVE_INFINITY
        if (s == "-Infinity") return Double.NEGATIVE_INFINITY
        if (!Regex("^[+-]?(\\d+\\.?\\d*|\\.\\d+)([eE][+-]?\\d+)?$").matches(s)) return Double.NaN
        return s.toDouble()
    }

    fun truthy(e: JsonElement?): Boolean = when (e) {
        null, is JsonNull -> false
        is JsonObject, is JsonArray -> true
        is JsonPrimitive -> if (e.isString) e.content.isNotEmpty() else when (e.content) {
            "true" -> true; "false" -> false; else -> num(e).let { it != 0.0 && !it.isNaN() }
        }
    }

    /* === for the values saved progress holds (objects are never equal to each other here) */
    fun strictEq(a: JsonElement?, b: JsonElement?): Boolean = when {
        a == null || b == null -> a == null && b == null
        a is JsonNull || b is JsonNull -> a is JsonNull && b is JsonNull
        a is JsonPrimitive && b is JsonPrimitive -> when {
            a.isString != b.isString -> false
            a.isString -> a.content == b.content
            isBool(a) || isBool(b) -> a.content == b.content
            else -> num(a) == num(b)
        }
        else -> false
    }
    private fun isBool(p: JsonPrimitive) = !p.isString && (p.content == "true" || p.content == "false")

    /* a < b */
    fun less(a: JsonElement?, b: JsonElement?): Boolean {
        val pa = toPrimitiveForCompare(a); val pb = toPrimitiveForCompare(b)
        if (pa is String && pb is String) return pa < pb
        val x = if (pa is String) strToNum(pa) else pa as Double
        val y = if (pb is String) strToNum(pb) else pb as Double
        return x < y
    }
    private fun toPrimitiveForCompare(e: JsonElement?): Any = when (e) {
        is JsonObject, is JsonArray -> str(e)
        is JsonPrimitive -> if (e.isString) e.content else num(e)
        else -> num(e)
    }

    /* a number back into JSON: whole numbers without ".0", as JavaScript writes them */
    fun number(d: Double): JsonPrimitive =
        if (!d.isNaN() && !d.isInfinite() && d == Math.floor(d) && Math.abs(d) < 9e15) JsonPrimitive(d.toLong()) else JsonPrimitive(d)

    /* dv in util.js: a "y-m-d" day as a number that sorts like the day (0 if there is none). JavaScript gives the time
       at local midnight; the day count since 1970 sorts the same way and gives the same whole days between two days. */
    fun dv(e: JsonElement?): Long {
        if (!truthy(e)) return 0
        val parts = str(e).split("-")
        fun part(i: Int) = if (i < parts.size) strToNum(parts[i]) else Double.NaN
        val y0 = part(0); val m = part(1); val d = part(2)
        if (y0.isNaN() || m.isNaN() || d.isNaN() || y0.isInfinite() || m.isInfinite() || d.isInfinite()) return 0
        val y = y0.toLong().let { if (it in 0..99) 1900 + it else it }   /* new Date(y,…) reads 0–99 as 1900–1999 */
        return try {
            /* new Date(y, m-1, d) lets the month and day run over (Feb 30 is Mar 2) */
            LocalDate.of(y.toInt(), 1, 1).plusMonths(m.toLong() - 1).plusDays(d.toLong() - 1).toEpochDay()
        } catch (_: Exception) { 0 }
    }
}

package com.learnkhaleeji.hala.sync

import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject

/* Merging two copies of a learner's saved progress, exactly as the website does (src/core/merge.js).
   It works on the saved JSON as it is, with JavaScript's rules for odd values (numbers saved as text,
   missing fields), so every result matches the website's. test/sync-cases.json checks this (MergeTest).
   Change merge.js and this file together, then run: node tools/sync-cases.js, and the Android tests. */
object Merge {
    val DIALECTS = setOf("kw", "bh", "qa", "ae", "om", "sa")
    const val BASE = "kw"

    fun okDial(d: JsonElement?): String {
        val s = (d as? JsonPrimitive)?.takeIf { it.isString }?.content ?: return BASE
        return if (s in DIALECTS) s else BASE
    }

    fun blank(): JsonObject = buildJsonObject {
        put("xp", 0); put("streak", 0); put("last", ""); put("day", ""); put("dx", 0)
        put("done", JsonObject(emptyMap())); put("hdr", ""); put("lm", JsonObject(emptyMap()))
        put("tests", JsonObject(emptyMap())); put("goal", 0); put("sav", 1); put("svd", "")
        put("rv", JsonObject(emptyMap())); put("vc", ""); put("vct", 0); put("dial", BASE); put("dlt", 0)
        put("dl", JsonObject(emptyMap()))
    }

    private fun kotlinx.serialization.json.JsonObjectBuilder.put(k: String, v: Number) = put(k, JsonPrimitive(v))
    private fun kotlinx.serialization.json.JsonObjectBuilder.put(k: String, v: String) = put(k, JsonPrimitive(v))

    private fun obj(e: JsonElement?): Map<String, JsonElement> = (e as? JsonObject) ?: emptyMap()
    /* Object.assign(blank(), x): x's own fields over the blank ones */
    private fun withBlank(x: JsonElement?): Map<String, JsonElement> = blank() + obj(x)
    /* `+x||0` */
    private fun num0(e: JsonElement?): Double = Js.num(e).let { if (it.isNaN()) 0.0 else it }

    /* best of two: for every key of b, the larger number; keys only in a stay as they are */
    fun maxMap(a: JsonElement?, b: JsonElement?): JsonObject {
        val o = LinkedHashMap(obj(a))
        for ((k, v) in obj(b)) o[k] = Js.number(maxOf(num0(o[k]), num0(v)))
        return JsonObject(o)
    }

    /* loose threads: keep every one; if both copies have it, the one further from being re-woven */
    fun rvMerge(a: JsonElement?, b: JsonElement?): JsonObject {
        val o = LinkedHashMap(obj(a))
        for ((k, y) in obj(b)) {
            val x = o[k]
            val ys = Js.prop(y, "s"); val xs = Js.prop(x, "s")
            val takeY = !Js.truthy(x) || Js.less(ys, xs) ||
                (Js.strictEq(ys, xs) && Js.dv(Js.prop(y, "d")) < Js.dv(Js.prop(x, "d")))
            o[k] = if (takeY) y else x!!
        }
        return JsonObject(o)
    }

    fun recMerge(a: JsonElement?, b: JsonElement?): JsonObject = JsonObject(mapOf(
        "done" to maxMap(Js.prop(a, "done"), Js.prop(b, "done")),
        "tests" to maxMap(Js.prop(a, "tests"), Js.prop(b, "tests")),
        "rv" to rvMerge(Js.prop(a, "rv"), Js.prop(b, "rv")),
    ))

    fun merge(a0: JsonElement?, b0: JsonElement?): JsonObject {
        val a = withBlank(a0); val b = withBlank(b0)
        val o = LinkedHashMap<String, JsonElement>()
        o["done"] = maxMap(a["done"], b["done"])
        o["xp"] = Js.number(maxOf(num0(a["xp"]), num0(b["xp"])))
        val s = if (Js.dv(a["last"]) >= Js.dv(b["last"])) a else b
        s["last"]?.let { o["last"] = it }
        s["streak"]?.let { o["streak"] = it }
        o["sav"] = s["sav"].let { if (it == null || it is JsonNull) JsonPrimitive(1) else it }
        o["svd"] = s["svd"].let { if (Js.truthy(it)) it!! else JsonPrimitive("") }
        o["goal"] = Js.number(listOf(s["goal"], a["goal"], b["goal"]).map { num0(it) }.firstOrNull { it != 0.0 } ?: 0.0)
        if (Js.strictEq(a["day"], b["day"])) {
            a["day"]?.let { o["day"] = it }
            o["dx"] = Js.number(maxOf(num0(a["dx"]), num0(b["dx"])))
        } else {
            val t = if (Js.dv(a["day"]) > Js.dv(b["day"])) a else b
            t["day"]?.let { o["day"] = it }; t["dx"]?.let { o["dx"] = it }
        }
        o["hdr"] = listOf(a["hdr"], b["hdr"]).firstOrNull { Js.truthy(it) } ?: JsonPrimitive("")
        run {
            val v = if (num0(b["vct"]) > num0(a["vct"])) b else a
            o["vc"] = v["vc"].let { if (Js.truthy(it)) it!! else JsonPrimitive("") }
            o["vct"] = Js.number(num0(v["vct"]))
        }
        run {
            val v = if (num0(b["dlt"]) > num0(a["dlt"])) b else a
            o["dial"] = JsonPrimitive(okDial(v["dial"]))
            o["dlt"] = Js.number(num0(v["dlt"]))
        }
        o["lm"] = maxMap(a["lm"], b["lm"])
        o["tests"] = maxMap(a["tests"], b["tests"])
        o["rv"] = rvMerge(a["rv"], b["rv"])
        val adl = obj(a["dl"]); val bdl = obj(b["dl"])
        o["dl"] = JsonObject(LinkedHashMap<String, JsonElement>().apply {
            for (d in LinkedHashSet(adl.keys + bdl.keys)) put(d, recMerge(adl[d], bdl[d]))
        })
        return JsonObject(o)
    }

    /* the dialect fields only (dialects/{uid} in the cloud) */
    fun dialPart(st: JsonElement?): JsonObject = JsonObject(buildMap {
        Js.prop(st, "dial")?.let { put("dial", it) }
        put("dlt", Js.number(num0(Js.prop(st, "dlt"))))
        put("dl", Js.prop(st, "dl").let { if (Js.truthy(it)) it!! else JsonObject(emptyMap()) })
    })

    /* adds a dialects/{uid} copy back into a state */
    fun withDial(st: JsonObject, p: JsonElement?): JsonObject {
        if (!Js.truthy(p)) return st
        val o = LinkedHashMap<String, JsonElement>(st)
        if (num0(Js.prop(p, "dlt")) > num0(st["dlt"])) {
            o["dial"] = JsonPrimitive(okDial(Js.prop(p, "dial")))
            o["dlt"] = Js.number(Js.num(Js.prop(p, "dlt")))
        }
        val dl = LinkedHashMap(obj(st["dl"]))
        for ((d, v) in obj(Js.prop(p, "dl"))) dl[d] = recMerge(dl[d], v)
        o["dl"] = JsonObject(dl)
        return JsonObject(o)
    }
}

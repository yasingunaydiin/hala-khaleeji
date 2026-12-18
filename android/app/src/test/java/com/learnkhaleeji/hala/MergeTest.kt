package com.learnkhaleeji.hala

import com.learnkhaleeji.hala.sync.Merge
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import org.junit.Assert.assertEquals
import org.junit.Assert.fail
import org.junit.Test
import java.io.File

/* The website's merge (src/core/merge.js) wrote test/sync-cases.json; Kotlin must give exactly the same results. */
class MergeTest {
    private val cases = Json.parseToJsonElement(File("../../test/sync-cases.json").readText()).jsonObject["cases"]!!.jsonArray

    /* the same JSON, with numbers compared as numbers (2 and 2.0 are the same) */
    private fun same(a: JsonElement?, b: JsonElement?): Boolean = when {
        a is JsonObject && b is JsonObject -> a.keys == b.keys && a.keys.all { same(a[it], b[it]) }
        a is JsonArray && b is JsonArray -> a.size == b.size && a.indices.all { same(a[it], b[it]) }
        a is JsonNull || b is JsonNull -> a is JsonNull && b is JsonNull
        a is JsonPrimitive && b is JsonPrimitive ->
            if (a.isString || b.isString) a.isString == b.isString && a.content == b.content
            else a.content == b.content || a.content.toDoubleOrNull() == b.content.toDoubleOrNull()
        else -> a == b
    }
    private fun nul(e: JsonElement?) = if (e is JsonNull) null else e

    @Test fun mergeMatchesWebsite() {
        assertEquals(409, cases.size)
        cases.forEachIndexed { i, c0 ->
            val c = c0.jsonObject
            val got = Merge.merge(nul(c["a"]), nul(c["b"]))
            if (!same(got, c["merged"])) fail("case $i merge\nwant ${c["merged"]}\ngot  $got")
            val b = nul(c["b"])
            val wd = Merge.withDial(got, b?.let { Merge.dialPart(JsonObject(Merge.blank() + it.jsonObject)) })
            if (!same(wd, c["withDial"])) fail("case $i withDial\nwant ${c["withDial"]}\ngot  $wd")
        }
    }
}

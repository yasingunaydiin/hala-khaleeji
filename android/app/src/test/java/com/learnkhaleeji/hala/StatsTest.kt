package com.learnkhaleeji.hala

import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.Course
import com.learnkhaleeji.hala.data.CourseFile
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.long
import org.junit.Assert.assertEquals
import org.junit.Test
import java.io.File
import java.time.LocalDate

/* The website's admin totals (src/core/stats.js) wrote test/stats-cases.json from 409 saved states;
   the app's Admin.stats must give the same numbers. */
class StatsTest {
    private val f = Json.parseToJsonElement(File("../../test/stats-cases.json").readText()).jsonObject
    private val today = LocalDate.parse(f["today"]!!.jsonPrimitive.content)
    private val course = Content.json.decodeFromString<CourseFile>(File("src/main/assets/content/course-kw.json").readText()).let { Course(it.dialect, it.units, it.textCountries) }
    private fun i(e: JsonElement?) = e!!.jsonPrimitive.int
    private fun pairs(e: JsonElement?) = e!!.jsonArray.map { p -> p.jsonArray[0].jsonPrimitive.content to i(p.jsonArray[1]) }

    @Test fun learnerTotals() {
        val states = f["states"]!!.jsonArray.map { it as JsonObject }
        val t = Admin.stats(states, course, 80, today); val w = f["stats"]!!.jsonObject
        for ((k, v) in mapOf("n" to t.n, "started" to t.started, "active1" to t.active1, "active7" to t.active7, "active30" to t.active30,
            "streak3" to t.streak3, "medXP" to t.medXP, "maxXP" to t.maxXP, "medBands" to t.medBands, "bandsTotal" to t.bandsTotal,
            "sideStarted" to t.sideStarted, "noDialect" to t.noDialect, "twoDialects" to t.twoDialects, "looseMed" to t.looseMed)) assertEquals(k, i(w[k]), v)
        assertEquals("furthest", w["furthest"]!!.jsonArray.map { val o = it.jsonObject; Triple(o["lv"]!!.jsonPrimitive.content, o["t"]!!.jsonPrimitive.content, i(o["n"])) },
            t.furthest.map { Triple(it.lv, it.t, it.n) })
        val wu = w["units"]!!.jsonArray
        assertEquals(wu.size, t.units.size)
        wu.forEachIndexed { k, e -> val o = e.jsonObject; val u = t.units[k]
            assertEquals(o["t"]!!.jsonPrimitive.content, listOf(i(o["started"]), i(o["woven"]), i(o["test"])) + (o["bands"] as JsonArray).map { i(it.jsonObject["done"]) },
                listOf(u.started, u.woven, u.test) + u.bands.map { it.done }) }
        assertEquals("side", w["side"]!!.jsonArray.map { i(it.jsonObject["done"]) }, t.side.map { it.done })
        assertEquals("goals", pairs(w["goals"]), t.goals); assertEquals("voices", pairs(w["voices"]), t.voices); assertEquals("dialects", pairs(w["dialects"]), t.dialects)
    }
    @Test fun newLearners() {
        val j = Admin.joinTally(f["made"]!!.jsonArray.map { it.jsonPrimitive.long }, today = today); val w = f["joins"]!!.jsonObject
        assertEquals(listOf(i(w["total"]), i(w["today"]), i(w["yesterday"]), i(w["week"]), i(w["month"])), listOf(j.total, j.today, j.yesterday, j.week, j.month))
        assertEquals(w["days"]!!.jsonArray.map { i(it.jsonObject["n"]) }, j.days.map { it.n })
    }
}

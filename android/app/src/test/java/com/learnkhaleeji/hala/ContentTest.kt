package com.learnkhaleeji.hala

import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.CourseFile
import com.learnkhaleeji.hala.data.Shared
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

/* Every content file tools/export-app.js writes must load in the app: a field the app can't read stops it at startup. */
class ContentTest {
    private val dir = File("src/main/assets/content")

    @Test fun sharedLoads() {
        val s = Content.json.decodeFromString<Shared>(File(dir, "shared.json").readText())
        assertTrue(s.letters.size == 28 && s.days.isNotEmpty() && s.scenes.isNotEmpty())
        /* every landmark has its drawing */
        s.scenes.forEach { (k, v) -> v.indices.forEach { i -> assertTrue("lm/$k-$i.png", File(dir, "lm/$k-$i.png").exists()) } }
    }
    @Test fun coursesLoad() {
        for (d in listOf("kw", "bh", "qa", "ae", "om", "sa")) {
            val f = Content.json.decodeFromString<CourseFile>(File(dir, "course-$d.json").readText())
            assertTrue(d, f.units.isNotEmpty())
            /* every band has its pattern */
            f.units.flatMap { it.st }.forEach { b -> assertTrue(b.id, File(dir, "pat/" + (if (b.mot.isNotEmpty()) "c-${b.mot}" else b.id) + ".png").exists()) }
        }
    }
}

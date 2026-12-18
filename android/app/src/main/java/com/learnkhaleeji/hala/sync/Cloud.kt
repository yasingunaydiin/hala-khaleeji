package com.learnkhaleeji.hala.sync

import com.google.firebase.Timestamp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.tasks.await
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

/* The cloud copy of a learner's progress, in the same documents the website uses:
   progress/{uid} = {state, updatedAt}, dialects/{uid} = {dial, dlt, dl, updatedAt}, profiles/{uid} = the card friends see.
   Saving reads the cloud copy and merges it in first (Merge.merge, the website's rules), so progress made on the
   website or another phone in the meantime is never written over. */
class Cloud(private val auth: FirebaseAuth, private val db: FirebaseFirestore) {
    data class Loaded(val progress: JsonObject?, val dialects: JsonObject?, val ok: Boolean)

    private fun progDoc(uid: String) = db.collection("progress").document(uid)
    private fun dialDoc(uid: String) = db.collection("dialects").document(uid)

    /* both documents at once; ok is false if progress couldn't be read (then nothing must be saved over it) */
    suspend fun load(uid: String): Loaded = coroutineScope {
        val p = async { runCatching { progDoc(uid).get().await() } }
        val d = async { runCatching { dialDoc(uid).get().await() } }
        val ps = p.await(); val ds = d.await().getOrNull()
        Loaded(
            progress = ps.getOrNull()?.takeIf { it.exists() }?.get("state")?.let { toJson(it) as? JsonObject },
            dialects = ds?.takeIf { it.exists() }?.data?.let { toJson(it) as? JsonObject },
            ok = ps.isSuccess,
        )
    }

    /* saves a state: merged with the cloud copy in one transaction; returns what was saved (the device takes it on) */
    suspend fun save(uid: String, local: JsonObject, removedRv: Set<String>): JsonObject {
        val saved = db.runTransaction { tx ->
            val snap = tx.get(progDoc(uid))
            val cloud = if (snap.exists()) snap.get("state")?.let { toJson(it) as? JsonObject } else null
            var out = if (cloud != null) Merge.merge(local, cloud) else local
            if (cloud != null && removedRv.isNotEmpty()) out = dropRv(out, removedRv)
            tx.set(progDoc(uid), mapOf("state" to toFirestore(out), "updatedAt" to FieldValue.serverTimestamp()))
            out
        }.await()
        /* the dialect copy (an older website tab saving progress/{uid} drops these fields; this keeps them) */
        if (Js.truthy(saved["dlt"]) || (saved["dl"] as? JsonObject)?.isNotEmpty() == true) runCatching {
            val dp = Merge.dialPart(saved)
            dialDoc(uid).set(mapOf("dial" to Merge.okDial(dp["dial"]), "dlt" to toFirestore(dp["dlt"]!!), "dl" to toFirestore(dp["dl"]!!),
                "updatedAt" to FieldValue.serverTimestamp())).await()
        }
        return saved
    }

    /* Reset progress: both documents written over with a fresh state, never merged */
    suspend fun overwrite(uid: String, st: JsonObject) {
        progDoc(uid).set(mapOf("state" to toFirestore(st), "updatedAt" to FieldValue.serverTimestamp())).await()
        val dp = Merge.dialPart(st)
        dialDoc(uid).set(mapOf("dial" to Merge.okDial(dp["dial"]), "dlt" to toFirestore(dp["dlt"]!!), "dl" to toFirestore(dp["dl"]!!),
            "updatedAt" to FieldValue.serverTimestamp())).await()
    }

    /* threads woven back in on this device stay gone, even if the cloud copy still had them */
    private fun dropRv(st: JsonObject, gone: Set<String>): JsonObject {
        fun clean(rv: JsonElement?) = JsonObject((rv as? JsonObject ?: JsonObject(emptyMap())).filterKeys { it !in gone })
        val o = LinkedHashMap(st); o["rv"] = clean(st["rv"])
        (st["dl"] as? JsonObject)?.let { dl -> o["dl"] = JsonObject(dl.mapValues { (_, r) -> (r as? JsonObject)?.let { JsonObject(it + ("rv" to clean(it["rv"]))) } ?: r }) }
        return JsonObject(o)
    }

    /* the card friends in a weaving circle see (circle.js publish): whole numbers, as the rules ask */
    suspend fun publish(uid: String, name: String, st: JsonObject, doneView: Map<String, Int>) = runCatching {
        fun int(k: String) = Js.num(st[k]).let { if (it.isNaN()) 0L else it.toLong() }
        db.collection("profiles").document(uid).set(mapOf(
            "name" to name.take(60), "streak" to int("streak"), "last" to (if (Js.truthy(st["last"])) Js.str(st["last"]) else ""),
            "sav" to (if (st["sav"] == null || st["sav"] is JsonNull) 0L else int("sav")), "xp" to int("xp"),
            "done" to doneView.mapValues { it.value.toLong() }, "hdr" to (st["hdr"] as? JsonPrimitive)?.content.orEmpty(),
            "updatedAt" to FieldValue.serverTimestamp())).await()
    }

    val user: FirebaseUser? get() = auth.currentUser

    companion object {
        /* Firestore values -> JSON */
        fun toJson(v: Any?): JsonElement = when (v) {
            null -> JsonNull
            is String -> JsonPrimitive(v)
            is Boolean -> JsonPrimitive(v)
            is Long -> JsonPrimitive(v)
            is Int -> JsonPrimitive(v)
            is Double -> Js.number(v)
            is Number -> Js.number(v.toDouble())
            is Map<*, *> -> JsonObject(v.entries.associate { (k, x) -> k.toString() to toJson(x) })
            is List<*> -> JsonArray(v.map { toJson(it) })
            is Timestamp -> JsonPrimitive(v.toDate().time)
            else -> JsonPrimitive(v.toString())
        }
        /* JSON -> Firestore values: whole numbers as integers, like the website's writes */
        fun toFirestore(e: JsonElement): Any? = when (e) {
            is JsonNull -> null
            is JsonObject -> e.mapValues { toFirestore(it.value) }
            is JsonArray -> e.map { toFirestore(it) }
            is JsonPrimitive -> when {
                e.isString -> e.content
                e.content == "true" -> true
                e.content == "false" -> false
                else -> e.content.toLongOrNull() ?: e.content.toDoubleOrNull()
            }
        }
    }
}

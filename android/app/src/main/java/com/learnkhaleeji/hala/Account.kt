package com.learnkhaleeji.hala

import com.google.firebase.auth.AuthCredential
import com.google.firebase.auth.EmailAuthProvider
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.userProfileChangeRequest
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.tasks.await
import java.security.SecureRandom

/* The account side of the profile, in the same Firestore documents as the website:
   name, password and email changes and deleting the account (src/ui/accountEdit.js, src/account/session.js),
   and weaving circles (src/account/circle.js). */
object Account {
    private val db get() = FirebaseFirestore.getInstance()
    private val me: FirebaseUser get() = Hala.me ?: error("signed out")

    val hasPassword get() = Hala.me?.providerData?.any { it.providerId == "password" } == true
    val hasGoogle get() = Hala.me?.providerData?.any { it.providerId == "google.com" } == true

    suspend fun setName(name: String) {
        me.updateProfile(userProfileChangeRequest { displayName = name }).await()
        Hala.nameChanged()
    }
    /* Firebase only allows these right after signing in, so each confirms who you are first */
    private suspend fun reauth(cur: String) = me.reauthenticate(EmailAuthProvider.getCredential(me.email ?: "", cur)).await()
    suspend fun changePassword(cur: String, new: String) { reauth(cur); me.updatePassword(new).await() }
    suspend fun changeEmail(cur: String, to: String) { reauth(cur); me.verifyBeforeUpdateEmail(to).await() }
    suspend fun sendReset() { Hala.auth!!.sendPasswordResetEmail(me.email ?: "").await() }

    /* deletes everything stored for this learner, then the account itself (session.js deleteAccount).
       With a password, or a fresh Google credential for accounts without one. */
    suspend fun delete(password: String?, google: AuthCredential?) {
        val u = me; val uid = u.uid
        if (password != null) reauth(password) else if (google != null) u.reauthenticate(google).await()
        Hala.deleting = true
        try {
            forgetMe(uid)
            for (c in listOf("wants", "asks", "joined")) runCatching { db.collection(c).document(uid).delete().await() }
            runCatching { val n = db.collection("fixed").document(uid).collection("notes").get().await(); n.documents.forEach { it.reference.delete().await() } }
            runCatching { db.collection("dialects").document(uid).delete().await() }
            db.collection("progress").document(uid).delete().await()
            u.delete().await()
            Hala.forgetDevice(uid)
        } finally { Hala.deleting = false }
    }

    /* ---- "Soon" votes on levels not written yet: wants/{uid} = {lv: ['B1', ...], at} (src/account/wants.js) ---- */
    private var wantsOf = ""; private var wants: Set<String>? = null
    suspend fun myWants(uid: String): Set<String> {
        if (wantsOf == uid) wants?.let { return it }
        val s = db.collection("wants").document(uid).get().await()   /* throws if it can't be read: then nothing is saved over it */
        @Suppress("UNCHECKED_CAST") val lv = ((s.get("lv") as? List<String>) ?: emptyList()).toSet()
        wantsOf = uid; wants = lv; return lv
    }
    suspend fun setWant(uid: String, id: String, on: Boolean) {
        val lv = myWants(uid).toMutableSet(); if (on) lv += id else lv -= id
        val d = db.collection("wants").document(uid)
        if (lv.isNotEmpty()) d.set(mapOf("lv" to lv.toList(), "at" to FieldValue.serverTimestamp())).await() else d.delete().await()
        wantsOf = uid; wants = lv
    }

    /* ---- when each learner made their account, for the admin's "new learners" counts: joined/{uid} = {made, at},
       written once at a sign-in, never changed (src/account/joined.js) ---- */
    suspend fun noteJoined(u: FirebaseUser, prefs: android.content.SharedPreferences) {
        val sent = prefs.getStringSet("joined", emptySet())!!
        if (u.uid in sent) return
        runCatching {
            val d = db.collection("joined").document(u.uid)
            if (!d.get().await().exists()) d.set(mapOf("made" to (u.metadata?.creationTimestamp ?: System.currentTimeMillis()), "at" to FieldValue.serverTimestamp())).await()
            prefs.edit().putStringSet("joined", sent + u.uid).apply()
        }
    }

    /* ---- weaving circles: codes/{code} -> uid, circles/{uid} = {code}, circles/{uid}/members/{friend}, profiles/{uid} ---- */
    const val MAXF = 50
    private const val ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"   /* no 0/O or 1/I, easy to read out */
    private val rnd = SecureRandom()
    private fun newCode() = (1..8).map { ABC[rnd.nextInt(32)] }.joinToString("")
    fun clean(s: String) = s.uppercase().filter { it in 'A'..'Z' || it in '0'..'9' }
    fun pretty(c: String) = if (c.length > 4) c.take(4) + "-" + c.drop(4) else c
    private fun cdoc(uid: String) = db.collection("circles").document(uid)
    private fun mem(uid: String, f: String) = cdoc(uid).collection("members").document(f)

    /* your invite code, made the first time you need it */
    suspend fun myCode(uid: String): String {
        val snap = cdoc(uid).get().await(); val old = snap.getString("code").orEmpty()
        if (old.isNotEmpty()) return old
        repeat(5) { i ->
            val c = newCode(); val b = db.batch()
            b.set(db.collection("codes").document(c), mapOf("uid" to uid)); b.set(cdoc(uid), mapOf("code" to c))
            try { b.commit().await(); return c } catch (e: Exception) { if (i == 4) throw e }   /* taken: try another */
        }
        error("no code")
    }
    class Why(val code: String) : Exception(code)
    /* use a friend's code: returns their uid, or throws Why with a reason */
    suspend fun addFriend(uid: String, raw: String): String {
        val code = clean(raw)
        if (!Regex("^[A-HJ-NP-Z2-9]{8}$").matches(code)) throw Why("bad")
        val own = db.collection("codes").document(code).get().await()
        if (!own.exists()) throw Why("none")
        val f = own.getString("uid").orEmpty()
        if (f == uid) throw Why("self")
        if (mem(uid, f).get().await().exists()) throw Why("already")
        if (cdoc(uid).collection("members").get().await().size() >= MAXF) throw Why("full")
        val b = db.batch(); val at = FieldValue.serverTimestamp()
        b.set(mem(uid, f), mapOf("code" to code, "at" to at)); b.set(mem(f, uid), mapOf("code" to code, "at" to at))
        b.commit().await(); return f
    }
    suspend fun removeFriend(uid: String, f: String) { val b = db.batch(); b.delete(mem(uid, f)); b.delete(mem(f, uid)); b.commit().await() }

    data class Friend(val uid: String, val name: String, val streak: Int, val last: String, val sav: Int, val xp: Int,
                      val done: Map<String, Int>, val hdr: String, val empty: Boolean)
    /* everyone in your circle with their card; people who removed you are tidied away */
    suspend fun friends(uid: String): List<Friend> = coroutineScope {
        val ms = cdoc(uid).collection("members").get().await()
        ms.documents.map { d -> async {
            try {
                val p = db.collection("profiles").document(d.id).get().await()
                if (!p.exists()) Friend(d.id, "", 0, "", 0, 0, emptyMap(), "", true)
                else Friend(d.id, p.getString("name").orEmpty(), (p.getLong("streak") ?: 0).toInt(), p.getString("last").orEmpty(),
                    (p.getLong("sav") ?: 0).toInt(), (p.getLong("xp") ?: 0).toInt(),
                    ((p.get("done") as? Map<*, *>) ?: emptyMap<String, Any>()).entries.associate { (k, v) -> k.toString() to ((v as? Number)?.toInt() ?: 0) },
                    p.getString("hdr").orEmpty(), false)
            } catch (e: Exception) { runCatching { mem(uid, d.id).delete() }; null }
        } }.awaitAll().filterNotNull()
    }
    /* deleting your account: leave every friend's circle, and remove your code, circle and card */
    private suspend fun forgetMe(uid: String) {
        val ms = cdoc(uid).collection("members").get().await(); val snap = cdoc(uid).get().await()
        val b = db.batch()
        ms.documents.forEach { b.delete(mem(it.id, uid)); b.delete(it.reference) }
        snap.getString("code")?.takeIf { it.isNotEmpty() }?.let { b.delete(db.collection("codes").document(it)) }
        b.delete(cdoc(uid)); b.delete(db.collection("profiles").document(uid))
        b.commit().await()
    }
}

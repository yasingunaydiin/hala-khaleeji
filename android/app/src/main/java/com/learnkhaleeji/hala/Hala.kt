package com.learnkhaleeji.hala

import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.google.firebase.FirebaseApp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.firestore.FirebaseFirestore
import com.learnkhaleeji.hala.core.Days
import com.learnkhaleeji.hala.core.Mj
import com.learnkhaleeji.hala.core.Rules
import com.learnkhaleeji.hala.core.Speaker
import com.learnkhaleeji.hala.core.Store
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.data.Course
import com.learnkhaleeji.hala.lessons.Questions
import com.learnkhaleeji.hala.sync.Cloud
import com.learnkhaleeji.hala.sync.Merge
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.serialization.json.JsonObject

/* The app's state: who is signed in, their progress, the course in their dialect, and saving.
   Follows src/account/session.js step by step, so progress behaves as on the website. */
object Hala {
    /* set only in debug builds by a test launch, see MainActivity */
    var testLives = false
    var demo = false; private set
    lateinit var store: Store; private set
    lateinit var speaker: Speaker; private set
    var cloud: Cloud? = null; private set
    var auth: FirebaseAuth? = null; private set
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)

    /* bumped after every change, so screens redraw */
    var version by mutableIntStateOf(0); private set
    var me by mutableStateOf<FirebaseUser?>(null); private set
    /* true until Firebase has said who is signed in, and while a learner's progress loads from the cloud */
    var waiting by mutableStateOf(true); private set
    var syncState by mutableStateOf(""); private set
    var listenOffUntil = 0L

    /* the uid whose cloud copy has been merged in: until it is, nothing is sent (it could overwrite another device's progress) */
    private var cloudIn = ""
    private val removedRv = HashSet<String>()

    val course: Course get() = Content.course(store.dial)
    val rules: Rules get() = Rules(store, course) { noteRemovedRv(it) }
    val questions = Questions { !speaker.muted && System.currentTimeMillis() > listenOffUntil }
    val drills = com.learnkhaleeji.hala.lessons.Drills({ !speaker.muted && System.currentTimeMillis() > listenOffUntil }) { course.flat.flatMap { b -> b.items.map { it.ar } } }
    /* a test run (testLives, debug builds only) stays signed out and on this device, so it never touches a real account */
    val accounts get() = auth != null && !testLives

    private lateinit var appCtx: Context
    fun init(ctx: Context) {
        appCtx = ctx.applicationContext
        Content.init(ctx)
        store = Store(ctx)
        speaker = Speaker(ctx)
        /* debug builds only: with files/demo on the device (adb shell run-as com.learnkhaleeji.hala touch files/demo) the app
           runs as a guest with its own copy, never signed in and never in touch with Firebase: for screenshots and test runs
           on a device where a real account is signed in. Remove the file and restart to get the real app back. */
        demo = ctx.applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE != 0 && java.io.File(ctx.filesDir, "demo").exists()
        if (demo) store.localKey = "hala-demo"
        if (!demo && FirebaseApp.getApps(ctx).isNotEmpty()) {
            auth = FirebaseAuth.getInstance(); cloud = Cloud(auth!!, FirebaseFirestore.getInstance())
        }
        /* the guest copy until we know who this is */
        store.set(Merge.merge(store.readLocal(store.localKey), null))
        applied()
        val a = auth
        if (a == null) { waiting = false; return }
        /* a returning learner on this device: show their saved copy at once, check sign-in in the background */
        a.currentUser?.let { u -> store.readLocal(Store.KEY + ":" + u.uid)?.takeIf { Mj.truthy(Mj.toM(it["dlt"])) }?.let {
            me = u; store.localKey = Store.KEY + ":" + u.uid; store.set(Merge.merge(it, null)); applied(); waiting = false
        } }
        a.addAuthStateListener { fa ->
            val u = fa.currentUser
            if (u != null && cloudIn != u.uid && !loadingUid(u.uid)) scope.launch { onUser(u) }
            else if (u == null && (me != null || waiting)) onSignedOut()
        }
    }

    private var loading = ""
    private fun loadingUid(uid: String) = loading == uid

    private suspend fun onUser(u: FirebaseUser) {
        loading = u.uid
        scope.launch { Account.noteJoined(u, appCtx.getSharedPreferences("hala-account", Context.MODE_PRIVATE)) }
        me = u; cloudIn = ""; store.localKey = Store.KEY + ":" + u.uid
        val mine = store.readLocal(store.localKey); val guest = store.readLocal(Store.KEY)
        var st: JsonObject = Merge.merge(mine, null)
        if (guest != null) st = Merge.merge(st, guest)
        /* this device has a copy with a dialect chosen: show it now rather than wait for the cloud */
        val early = mine != null && Mj.truthy(Mj.toM(mine["dlt"]))
        if (early) { store.set(st); applied(); waiting = false } else waiting = true
        val c = cloud!!
        val got = c.load(u.uid)
        loading = ""
        if (me?.uid != u.uid) return
        if (early) st = store.json()   /* with anything done while the cloud copy was on its way */
        if (got.ok) { got.progress?.let { st = Merge.merge(st, it) }; syncState = "saved" } else syncState = "error"
        got.dialects?.let { st = Merge.withDial(st, it) }
        store.set(st); cloudIn = if (got.ok) u.uid else ""
        if (guest != null) store.removeLocal(Store.KEY)
        waiting = false
        applied(); save()
    }

    private fun onSignedOut() {
        me = null; cloudIn = ""; waiting = false; removedRv.clear()
        com.learnkhaleeji.hala.ui.Cards.dropThanks()
        store.localKey = Store.KEY
        store.set(Merge.merge(store.readLocal(Store.KEY), null))
        applied()
    }

    /* after the state or dialect changes: the voice and the course follow */
    private fun applied() {
        speaker.mine = store.voice
        speaker.textCountries = course.textCountries
        version++
    }

    private var saveJob: Job? = null
    /* save in store.js: this device's copy now, the cloud copy shortly after (several changes in a row go as one) */
    var deleting = false
    /* bumped by a reset, so a cloud copy read before it is never merged back in */
    private var gen = 0
    fun save() {
        store.saveLocal(); version++
        val u = me ?: return; val c = cloud ?: return
        if (cloudIn != u.uid || deleting) return
        saveJob?.cancel()
        saveJob = scope.launch {
            delay(700); syncState = "saving"
            try {
                val sent = store.json(); val gone = HashSet(removedRv)
                val saved = c.save(u.uid, sent, gone)
                if (me?.uid != u.uid) return@launch
                /* take on anything another device had saved, keeping changes made here while saving */
                store.set(Merge.merge(store.json(), saved)); removedRv.removeAll(gone)
                store.saveLocal(); applied(); syncState = "saved"
                c.publish(u.uid, friendName(), store.json(), doneView())
            } catch (e: Exception) { syncState = "error" }
        }
    }
    fun noteRemovedRv(k: String) { removedRv += k }

    /* back in the app: take on what another device (the website, a tablet) saved meanwhile. The cloud copy is merged in,
       so nothing done on this device is lost; with threads re-woven here and not yet sent, a save does it instead,
       since a save drops those from the cloud copy as it merges. */
    private var lastRefresh = 0L
    fun refresh() {
        val u = me ?: return; val c = cloud ?: return
        if (cloudIn != u.uid || loading.isNotEmpty() || saveJob?.isActive == true) return
        val now = System.currentTimeMillis(); if (now - lastRefresh < 5_000) return
        lastRefresh = now
        if (removedRv.isNotEmpty()) { save(); return }
        val g0 = gen
        scope.launch {
            val got = try { c.load(u.uid) } catch (e: Exception) { return@launch }
            if (me?.uid != u.uid || g0 != gen || deleting || !got.ok || saveJob?.isActive == true || removedRv.isNotEmpty()) return@launch
            var st = store.json()
            got.progress?.let { st = Merge.merge(st, it) }
            got.dialects?.let { st = Merge.withDial(st, it) }
            store.set(st); store.saveLocal(); applied()
        }
    }

    /* dialAsk.js setDial: the voice moves to that country, keeping man or woman, stamped like the dialect so the
       newer choice wins when devices merge */
    fun chooseDialect(d: String) {
        val now = System.currentTimeMillis().toDouble()
        store.s["dial"] = d; store.s["dlt"] = now
        store.dialVoice(); store.s["vct"] = now; applied(); save()
    }
    fun setSex(sx: String) {
        store.s["vc"] = store.dial + "-" + sx; store.s["vct"] = System.currentTimeMillis().toDouble()
        applied(); save()
    }

    /* Reset progress (src/ui/reset.js): bands, XP, streak and threads in every dialect, here and in the cloud.
       The cloud copy is written over, not merged, or the old progress would come straight back. The dialect and
       voice chosen stay. Signed in, the cloud goes first: if it can't be reached nothing changes. */
    suspend fun resetProgress(): Boolean {
        saveJob?.join()
        val keep = listOf("dial", "vc", "vct").associateWith { store.s[it] }
        val st = Merge.blank().toMutableMap()
        for ((k, v) in keep) if (v != null) st[k] = Mj.toJ(v)
        st["dlt"] = com.learnkhaleeji.hala.sync.Js.number(System.currentTimeMillis().toDouble())
        val fresh = kotlinx.serialization.json.JsonObject(st)
        val u = me; val c = cloud
        if (u != null && c != null) {
            if (cloudIn != u.uid) return false
            try { c.overwrite(u.uid, fresh) } catch (e: Exception) { return false }
            runCatching { c.publish(u.uid, friendName(), fresh, emptyMap()) }
        }
        gen++; removedRv.clear()
        store.set(fresh); store.saveLocal(); applied(); syncState = if (u != null) "saved" else syncState
        return true
    }
    /* the band shown at the top of the profile ("" = the latest one woven) */
    fun setHeader(id: String) { store.s["hdr"] = id; save() }
    fun setGoal(g: Int) { store.s["goal"] = g.toDouble(); save() }
    /* a new name: redraw, and send the card friends see */
    fun nameChanged() { version++; save() }
    /* after deleting the account: this device's copy of it goes too */
    fun forgetDevice(uid: String) { store.removeLocal(Store.KEY + ":" + uid) }

    fun myName(): String = me?.displayName?.takeIf { it.isNotBlank() } ?: me?.email?.substringBefore('@')?.takeIf { it.isNotBlank() } ?: "Learner"
    private fun friendName(): String = (me?.displayName?.trim()?.takeIf { it.isNotEmpty() }) ?: "Weaver"
    private fun doneView(): Map<String, Int> { val r = rules; return course.flat.filter { r.isDone(it) }.associate { it.id to r.stars(it) } }

    fun signOut() { auth?.signOut() }
    fun today() = Days.today()
}

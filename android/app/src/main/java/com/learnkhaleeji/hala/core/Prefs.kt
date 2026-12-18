package com.learnkhaleeji.hala.core

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

/* This device's look and sound (src/core/prefs.js): light or dark, the sound effects, and all sound off.
   Kept on the device only, not with the learner's progress, so a phone and a laptop can differ. */
object Prefs {
    private lateinit var sp: SharedPreferences
    fun init(ctx: Context) {
        sp = ctx.getSharedPreferences("hala-prefs", Context.MODE_PRIVATE)
        theme = sp.getString("theme", "auto") ?: "auto"; sfx = sp.getBoolean("sfx", true); muted = sp.getBoolean("mute", false)
    }
    /* "auto" follows the phone; "light" and "dark" override it */
    var theme by mutableStateOf("auto"); private set
    fun changeTheme(t: String) { theme = if (t == "light" || t == "dark") t else "auto"; sp.edit().putString("theme", theme).apply() }
    /* the oud and loom sounds; the Arabic recordings play either way */
    var sfx by mutableStateOf(true); private set
    fun changeSfx(on: Boolean) { sfx = on; sp.edit().putBoolean("sfx", on).apply() }
    /* all sound off: the recordings and the effects */
    var muted by mutableStateOf(false); private set
    fun changeMuted(on: Boolean) { muted = on; sp.edit().putBoolean("mute", on).apply() }
}

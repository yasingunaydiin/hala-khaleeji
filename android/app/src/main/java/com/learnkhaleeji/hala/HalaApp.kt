package com.learnkhaleeji.hala

import android.app.Application

class HalaApp : Application() {
    override fun onCreate() { super.onCreate(); com.learnkhaleeji.hala.core.Prefs.init(this); com.learnkhaleeji.hala.lessons.Report.init(this); com.learnkhaleeji.hala.ui.Cards.init(this); Hala.init(this); com.learnkhaleeji.hala.ui.Festive.init(this) }
}

package com.learnkhaleeji.hala.ui

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import com.learnkhaleeji.hala.core.Mj
import androidx.compose.foundation.layout.widthIn
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.learnkhaleeji.hala.Hala
import com.learnkhaleeji.hala.data.Content
import com.learnkhaleeji.hala.lessons.LessonRun

/* What the app shows: loading, welcome and sign-in, choosing a dialect, then the tabs; a lesson covers everything */
@Composable fun Root() {
    val c = LocalHala.current
    @Suppress("UNUSED_VARIABLE") val v = Hala.version   /* redraw after every change */
    var lesson by remember { mutableStateOf<LessonRun?>(null) }
    var authMode by rememberSaveable { mutableStateOf("") }
    val screen = when {
        Hala.waiting -> "wait"
        Hala.accounts && Hala.me == null -> if (authMode.isEmpty()) "welcome" else "auth"
        !Hala.store.dialChosen -> "dialect"
        lesson != null -> "lesson"
        else -> "main"
    }
    Box(Modifier.fillMaxSize().background(c.bg)) {
        AnimatedContent(screen, transitionSpec = { fadeIn(tween(180)) togetherWith fadeOut(tween(120)) }, label = "screen") { s ->
            when (s) {
                "wait" -> Loading()
                "welcome" -> Welcome { authMode = it }
                "auth" -> { BackHandler { authMode = "" }; AuthScreen(authMode) }
                "dialect" -> DialectScreen { Hala.chooseDialect(it) }
                "lesson" -> lesson?.let { run -> key(run) { LessonScreen(run, restart = { lesson = it }) { lesson = null } } }
                else -> MainTabs { lesson = it }
            }
        }
        /* milestone and "fixed" cards, under the top bar, over the tabs */
        if (screen == "main" && Cards.onLearn) FestConfetti()
        if (screen == "main") CardStack(Modifier.align(Alignment.TopEnd).statusBarsPadding().padding(top = 64.dp))
    }
}

/* five sadu diamonds lighting up in turn, as on the website while it checks who you are */
@Composable fun Loading() {
    val c = LocalHala.current
    val t = rememberInfiniteTransition(label = "load")
    val k by t.animateFloat(0f, 5f, infiniteRepeatable(tween(1500), RepeatMode.Restart), label = "k")
    Box(Modifier.fillMaxSize().background(c.wool), contentAlignment = Alignment.Center) {
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            repeat(5) { i -> Box(Modifier.alpha(if (k.toInt() == i) 1f else .3f)) { Diamond(true, 22.dp, c.red) } }
        }
    }
}

@Composable private fun Welcome(go: (String) -> Unit) {
    val c = LocalHala.current
    StatusIcons(light = c.dark)
    Column(Modifier.fillMaxSize().background(c.wool).statusBarsPadding().navigationBarsPadding().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        Text("هلا", style = ArStyle, fontSize = 88.sp, color = c.red)
        Spacer(Modifier.height(4.dp))
        Text("Learn Khaleeji Arabic", fontSize = 26.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
        Spacer(Modifier.height(8.dp))
        Text("The everyday Arabic of Kuwait, Bahrain, Qatar, the UAE, Oman and Saudi Arabia, a few minutes a day.",
            color = c.mut, textAlign = TextAlign.Center)
        Spacer(Modifier.height(20.dp)); Sadu(Modifier.width(220.dp).height(14.dp)); Spacer(Modifier.height(28.dp))
        HalaButton("Get started", Modifier.fillMaxWidth()) { go("up") }
        Spacer(Modifier.height(10.dp))
        HalaButton("I already have an account", Modifier.fillMaxWidth(), ghost = true) { go("in") }
    }
}

/* every learner learns in one of six dialects (src/ui/dialAsk.js); asked once, can't be skipped */
/* which dialect to learn (dialAsk.js), asked once and it has to be answered: a page of its own for new learners;
   learners who already had progress get the website's "Choose your dialect" note */
@Composable fun DialectScreen(pick: (String) -> Unit) {
    val c = LocalHala.current; val r = Hala.rules
    val isNew = Mj.n(Hala.store.s["xp"]) == 0.0 && r.course.flat.none { r.isDone(it) }
    StatusIcons(light = c.dark)
    Column(Modifier.fillMaxSize().background(c.bg).verticalScroll(rememberScrollState()).statusBarsPadding().navigationBarsPadding()
        .padding(horizontal = 20.dp, vertical = 28.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Sadu(Modifier.width(220.dp).height(14.dp)); Spacer(Modifier.height(28.dp))
        Text(if (isNew) "Which Gulf Arabic do you want to learn?" else "Choose your dialect", fontSize = 30.sp, fontWeight = FontWeight.Bold,
            lineHeight = 33.sp, textAlign = TextAlign.Center)
        Spacer(Modifier.height(12.dp))
        Text(if (isNew) "Pick a country and every lesson follows its dialect, read by voices from there. You can learn the others too, and change it any time with the flag at the top."
            else "I hope you’re enjoying the site! It’s still in beta, so new features and changes will happen. You can now choose which Gulf country’s dialect you learn. Your progress isn’t lost: it has shifted to the specific country dialect you have finished.",
            color = c.mut, fontSize = 17.sp, textAlign = TextAlign.Center, modifier = Modifier.widthIn(max = 560.dp))
        Spacer(Modifier.height(32.dp))
        Content.shared.dialects.entries.chunked(2).forEach { row ->
            Row(Modifier.widthIn(max = 520.dp).padding(bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                row.forEach { (k, d) ->
                    Column(Modifier.weight(1f).clip(RoundedCornerShape(14.dp)).background(c.card).border(2.dp, c.line, RoundedCornerShape(14.dp))
                        .clickable { pick(k) }.padding(top = 26.dp, bottom = 20.dp, start = 12.dp, end = 12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Flag(k, Modifier.size(60.dp, 40.dp).clip(RoundedCornerShape(5.dp)).border(1.dp, c.line, RoundedCornerShape(5.dp)))
                        Spacer(Modifier.height(10.dp))
                        Text(d.land, fontSize = 19.sp, fontWeight = FontWeight.Bold); Text(d.nm, color = c.mut, fontSize = 14.sp)
                    }
                }
            }
        }
    }
}

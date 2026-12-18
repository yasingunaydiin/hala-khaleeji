package com.learnkhaleeji.hala

import android.content.pm.ApplicationInfo
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import com.learnkhaleeji.hala.ui.HalaTheme
import com.learnkhaleeji.hala.ui.Root

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        /* debug builds only: `adb shell am start ... --ez testLives true` keeps lives from running out, so a test run can reach the end screen */
        Hala.testLives = applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0 && intent.getBooleanExtra("testLives", false)
        /* debug builds only: `--es fest qa` previews a special day, `--es fest off` turns today's off */
        if (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0) com.learnkhaleeji.hala.ui.Festive.preview(intent.getStringExtra("fest"))
        Admin.preview = applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE != 0 && intent.getBooleanExtra("admin", false)
        enableEdgeToEdge()
        setContent { HalaTheme { Root() } }
    }
    override fun onResume() { super.onResume(); Hala.refresh() }
}

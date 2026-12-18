package com.learnkhaleeji.hala.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.learnkhaleeji.hala.R

/* Hala's colours, from the website's src/styles/base.css (light and dark) */
@Immutable data class HalaColors(
    val bg: Color, val ink: Color, val mut: Color, val wool: Color, val card: Color, val line: Color, val warp: Color,
    val acc: Color, val ok: Color, val okBg: Color, val bad: Color, val badBg: Color, val dark: Boolean,
) {
    val red = Color(0xFFB3261E); val redD = Color(0xFF8A1A14); val blk = Color(0xFF1D1512)
    val gold = Color(0xFFE9A21B); val teal = Color(0xFF0F6F78); val cream = Color(0xFFF6EFE3)
}
val LightColors = HalaColors(
    bg = Color(0xFFFFFFFF), ink = Color(0xFF22150F), mut = Color(0xFF6F5E54), wool = Color(0xFFF6EFE3), card = Color(0xFFFFFFFF),
    line = Color(0xFFE6D9C6), warp = Color(0xFFD6C4AA), acc = Color(0xFFB3261E), ok = Color(0xFF0B5F67), okBg = Color(0xFFE3F2F0),
    bad = Color(0xFFA3231B), badBg = Color(0xFFFBE5E0), dark = false)
val DarkColors = HalaColors(
    bg = Color(0xFF130E0C), ink = Color(0xFFF3EAE0), mut = Color(0xFFB3A297), wool = Color(0xFF1D1512), card = Color(0xFF19120F),
    line = Color(0xFF3A2C25), warp = Color(0xFF4A3A30), acc = Color(0xFFFF9A8C), ok = Color(0xFF62D0D8), okBg = Color(0xFF0F2729),
    bad = Color(0xFFFF8F83), badBg = Color(0xFF321511), dark = true)
val LocalHala = staticCompositionLocalOf { LightColors }

/* Readex Pro for English, Noto Naskh Arabic for Arabic, as on the website */
private fun readex(w: Int) = Font(R.font.readex_pro, FontWeight(w), variationSettings = FontVariation.Settings(FontVariation.weight(w)))
private fun naskh(w: Int) = Font(R.font.noto_naskh_arabic, FontWeight(w), variationSettings = FontVariation.Settings(FontVariation.weight(w)))
val Readex = FontFamily(readex(400), readex(500), readex(600), readex(700))
val Naskh = FontFamily(naskh(500), naskh(700))
val ArStyle = TextStyle(fontFamily = Naskh, fontWeight = FontWeight.Bold)

@Composable fun HalaTheme(content: @Composable () -> Unit) {
    val sys = isSystemInDarkTheme(); val dark = when (com.learnkhaleeji.hala.core.Prefs.theme) { "light" -> false; "dark" -> true; else -> sys }; val c = if (dark) DarkColors else LightColors
    val scheme = if (dark) darkColorScheme(primary = c.red, background = c.bg, surface = c.card, onBackground = c.ink, onSurface = c.ink)
        else lightColorScheme(primary = c.red, background = c.bg, surface = c.card, onBackground = c.ink, onSurface = c.ink)
    val base = TextStyle(fontFamily = Readex, color = c.ink, fontSize = 16.sp)
    val type = MaterialTheme.typography.let { t ->
        t.copy(bodyLarge = t.bodyLarge.merge(base), bodyMedium = t.bodyMedium.merge(base), bodySmall = t.bodySmall.merge(base),
            titleLarge = t.titleLarge.merge(base).copy(fontWeight = FontWeight.Bold), titleMedium = t.titleMedium.merge(base).copy(fontWeight = FontWeight.SemiBold),
            labelLarge = t.labelLarge.merge(base).copy(fontWeight = FontWeight.SemiBold), headlineSmall = t.headlineSmall.merge(base).copy(fontWeight = FontWeight.Bold))
    }
    CompositionLocalProvider(LocalHala provides c) { MaterialTheme(colorScheme = scheme, typography = type, content = content) }
}

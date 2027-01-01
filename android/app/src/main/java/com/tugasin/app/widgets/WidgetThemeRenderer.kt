package com.tugasin.app.widgets

import android.content.Context
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color as AColor
import android.graphics.DashPathEffect
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import androidx.compose.ui.graphics.Color
import com.tugasin.app.data.TugasinWidgetSnapshot
import com.tugasin.app.data.WidgetStreakDot
import java.time.LocalDate
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin

data class FestiveWidgetTheme(
    val id: String,
    val displayName: String,
    val badgeEmoji: String,
    val accentInt: Int,
    val secondaryInt: Int,
    val bgTopInt: Int,
    val bgMidInt: Int,
    val bgBottomInt: Int,
    val strokeInt: Int,
    val isDark: Boolean,
    val cardFill: Color,
    val cardSoftFill: Color,
    val pillBg: Color,
    val pillText: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val textMuted: Color,
    val accent: Color,
    val secondary: Color,
    val onAccent: Color
)

object WidgetThemeRenderer {

    private data class RawTheme(
        val id: String,
        val shortName: String,
        val emoji: String,
        val accent: Int,
        val secondary: Int,
        val bgTop: Int,
        val bgMid: Int,
        val bgBottom: Int,
        val stroke: Int,
        val darkTop: Int,
        val darkMid: Int,
        val darkBottom: Int
    )

    private val THEMES: Map<String, RawTheme> = listOf(
        RawTheme("default", "Default", "✨", 0xFF60A5FA.toInt(), 0xFFA78BFA.toInt(), 0xFFEEF6FF.toInt(), 0xFFF3EEFF.toInt(), 0xFFFFF9FE.toInt(), 0xFFDBEAFE.toInt(), 0xFF0F1D3A.toInt(), 0xFF1A1B3B.toInt(), 0xFF111827.toInt()),
        RawTheme("new-year", "Tahun Baru", "🎆", 0xFF5EA8FF.toInt(), 0xFFB49CFF.toInt(), 0xFFEDF5FF.toInt(), 0xFFF6EFFF.toInt(), 0xFFFFF8E6.toInt(), 0xFFE5D8FF.toInt(), 0xFF0C1838.toInt(), 0xFF1F1642.toInt(), 0xFF16132B.toInt()),
        RawTheme("chinese-new-year", "Imlek", "🏮", 0xFFE14D57.toInt(), 0xFFE8B23A.toInt(), 0xFFFFF4ED.toInt(), 0xFFFFF9EA.toInt(), 0xFFFFF0F2.toInt(), 0xFFFFD6C7.toInt(), 0xFF3A0E16.toInt(), 0xFF2E1214.toInt(), 0xFF24100E.toInt()),
        RawTheme("ramadan", "Ramadan", "🌙", 0xFF5EC4A5.toInt(), 0xFF9F85F7.toInt(), 0xFFEDF6F9.toInt(), 0xFFF2EEFF.toInt(), 0xFFFFFAF0.toInt(), 0xFFD5E6EA.toInt(), 0xFF0B242B.toInt(), 0xFF1B193C.toInt(), 0xFF121826.toInt()),
        RawTheme("eid-al-fitr", "Idulfitri", "🕌", 0xFF3EB48B.toInt(), 0xFFE4B343.toInt(), 0xFFEBFAF3.toInt(), 0xFFFFFBEE.toInt(), 0xFFF2EFFF.toInt(), 0xFFC7EBD8.toInt(), 0xFF0B2B23.toInt(), 0xFF182A1F.toInt(), 0xFF1E1D15.toInt()),
        RawTheme("nyepi", "Nyepi", "🌸", 0xFF6E987C.toInt(), 0xFFCBB292.toInt(), 0xFFF3F5EE.toInt(), 0xFFF6F1E8.toInt(), 0xFFF0EEF5.toInt(), 0xFFDDE2D3.toInt(), 0xFF18221D.toInt(), 0xFF211E1A.toInt(), 0xFF191922.toInt()),
        RawTheme("vesak", "Waisak", "🪷", 0xFFDCAE3F.toInt(), 0xFFF4A97D.toInt(), 0xFFFFFDF2.toInt(), 0xFFFFF2E9.toInt(), 0xFFF3EFFF.toInt(), 0xFFF3E3C3.toInt(), 0xFF2A2112.toInt(), 0xFF2C1B19.toInt(), 0xFF1E162B.toInt()),
        RawTheme("independence-day", "17 Agustus", "🇮🇩", 0xFFDC4C55.toInt(), 0xFFF28B8E.toInt(), 0xFFFFF2F2.toInt(), 0xFFFFFDFA.toInt(), 0xFFF5F0FF.toInt(), 0xFFF7CFD2.toInt(), 0xFF361015.toInt(), 0xFF2B1318.toInt(), 0xFF1B1421.toInt()),
        RawTheme("halloween", "Halloween", "🎃", 0xFFF08642.toInt(), 0xFF9C7BE8.toInt(), 0xFFFDF2E8.toInt(), 0xFFF2ECFF.toInt(), 0xFFFAF5FF.toInt(), 0xFFE1D3FA.toInt(), 0xFF1E1032.toInt(), 0xFF2B1626.toInt(), 0xFF170D21.toInt()),
        RawTheme("christmas", "Natal", "🎄", 0xFF49B092.toInt(), 0xFFDF626A.toInt(), 0xFFF0FAF6.toInt(), 0xFFFFF5F5.toInt(), 0xFFF2F7FF.toInt(), 0xFFD3ECDF.toInt(), 0xFF0E2924.toInt(), 0xFF2B1318.toInt(), 0xFF101D2C.toInt()),
        RawTheme("valentine", "Valentine", "💖", 0xFFEA75A3.toInt(), 0xFFB394F4.toInt(), 0xFFFFF0F6.toInt(), 0xFFF5EFFF.toInt(), 0xFFFFF5EE.toInt(), 0xFFF7D1E2.toInt(), 0xFF331426.toInt(), 0xFF241634.toInt(), 0xFF2B1820.toInt()),
        RawTheme("teacher-day", "Hari Guru", "🍎", 0xFF4F94F0.toInt(), 0xFFE8B83D.toInt(), 0xFFEEF6FF.toInt(), 0xFFFFF9E8.toInt(), 0xFFF3EFFF.toInt(), 0xFFD6E5FB.toInt(), 0xFF10203E.toInt(), 0xFF262015.toInt(), 0xFF191830.toInt()),
        RawTheme("kartini-day", "Hari Kartini", "🌺", 0xFFDC7FA4.toInt(), 0xFFD8AA49.toInt(), 0xFFFDF2F6.toInt(), 0xFFFBF4E8.toInt(), 0xFFF4EFFF.toInt(), 0xFFEDD8C9.toInt(), 0xFF2E1624.toInt(), 0xFF2A2014.toInt(), 0xFF1E172B.toInt()),
        RawTheme("earth-nature", "Hari Bumi", "🌿", 0xFF3CB387.toInt(), 0xFF5EA9EE.toInt(), 0xFFECFDF5.toInt(), 0xFFEEF8FF.toInt(), 0xFFF7FEE7.toInt(), 0xFFCDEEE0.toInt(), 0xFF0D2B22.toInt(), 0xFF102438.toInt(), 0xFF172617.toInt()),
        RawTheme("education-spirit", "Edukasi", "🎓", 0xFF4A90E2.toInt(), 0xFFEAB308.toInt(), 0xFFEEF6FF.toInt(), 0xFFFEFCE8.toInt(), 0xFFEFFCF7.toInt(), 0xFFD6E6FF.toInt(), 0xFF0F2142.toInt(), 0xFF242110.toInt(), 0xFF102825.toInt()),
        RawTheme("holiday-sparkle", "Festival", "🎉", 0xFF8B5CF6.toInt(), 0xFFEC4899.toInt(), 0xFFF5F1FF.toInt(), 0xFFFDF2F8.toInt(), 0xFFFFFBEB.toInt(), 0xFFE5D4FF.toInt(), 0xFF201242.toInt(), 0xFF33112B.toInt(), 0xFF231B12.toInt())
    ).associateBy { it.id }

    fun isDarkMode(context: Context, themePref: String): Boolean {
        return when (themePref.lowercase()) {
            "dark" -> true
            "light" -> false
            else -> {
                val mask = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
                mask == Configuration.UI_MODE_NIGHT_YES
            }
        }
    }

    fun resolve(context: Context, snapshot: TugasinWidgetSnapshot): FestiveWidgetTheme {
        val id = snapshot.festiveThemeId.lowercase().trim()
        val raw = THEMES[id] ?: THEMES.getValue("default")
        val dark = isDarkMode(context, snapshot.theme)
        val label = snapshot.festiveThemeName.takeIf { it.isNotBlank() }?.let {
            if (it.length > 14) raw.shortName else it
        } ?: raw.shortName

        val cardFill = if (dark) Color(0xBA111827.toInt()) else Color(0xD9FFFFFF.toInt())
        val cardSoftFill = if (dark) Color(0x881E293B.toInt()) else Color(0xB3FFFFFF.toInt())
        val pillBgInt = if (dark) withAlpha(raw.accent, 66) else withAlpha(raw.accent, 34)
        val pillTextInt = if (dark) blend(raw.accent, AColor.WHITE, 0.58f) else darken(raw.accent, 0.34f)

        val textPrimary = if (dark) Color(0xFFF8FAFC) else Color(0xFF172033)
        val textSecondary = if (dark) Color(0xFFCBD5E1) else Color(0xFF475569)
        val textMuted = if (dark) Color(0xFF94A3B8) else Color(0xFF64748B)
        val accentOut = if (dark) Color(blend(raw.accent, AColor.WHITE, 0.2f)) else Color(raw.accent)
        val secondaryOut = if (dark) Color(blend(raw.secondary, AColor.WHITE, 0.16f)) else Color(raw.secondary)
        val onAccent = Color(if (isColorLight(raw.accent)) 0xFF172033 else 0xFFFFFFFF)

        return FestiveWidgetTheme(
            id = raw.id,
            displayName = label,
            badgeEmoji = raw.emoji,
            accentInt = raw.accent,
            secondaryInt = raw.secondary,
            bgTopInt = if (dark) raw.darkTop else raw.bgTop,
            bgMidInt = if (dark) raw.darkMid else raw.bgMid,
            bgBottomInt = if (dark) raw.darkBottom else raw.bgBottom,
            strokeInt = if (dark) withAlpha(raw.accent, 118) else withAlpha(raw.stroke, 235),
            isDark = dark,
            cardFill = cardFill,
            cardSoftFill = cardSoftFill,
            pillBg = Color(pillBgInt),
            pillText = Color(pillTextInt),
            textPrimary = textPrimary,
            textSecondary = textSecondary,
            textMuted = textMuted,
            accent = accentOut,
            secondary = secondaryOut,
            onAccent = onAccent
        )
    }

    fun renderBackground(
        theme: FestiveWidgetTheme,
        widthPx: Int = 460,
        heightPx: Int = 290,
        cornerRadiusPx: Float = 36f,
        compact: Boolean = false
    ): Bitmap {
        val w = widthPx.coerceAtLeast(120)
        val h = heightPx.coerceAtLeast(80)
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val bounds = RectF(0f, 0f, w.toFloat(), h.toFloat())
        val clipPath = Path().apply {
            addRoundRect(bounds, cornerRadiusPx, cornerRadiusPx, Path.Direction.CW)
        }

        canvas.save()
        canvas.clipPath(clipPath)

        // 1. Gradien latar multi-stop diagonal
        val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                0f, 0f, w.toFloat(), h.toFloat(),
                intArrayOf(theme.bgTopInt, theme.bgMidInt, theme.bgBottomInt),
                floatArrayOf(0f, 0.52f, 1f),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawRect(bounds, bgPaint)

        // 2. Efek radial glow atmosferis di sudut-sudut agar hidup & meriah
        val glowAlpha1 = if (theme.isDark) 86 else 72
        val glowAlpha2 = if (theme.isDark) 74 else 58
        drawGlow(canvas, w * 0.90f, h * 0.14f, min(w, h) * 0.85f, withAlpha(theme.accentInt, glowAlpha1))
        drawGlow(canvas, w * 0.08f, h * 0.88f, min(w, h) * 0.78f, withAlpha(theme.secondaryInt, glowAlpha2))
        if (!compact) {
            drawGlow(canvas, w * 0.52f, h * 0.02f, w * 0.45f, withAlpha(if (theme.isDark) theme.secondaryInt else AColor.WHITE, if (theme.isDark) 42 else 120))
        }

        // 3. Ornamen khas per tema festival
        drawThemeOrnaments(canvas, theme, w.toFloat(), h.toFloat(), compact)

        // 4. Glass highlight sheen halus di bagian atas
        val sheenPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                0f, 0f, 0f, h * 0.40f,
                intArrayOf(
                    withAlpha(AColor.WHITE, if (theme.isDark) 34 else 115),
                    withAlpha(AColor.WHITE, 0)
                ),
                null,
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawRect(0f, 0f, w.toFloat(), h * 0.40f, sheenPaint)

        // 5. Pita tipis aksen warna di bibir atas
        val ribbonPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(
                0f, 0f, w.toFloat(), 0f,
                intArrayOf(
                    withAlpha(theme.accentInt, if (compact) 190 else 210),
                    withAlpha(theme.secondaryInt, if (compact) 190 else 210),
                    withAlpha(theme.accentInt, if (compact) 150 else 180)
                ),
                null,
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawRect(0f, 0f, w.toFloat(), if (compact) 4.5f else 6f, ribbonPaint)

        canvas.restore()

        // 6. Border bingkai tipis luar
        val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = if (theme.isDark) 2.2f else 2.5f
            shader = LinearGradient(
                0f, 0f, w.toFloat(), h.toFloat(),
                intArrayOf(
                    withAlpha(theme.accentInt, if (theme.isDark) 135 else 95),
                    theme.strokeInt,
                    withAlpha(theme.secondaryInt, if (theme.isDark) 120 else 85)
                ),
                null,
                Shader.TileMode.CLAMP
            )
        }
        val inset = 1.25f
        canvas.drawRoundRect(
            RectF(inset, inset, w - inset, h - inset),
            (cornerRadiusPx - inset).coerceAtLeast(8f),
            (cornerRadiusPx - inset).coerceAtLeast(8f),
            borderPaint
        )

        return bmp
    }

    private fun drawThemeOrnaments(
        canvas: Canvas,
        theme: FestiveWidgetTheme,
        w: Float,
        h: Float,
        compact: Boolean
    ) {
        val gold = 0xFFF5B82E.toInt()
        val warmGold = 0xFFFFD166.toInt()
        val rose = 0xFFFB7185.toInt()
        val sky = 0xFF60A5FA.toInt()
        val alphaBoost = if (theme.isDark) 1.0f else 0.78f

        fun a(base: Int): Int = (base * alphaBoost).toInt().coerceIn(20, 255)

        when (theme.id) {
            "new-year" -> {
                drawFirework(canvas, w * 0.87f, h * 0.22f, min(w, h) * 0.20f, withAlpha(gold, a(210)), withAlpha(theme.accentInt, a(190)))
                drawFirework(canvas, w * 0.13f, h * 0.80f, min(w, h) * 0.17f, withAlpha(theme.secondaryInt, a(185)), withAlpha(sky, a(160)))
                if (!compact) {
                    drawFirework(canvas, w * 0.56f, h * 0.11f, min(w, h) * 0.11f, withAlpha(warmGold, a(170)), withAlpha(theme.secondaryInt, a(145)))
                }
                drawConfetti(canvas, w, h, intArrayOf(withAlpha(theme.accentInt, a(175)), withAlpha(gold, a(190)), withAlpha(theme.secondaryInt, a(175))), if (compact) 8 else 14)
                drawSparkle(canvas, w * 0.72f, h * 0.13f, 8.5f, withAlpha(gold, a(235)))
                drawSparkle(canvas, w * 0.94f, h * 0.58f, 7f, withAlpha(theme.secondaryInt, a(210)))
                drawSparkle(canvas, w * 0.06f, h * 0.28f, 6.5f, withAlpha(theme.accentInt, a(205)))
            }

            "chinese-new-year" -> {
                val lanR = if (compact) 15f else 22f
                drawLantern(canvas, w * 0.90f, if (compact) 24f else 36f, lanR, withAlpha(0xFFE11D48.toInt(), a(215)), withAlpha(gold, a(240)))
                drawLantern(canvas, w * 0.09f, if (compact) 22f else 30f, lanR * 0.84f, withAlpha(0xFFDC2626.toInt(), a(190)), withAlpha(warmGold, a(225)))
                drawSparkle(canvas, w * 0.76f, h * 0.18f, 8f, withAlpha(gold, a(230)))
                drawSparkle(canvas, w * 0.20f, h * 0.86f, 7f, withAlpha(gold, a(205)))
                drawPetalCluster(canvas, w * 0.86f, h * 0.84f, 16f, withAlpha(rose, a(140)), withAlpha(gold, a(180)))
                drawConfetti(canvas, w, h, intArrayOf(withAlpha(gold, a(180)), withAlpha(0xFFE11D48.toInt(), a(140))), if (compact) 6 else 10)
            }

            "ramadan" -> {
                drawCrescent(canvas, w * 0.88f, h * 0.24f, if (compact) 18f else 28f, withAlpha(warmGold, a(230)))
                drawLantern(canvas, w * 0.08f, if (compact) 24f else 34f, if (compact) 13f else 18f, withAlpha(theme.accentInt, a(200)), withAlpha(warmGold, a(235)))
                drawEightPointStar(canvas, w * 0.74f, h * 0.16f, 8.5f, withAlpha(warmGold, a(220)))
                drawEightPointStar(canvas, w * 0.93f, h * 0.56f, 6.5f, withAlpha(theme.secondaryInt, a(195)))
                drawEightPointStar(canvas, w * 0.18f, h * 0.84f, 7.5f, withAlpha(theme.accentInt, a(190)))
                drawDotBokeh(canvas, w, h, withAlpha(warmGold, a(110)), withAlpha(theme.secondaryInt, a(100)), 9)
            }

            "eid-al-fitr" -> {
                drawKetupat(canvas, w * 0.90f, h * 0.25f, if (compact) 16f else 24f, withAlpha(theme.accentInt, a(210)), withAlpha(gold, a(225)))
                drawKetupat(canvas, w * 0.09f, h * 0.78f, if (compact) 14f else 21f, withAlpha(gold, a(195)), withAlpha(theme.accentInt, a(195)))
                drawCrescent(canvas, w * 0.11f, h * 0.20f, if (compact) 12f else 17f, withAlpha(gold, a(205)))
                drawEightPointStar(canvas, w * 0.77f, h * 0.14f, 7.5f, withAlpha(gold, a(215)))
                drawSparkle(canvas, w * 0.84f, h * 0.84f, 8f, withAlpha(theme.accentInt, a(205)))
                drawConfetti(canvas, w, h, intArrayOf(withAlpha(theme.accentInt, a(155)), withAlpha(gold, a(175)), withAlpha(theme.secondaryInt, a(145))), 9)
            }

            "nyepi" -> {
                drawConcentricRings(canvas, w * 0.88f, h * 0.78f, min(w, h) * 0.42f, withAlpha(theme.secondaryInt, a(78)))
                drawConcentricRings(canvas, w * 0.12f, h * 0.20f, min(w, h) * 0.30f, withAlpha(theme.accentInt, a(70)))
                drawPetalCluster(canvas, w * 0.89f, h * 0.22f, if (compact) 15f else 22f, withAlpha(AColor.WHITE, a(185)), withAlpha(theme.secondaryInt, a(195)))
                drawPetalCluster(canvas, w * 0.10f, h * 0.82f, if (compact) 12f else 18f, withAlpha(theme.accentInt, a(140)), withAlpha(theme.secondaryInt, a(175)))
                drawDotBokeh(canvas, w, h, withAlpha(theme.secondaryInt, a(85)), withAlpha(theme.accentInt, a(80)), 7)
            }

            "vesak" -> {
                drawGlow(canvas, w * 0.86f, h * 0.80f, min(w, h) * 0.45f, withAlpha(warmGold, a(92)))
                drawLotus(canvas, w * 0.87f, h * 0.85f, if (compact) 22f else 34f, withAlpha(theme.secondaryInt, a(195)), withAlpha(gold, a(220)))
                drawLotus(canvas, w * 0.13f, h * 0.20f, if (compact) 16f else 24f, withAlpha(gold, a(175)), withAlpha(theme.secondaryInt, a(165)))
                drawSparkle(canvas, w * 0.73f, h * 0.18f, 7.5f, withAlpha(gold, a(215)))
                drawSparkle(canvas, w * 0.18f, h * 0.84f, 6.5f, withAlpha(theme.secondaryInt, a(195)))
                drawDotBokeh(canvas, w, h, withAlpha(warmGold, a(115)), withAlpha(theme.secondaryInt, a(95)), 8)
            }

            "independence-day" -> {
                drawBunting(canvas, w, if (compact) 14f else 22f, intArrayOf(withAlpha(0xFFDC2626.toInt(), a(205)), withAlpha(AColor.WHITE, a(215))))
                drawDiagonalRibbon(canvas, w, h, withAlpha(0xFFDC2626.toInt(), a(95)), withAlpha(AColor.WHITE, a(120)))
                drawFirework(canvas, w * 0.88f, h * 0.76f, min(w, h) * 0.15f, withAlpha(0xFFDC2626.toInt(), a(150)), withAlpha(gold, a(170)))
                drawConfetti(canvas, w, h, intArrayOf(withAlpha(0xFFDC2626.toInt(), a(165)), withAlpha(AColor.WHITE, a(185)), withAlpha(gold, a(150))), 10)
            }

            "halloween" -> {
                drawCrescent(canvas, w * 0.11f, h * 0.24f, if (compact) 13f else 19f, withAlpha(warmGold, a(210)))
                drawPumpkin(canvas, w * 0.88f, h * 0.80f, if (compact) 17f else 26f, withAlpha(theme.accentInt, a(225)), withAlpha(0xFF2D1B4E.toInt(), a(210)))
                drawBat(canvas, w * 0.75f, h * 0.18f, if (compact) 15f else 22f, withAlpha(0xFF2E1065.toInt(), a(theme.isDark.let { if (it) 200 else 135 })))
                drawBat(canvas, w * 0.90f, h * 0.28f, if (compact) 11f else 16f, withAlpha(0xFF4C1D95.toInt(), a(155)))
                drawSparkle(canvas, w * 0.16f, h * 0.78f, 7f, withAlpha(theme.secondaryInt, a(210)))
                drawDotBokeh(canvas, w, h, withAlpha(theme.accentInt, a(90)), withAlpha(theme.secondaryInt, a(105)), 9)
            }

            "christmas" -> {
                drawFairyLights(canvas, w, if (compact) 12f else 17f, intArrayOf(withAlpha(0xFFEF4444.toInt(), a(220)), withAlpha(gold, a(230)), withAlpha(theme.accentInt, a(220)), withAlpha(sky, a(210))))
                drawSnowflake(canvas, w * 0.88f, h * 0.72f, if (compact) 14f else 22f, withAlpha(if (theme.isDark) AColor.WHITE else theme.accentInt, a(165)))
                drawSnowflake(canvas, w * 0.10f, h * 0.30f, if (compact) 10f else 16f, withAlpha(if (theme.isDark) AColor.WHITE else sky, a(150)))
                drawSnowflake(canvas, w * 0.19f, h * 0.85f, if (compact) 9f else 13f, withAlpha(if (theme.isDark) AColor.WHITE else theme.secondaryInt, a(140)))
                drawSparkle(canvas, w * 0.74f, h * 0.22f, 7.5f, withAlpha(gold, a(220)))
            }

            "valentine" -> {
                drawHeart(canvas, w * 0.89f, h * 0.24f, if (compact) 15f else 24f, withAlpha(theme.accentInt, a(185)))
                drawHeart(canvas, w * 0.10f, h * 0.78f, if (compact) 13f else 20f, withAlpha(theme.secondaryInt, a(170)))
                drawHeart(canvas, w * 0.82f, h * 0.84f, if (compact) 10f else 14f, withAlpha(rose, a(160)))
                drawHeart(canvas, w * 0.19f, h * 0.18f, if (compact) 8f else 11f, withAlpha(theme.accentInt, a(145)))
                drawSparkle(canvas, w * 0.73f, h * 0.14f, 7f, withAlpha(warmGold, a(205)))
                drawDotBokeh(canvas, w, h, withAlpha(theme.accentInt, a(88)), withAlpha(theme.secondaryInt, a(92)), 9)
            }

            "teacher-day" -> {
                drawSparkle(canvas, w * 0.89f, h * 0.22f, 11f, withAlpha(theme.secondaryInt, a(225)))
                drawSparkle(canvas, w * 0.10f, h * 0.82f, 9f, withAlpha(theme.accentInt, a(195)))
                drawLeaf(canvas, w * 0.92f, h * 0.78f, if (compact) 18f else 26f, -38f, withAlpha(theme.secondaryInt, a(155)))
                drawLeaf(canvas, w * 0.86f, h * 0.87f, if (compact) 15f else 22f, -68f, withAlpha(theme.accentInt, a(145)))
                drawConfetti(canvas, w, h, intArrayOf(withAlpha(theme.accentInt, a(145)), withAlpha(theme.secondaryInt, a(185)), withAlpha(gold, a(170))), 10)
            }

            "kartini-day" -> {
                drawPetalCluster(canvas, w * 0.89f, h * 0.24f, if (compact) 16f else 24f, withAlpha(theme.accentInt, a(175)), withAlpha(theme.secondaryInt, a(215)))
                drawPetalCluster(canvas, w * 0.10f, h * 0.81f, if (compact) 14f else 21f, withAlpha(theme.secondaryInt, a(165)), withAlpha(theme.accentInt, a(180)))
                drawSparkle(canvas, w * 0.75f, h * 0.15f, 7.5f, withAlpha(gold, a(215)))
                drawSparkle(canvas, w * 0.21f, h * 0.17f, 6f, withAlpha(theme.accentInt, a(185)))
                drawDotBokeh(canvas, w, h, withAlpha(theme.accentInt, a(85)), withAlpha(theme.secondaryInt, a(95)), 8)
            }

            "earth-nature" -> {
                drawLeaf(canvas, w * 0.91f, h * 0.19f, if (compact) 20f else 30f, -132f, withAlpha(theme.accentInt, a(185)))
                drawLeaf(canvas, w * 0.94f, h * 0.34f, if (compact) 14f else 22f, -108f, withAlpha(theme.secondaryInt, a(155)))
                drawLeaf(canvas, w * 0.08f, h * 0.84f, if (compact) 18f else 28f, -35f, withAlpha(theme.accentInt, a(175)))
                drawLeaf(canvas, w * 0.16f, h * 0.89f, if (compact) 13f else 20f, -14f, withAlpha(0xFF84CC16.toInt(), a(155)))
                drawDotBokeh(canvas, w, h, withAlpha(theme.secondaryInt, a(95)), withAlpha(theme.accentInt, a(90)), 9)
                drawSparkle(canvas, w * 0.76f, h * 0.14f, 6.5f, withAlpha(theme.secondaryInt, a(205)))
            }

            "education-spirit" -> {
                drawEightPointStar(canvas, w * 0.88f, h * 0.22f, 11f, withAlpha(theme.secondaryInt, a(225)))
                drawSparkle(canvas, w * 0.10f, h * 0.22f, 8.5f, withAlpha(theme.accentInt, a(200)))
                drawSparkle(canvas, w * 0.90f, h * 0.80f, 9f, withAlpha(theme.accentInt, a(190)))
                drawConcentricRings(canvas, w * 0.12f, h * 0.86f, min(w, h) * 0.26f, withAlpha(theme.accentInt, a(68)))
                drawConfetti(canvas, w, h, intArrayOf(withAlpha(theme.accentInt, a(165)), withAlpha(theme.secondaryInt, a(190))), 10)
            }

            "holiday-sparkle" -> {
                drawBunting(canvas, w, if (compact) 13f else 20f, intArrayOf(withAlpha(theme.accentInt, a(195)), withAlpha(theme.secondaryInt, a(195)), withAlpha(gold, a(205)), withAlpha(sky, a(195))))
                drawFirework(canvas, w * 0.88f, h * 0.76f, min(w, h) * 0.16f, withAlpha(theme.accentInt, a(165)), withAlpha(theme.secondaryInt, a(165)))
                drawSparkle(canvas, w * 0.12f, h * 0.80f, 9.5f, withAlpha(gold, a(230)))
                drawConfetti(canvas, w, h, intArrayOf(withAlpha(theme.accentInt, a(175)), withAlpha(theme.secondaryInt, a(175)), withAlpha(gold, a(185)), withAlpha(sky, a(170))), if (compact) 10 else 16)
            }

            else -> {
                drawDotBokeh(canvas, w, h, withAlpha(theme.accentInt, a(85)), withAlpha(theme.secondaryInt, a(80)), 8)
                drawSparkle(canvas, w * 0.89f, h * 0.20f, 9f, withAlpha(theme.accentInt, a(195)))
                drawSparkle(canvas, w * 0.10f, h * 0.84f, 8f, withAlpha(theme.secondaryInt, a(185)))
                drawSparkle(canvas, w * 0.74f, h * 0.13f, 6f, withAlpha(theme.secondaryInt, a(165)))
            }
        }
    }

    private fun drawGlow(canvas: Canvas, cx: Float, cy: Float, radius: Float, color: Int) {
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = RadialGradient(
                cx, cy, radius.coerceAtLeast(10f),
                intArrayOf(color, withAlpha(color, 0)),
                null,
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawCircle(cx, cy, radius, p)
    }

    private fun drawSparkle(canvas: Canvas, cx: Float, cy: Float, r: Float, color: Int) {
        val path = Path().apply {
            moveTo(cx, cy - r)
            quadTo(cx + r * 0.18f, cy - r * 0.18f, cx + r, cy)
            quadTo(cx + r * 0.18f, cy + r * 0.18f, cx, cy + r)
            quadTo(cx - r * 0.18f, cy + r * 0.18f, cx - r, cy)
            quadTo(cx - r * 0.18f, cy - r * 0.18f, cx, cy - r)
            close()
        }
        canvas.drawPath(path, Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color })
    }

    private fun drawEightPointStar(canvas: Canvas, cx: Float, cy: Float, r: Float, color: Int) {
        drawSparkle(canvas, cx, cy, r, color)
        canvas.save()
        canvas.rotate(45f, cx, cy)
        drawSparkle(canvas, cx, cy, r * 0.72f, withAlpha(color, (AColor.alpha(color) * 0.85f).toInt()))
        canvas.restore()
    }

    private fun drawFirework(canvas: Canvas, cx: Float, cy: Float, radius: Float, colorA: Int, colorB: Int) {
        val rayPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            strokeWidth = 2.6f
            strokeCap = Paint.Cap.ROUND
        }
        val dotPaint = Paint(Paint.ANTI_ALIAS_FLAG)
        val count = 12
        for (i in 0 until count) {
            val angle = (i.toDouble() / count) * 2.0 * PI
            val inner = radius * if (i % 2 == 0) 0.28f else 0.40f
            val outer = radius * if (i % 2 == 0) 1.0f else 0.76f
            val c = if (i % 2 == 0) colorA else colorB
            rayPaint.color = c
            dotPaint.color = c
            val x1 = cx + (cos(angle) * inner).toFloat()
            val y1 = cy + (sin(angle) * inner).toFloat()
            val x2 = cx + (cos(angle) * outer).toFloat()
            val y2 = cy + (sin(angle) * outer).toFloat()
            canvas.drawLine(x1, y1, x2, y2, rayPaint)
            canvas.drawCircle(x2, y2, if (i % 2 == 0) 2.5f else 1.8f, dotPaint)
        }
        dotPaint.color = colorA
        canvas.drawCircle(cx, cy, 3.2f, dotPaint)
    }

    private fun drawLantern(canvas: Canvas, cx: Float, cy: Float, r: Float, bodyColor: Int, trimColor: Int) {
        val linePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = trimColor
            strokeWidth = 2.2f
        }
        canvas.drawLine(cx, 0f, cx, cy - r * 0.85f, linePaint)
        val oval = RectF(cx - r * 0.82f, cy - r * 0.76f, cx + r * 0.82f, cy + r * 0.76f)
        canvas.drawOval(oval, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = bodyColor })
        // Garis rusuk emas lembut
        val ribPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 1.4f
            color = withAlpha(trimColor, 150)
        }
        canvas.drawOval(RectF(cx - r * 0.36f, cy - r * 0.74f, cx + r * 0.36f, cy + r * 0.74f), ribPaint)
        // Tutup atas-bawah + rumbai
        val capPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = trimColor }
        canvas.drawRoundRect(RectF(cx - r * 0.38f, cy - r * 0.90f, cx + r * 0.38f, cy - r * 0.68f), 4f, 4f, capPaint)
        canvas.drawRoundRect(RectF(cx - r * 0.34f, cy + r * 0.66f, cx + r * 0.34f, cy + r * 0.88f), 4f, 4f, capPaint)
        canvas.drawLine(cx, cy + r * 0.88f, cx, cy + r * 1.45f, linePaint)
        canvas.drawCircle(cx, cy + r * 1.48f, 2.4f, capPaint)
    }

    private fun drawCrescent(canvas: Canvas, cx: Float, cy: Float, r: Float, color: Int) {
        val outer = Path().apply { addCircle(cx, cy, r, Path.Direction.CW) }
        val inner = Path().apply { addCircle(cx + r * 0.38f, cy - r * 0.22f, r * 0.82f, Path.Direction.CW) }
        outer.op(inner, Path.Op.DIFFERENCE)
        canvas.drawPath(outer, Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color })
    }

    private fun drawKetupat(canvas: Canvas, cx: Float, cy: Float, s: Float, colorA: Int, colorB: Int) {
        canvas.save()
        canvas.rotate(45f, cx, cy)
        val rect = RectF(cx - s * 0.68f, cy - s * 0.68f, cx + s * 0.68f, cy + s * 0.68f)
        canvas.drawRoundRect(rect, 5f, 5f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = colorA })
        val weave = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = colorB
            strokeWidth = 2.2f
        }
        canvas.drawLine(rect.left, cy, rect.right, cy, weave)
        canvas.drawLine(cx, rect.top, cx, rect.bottom, weave)
        canvas.restore()
        val tail = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = colorB
            strokeWidth = 2.4f
            strokeCap = Paint.Cap.ROUND
        }
        canvas.drawLine(cx - 3f, cy + s * 0.90f, cx - 8f, cy + s * 1.38f, tail)
        canvas.drawLine(cx + 3f, cy + s * 0.90f, cx + 8f, cy + s * 1.38f, tail)
    }

    private fun drawPetalCluster(canvas: Canvas, cx: Float, cy: Float, r: Float, petalColor: Int, centerColor: Int) {
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = petalColor }
        for (i in 0 until 5) {
            canvas.save()
            canvas.rotate(i * 72f, cx, cy)
            canvas.drawOval(RectF(cx - r * 0.28f, cy - r, cx + r * 0.28f, cy - r * 0.14f), p)
            canvas.restore()
        }
        canvas.drawCircle(cx, cy, r * 0.24f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = centerColor })
    }

    private fun drawLotus(canvas: Canvas, cx: Float, cy: Float, r: Float, petalColor: Int, centerColor: Int) {
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = petalColor }
        for (deg in intArrayOf(-58, -28, 0, 28, 58)) {
            canvas.save()
            canvas.rotate(deg.toFloat(), cx, cy)
            val hScale = if (deg == 0) 1.0f else if (kotlin.math.abs(deg) == 28) 0.88f else 0.72f
            canvas.drawOval(RectF(cx - r * 0.26f, cy - r * hScale, cx + r * 0.26f, cy), p)
            canvas.restore()
        }
        canvas.drawOval(RectF(cx - r * 0.48f, cy - r * 0.16f, cx + r * 0.48f, cy + r * 0.14f), Paint(Paint.ANTI_ALIAS_FLAG).apply { color = centerColor })
    }

    private fun drawConcentricRings(canvas: Canvas, cx: Float, cy: Float, maxR: Float, color: Int) {
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 1.8f
            this.color = color
        }
        canvas.drawCircle(cx, cy, maxR * 0.42f, p)
        canvas.drawCircle(cx, cy, maxR * 0.72f, p)
        canvas.drawCircle(cx, cy, maxR, p)
    }

    private fun drawBunting(canvas: Canvas, w: Float, drop: Float, colors: IntArray) {
        val wire = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 1.6f
            color = withAlpha(AColor.GRAY, 110)
        }
        val path = Path().apply {
            moveTo(0f, 4f)
            quadTo(w * 0.5f, drop * 0.85f, w, 4f)
        }
        canvas.drawPath(path, wire)
        val count = 11
        val flagPaint = Paint(Paint.ANTI_ALIAS_FLAG)
        for (i in 0 until count) {
            val t1 = i.toFloat() / count
            val t2 = (i + 0.82f) / count
            val tm = (t1 + t2) * 0.5f
            fun yAt(t: Float): Float = (1f - t) * (1f - t) * 4f + 2f * (1f - t) * t * (drop * 0.85f) + t * t * 4f
            val x1 = t1 * w
            val x2 = t2 * w
            val xm = tm * w
            val tri = Path().apply {
                moveTo(x1, yAt(t1))
                lineTo(x2, yAt(t2))
                lineTo(xm, yAt(tm) + drop * 0.72f)
                close()
            }
            flagPaint.color = colors[i % colors.size]
            canvas.drawPath(tri, flagPaint)
        }
    }

    private fun drawDiagonalRibbon(canvas: Canvas, w: Float, h: Float, colorA: Int, colorB: Int) {
        val p1 = Path().apply {
            moveTo(w * 0.68f, h)
            lineTo(w, h * 0.56f)
            lineTo(w, h * 0.70f)
            lineTo(w * 0.79f, h)
            close()
        }
        val p2 = Path().apply {
            moveTo(w * 0.79f, h)
            lineTo(w, h * 0.70f)
            lineTo(w, h * 0.82f)
            lineTo(w * 0.88f, h)
            close()
        }
        canvas.drawPath(p1, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = colorA })
        canvas.drawPath(p2, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = colorB })
    }

    private fun drawFairyLights(canvas: Canvas, w: Float, drop: Float, colors: IntArray) {
        val wire = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 1.6f
            color = withAlpha(0xFF334155.toInt(), 120)
        }
        val path = Path().apply {
            moveTo(0f, 3f)
            quadTo(w * 0.25f, drop, w * 0.5f, 6f)
            quadTo(w * 0.75f, drop, w, 3f)
        }
        canvas.drawPath(path, wire)
        val count = 10
        for (i in 1 until count) {
            val t = i.toFloat() / count
            val localT = if (t < 0.5f) t * 2f else (t - 0.5f) * 2f
            val yStart = if (t < 0.5f) 3f else 6f
            val yEnd = if (t < 0.5f) 6f else 3f
            val y = (1f - localT) * (1f - localT) * yStart + 2f * (1f - localT) * localT * drop + localT * localT * yEnd
            val x = t * w
            val c = colors[i % colors.size]
            drawGlow(canvas, x, y + 4f, 12f, withAlpha(c, 115))
            canvas.drawCircle(x, y + 4f, 4f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = c })
        }
    }

    private fun drawSnowflake(canvas: Canvas, cx: Float, cy: Float, r: Float, color: Int) {
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.color = color
            strokeWidth = 2.0f
            strokeCap = Paint.Cap.ROUND
        }
        for (i in 0 until 6) {
            val angle = Math.toRadians(i * 60.0)
            val dx = (cos(angle) * r).toFloat()
            val dy = (sin(angle) * r).toFloat()
            canvas.drawLine(cx, cy, cx + dx, cy + dy, p)
            val bx = cx + dx * 0.62f
            val by = cy + dy * 0.62f
            val a1 = angle + 0.55
            val a2 = angle - 0.55
            canvas.drawLine(bx, by, bx + (cos(a1) * r * 0.32f).toFloat(), by + (sin(a1) * r * 0.32f).toFloat(), p)
            canvas.drawLine(bx, by, bx + (cos(a2) * r * 0.32f).toFloat(), by + (sin(a2) * r * 0.32f).toFloat(), p)
        }
    }

    private fun drawPumpkin(canvas: Canvas, cx: Float, cy: Float, r: Float, bodyColor: Int, faceColor: Int) {
        canvas.drawRoundRect(RectF(cx - r * 0.16f, cy - r * 1.05f, cx + r * 0.16f, cy - r * 0.55f), 4f, 4f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFF15803D.toInt() })
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = bodyColor }
        canvas.drawOval(RectF(cx - r * 0.95f, cy - r * 0.66f, cx + r * 0.15f, cy + r * 0.72f), p)
        canvas.drawOval(RectF(cx - r * 0.15f, cy - r * 0.66f, cx + r * 0.95f, cy + r * 0.72f), p)
        canvas.drawOval(RectF(cx - r * 0.52f, cy - r * 0.72f, cx + r * 0.52f, cy + r * 0.76f), p)
        val fp = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = faceColor }
        val eyeL = Path().apply {
            moveTo(cx - r * 0.38f, cy - r * 0.10f)
            lineTo(cx - r * 0.14f, cy - r * 0.10f)
            lineTo(cx - r * 0.26f, cy - r * 0.34f)
            close()
        }
        val eyeR = Path().apply {
            moveTo(cx + r * 0.14f, cy - r * 0.10f)
            lineTo(cx + r * 0.38f, cy - r * 0.10f)
            lineTo(cx + r * 0.26f, cy - r * 0.34f)
            close()
        }
        canvas.drawPath(eyeL, fp)
        canvas.drawPath(eyeR, fp)
        canvas.drawArc(RectF(cx - r * 0.42f, cy - r * 0.02f, cx + r * 0.42f, cy + r * 0.46f), 15f, 150f, false, Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 2.6f
            color = faceColor
            strokeCap = Paint.Cap.ROUND
        })
    }

    private fun drawBat(canvas: Canvas, cx: Float, cy: Float, s: Float, color: Int) {
        val path = Path().apply {
            moveTo(cx, cy + s * 0.14f)
            quadTo(cx - s * 0.35f, cy - s * 0.42f, cx - s * 0.95f, cy - s * 0.12f)
            quadTo(cx - s * 0.55f, cy + s * 0.08f, cx - s * 0.38f, cy + s * 0.32f)
            quadTo(cx - s * 0.18f, cy + s * 0.08f, cx, cy + s * 0.30f)
            quadTo(cx + s * 0.18f, cy + s * 0.08f, cx + s * 0.38f, cy + s * 0.32f)
            quadTo(cx + s * 0.55f, cy + s * 0.08f, cx + s * 0.95f, cy - s * 0.12f)
            quadTo(cx + s * 0.35f, cy - s * 0.42f, cx, cy + s * 0.14f)
            close()
        }
        canvas.drawPath(path, Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color })
    }

    private fun drawHeart(canvas: Canvas, cx: Float, cy: Float, s: Float, color: Int) {
        val path = Path().apply {
            moveTo(cx, cy + s * 0.62f)
            cubicTo(cx - s * 1.15f, cy - s * 0.05f, cx - s * 0.55f, cy - s * 0.95f, cx, cy - s * 0.25f)
            cubicTo(cx + s * 0.55f, cy - s * 0.95f, cx + s * 1.15f, cy - s * 0.05f, cx, cy + s * 0.62f)
            close()
        }
        canvas.drawPath(path, Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color })
    }

    private fun drawLeaf(canvas: Canvas, cx: Float, cy: Float, s: Float, angleDeg: Float, color: Int) {
        canvas.save()
        canvas.rotate(angleDeg, cx, cy)
        val path = Path().apply {
            moveTo(cx, cy - s * 0.72f)
            quadTo(cx + s * 0.56f, cy - s * 0.12f, cx, cy + s * 0.72f)
            quadTo(cx - s * 0.56f, cy - s * 0.12f, cx, cy - s * 0.72f)
            close()
        }
        canvas.drawPath(path, Paint(Paint.ANTI_ALIAS_FLAG).apply { this.color = color })
        canvas.drawLine(cx, cy - s * 0.56f, cx, cy + s * 0.58f, Paint(Paint.ANTI_ALIAS_FLAG).apply {
            this.color = withAlpha(AColor.WHITE, 120)
            strokeWidth = 1.6f
        })
        canvas.restore()
    }

    private fun drawConfetti(canvas: Canvas, w: Float, h: Float, colors: IntArray, count: Int) {
        val spots = listOf(
            Pair(0.18f, 0.12f), Pair(0.32f, 0.08f), Pair(0.64f, 0.10f), Pair(0.79f, 0.30f),
            Pair(0.94f, 0.42f), Pair(0.05f, 0.48f), Pair(0.06f, 0.66f), Pair(0.24f, 0.91f),
            Pair(0.46f, 0.94f), Pair(0.71f, 0.91f), Pair(0.87f, 0.62f), Pair(0.92f, 0.88f),
            Pair(0.41f, 0.15f), Pair(0.55f, 0.88f), Pair(0.13f, 0.36f), Pair(0.82f, 0.10f)
        )
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        for (i in 0 until min(count, spots.size)) {
            val (fx, fy) = spots[i]
            val x = fx * w
            val y = fy * h
            p.color = colors[i % colors.size]
            canvas.save()
            canvas.rotate((i * 37 % 180).toFloat(), x, y)
            if (i % 3 == 0) {
                canvas.drawCircle(x, y, 3.6f, p)
            } else {
                canvas.drawRoundRect(RectF(x - 6f, y - 2.6f, x + 6f, y + 2.6f), 2.5f, 2.5f, p)
            }
            canvas.restore()
        }
    }

    private fun drawDotBokeh(canvas: Canvas, w: Float, h: Float, colorA: Int, colorB: Int, count: Int) {
        val spots = listOf(
            Triple(0.12f, 0.16f, 18f), Triple(0.84f, 0.24f, 24f), Triple(0.07f, 0.72f, 22f),
            Triple(0.92f, 0.76f, 19f), Triple(0.44f, 0.08f, 14f), Triple(0.68f, 0.90f, 16f),
            Triple(0.28f, 0.88f, 13f), Triple(0.74f, 0.14f, 12f), Triple(0.55f, 0.92f, 10f)
        )
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        for (i in 0 until min(count, spots.size)) {
            val (fx, fy, r) = spots[i]
            p.color = if (i % 2 == 0) colorA else colorB
            canvas.drawCircle(fx * w, fy * h, r, p)
        }
    }

    fun renderLinearProgress(
        widthPx: Int,
        heightPx: Int,
        progress: Float,
        trackColor: Int,
        startColor: Int,
        endColor: Int
    ): Bitmap {
        val w = widthPx.coerceAtLeast(40)
        val h = heightPx.coerceAtLeast(8)
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val r = h * 0.5f

        canvas.drawRoundRect(
            RectF(0f, 0f, w.toFloat(), h.toFloat()),
            r, r,
            Paint(Paint.ANTI_ALIAS_FLAG).apply { color = trackColor }
        )

        val clamped = progress.coerceIn(0f, 1f)
        if (clamped > 0.005f) {
            val fillW = (w * clamped).coerceAtLeast(h.toFloat())
            val p = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                shader = LinearGradient(0f, 0f, fillW, 0f, startColor, endColor, Shader.TileMode.CLAMP)
            }
            canvas.drawRoundRect(RectF(0f, 0f, fillW.coerceAtMost(w.toFloat()), h.toFloat()), r, r, p)
            // Kilau atas halus
            val shine = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                color = withAlpha(AColor.WHITE, 90)
            }
            canvas.drawRoundRect(RectF(r * 0.5f, h * 0.16f, (fillW - r * 0.5f).coerceAtLeast(r), h * 0.42f), r, r, shine)
        }
        return bmp
    }

    fun renderCircularGauge(
        sizePx: Int,
        progress: Float,
        theme: FestiveWidgetTheme,
        centerTop: String,
        centerBottom: String,
        overrideStart: Int? = null,
        overrideEnd: Int? = null
    ): Bitmap {
        val s = sizePx.coerceAtLeast(100)
        val bmp = Bitmap.createBitmap(s, s, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val stroke = s * 0.105f
        val pad = stroke * 0.8f
        val oval = RectF(pad, pad, s - pad, s - pad)

        // Halo dalam lembut
        canvas.drawCircle(s * 0.5f, s * 0.5f, s * 0.36f, Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = if (theme.isDark) 0x55111827 else 0x80FFFFFF.toInt()
        })

        // Track
        canvas.drawOval(oval, Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = stroke
            color = if (theme.isDark) withAlpha(AColor.WHITE, 46) else withAlpha(theme.accentInt, 42)
        })

        val cStart = overrideStart ?: theme.accentInt
        val cEnd = overrideEnd ?: theme.secondaryInt
        val clamped = progress.coerceIn(0f, 1f)
        if (clamped > 0.005f) {
            val arcPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = stroke
                strokeCap = Paint.Cap.ROUND
                shader = LinearGradient(0f, 0f, s.toFloat(), s.toFloat(), cStart, cEnd, Shader.TileMode.CLAMP)
            }
            val sweep = clamped * 360f
            canvas.drawArc(oval, -90f, sweep, false, arcPaint)
            // Titik ujung arc bercahaya
            val rad = Math.toRadians((-90f + sweep).toDouble())
            val rMid = (oval.width() * 0.5f)
            val tx = s * 0.5f + (cos(rad) * rMid).toFloat()
            val ty = s * 0.5f + (sin(rad) * rMid).toFloat()
            canvas.drawCircle(tx, ty, stroke * 0.34f, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = AColor.WHITE })
        }

        // Teks utama di tengah
        val topPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = if (theme.isDark) 0xFFF8FAFC.toInt() else 0xFF172033.toInt()
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            textSize = if (centerTop.length >= 5) s * 0.21f else s * 0.24f
        }
        val subPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = if (theme.isDark) 0xFFCBD5E1.toInt() else 0xFF475569.toInt()
            textAlign = Paint.Align.CENTER
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.NORMAL)
            textSize = s * 0.115f
        }

        val yTop = s * 0.5f - (topPaint.descent() + topPaint.ascent()) * 0.5f - s * 0.06f
        val ySub = s * 0.5f + s * 0.14f
        canvas.drawText(centerTop, s * 0.5f, yTop, topPaint)
        canvas.drawText(centerBottom, s * 0.5f, ySub, subPaint)
        return bmp
    }

    fun renderWeekStreakChart(
        dots: List<WidgetStreakDot>,
        theme: FestiveWidgetTheme,
        widthPx: Int = 420,
        heightPx: Int = 92
    ): Bitmap {
        val w = widthPx.coerceAtLeast(240)
        val h = heightPx.coerceAtLeast(64)
        val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)

        val dayLabels = arrayOf("S", "S", "R", "K", "J", "S", "M")
        val padded = dots.takeLast(7).toMutableList()
        while (padded.size < 7) {
            padded.add(0, WidgetStreakDot("", "future"))
        }

        val bgCard = RectF(0f, 0f, w.toFloat(), h.toFloat())
        canvas.drawRoundRect(bgCard, 20f, 20f, Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = if (theme.isDark) 0xB3111827.toInt() else 0xCCFFFFFF.toInt()
        })

        val cellW = w / 7f
        val circleY = h * 0.40f
        val radius = min(cellW * 0.30f, h * 0.27f)

        val labelPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            textAlign = Paint.Align.CENTER
            textSize = h * 0.20f
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
        }
        val symPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            textAlign = Paint.Align.CENTER
            textSize = radius * 1.05f
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
        }

        for (i in 0 until 7) {
            val dot = padded[i]
            val cx = cellW * i + cellW * 0.5f
            val isToday = i == 6
            val status = dot.status.lowercase()

            val dayTxt = runCatching {
                val d = LocalDate.parse(dot.date.take(10))
                dayLabels[d.dayOfWeek.value - 1]
            }.getOrElse { dayLabels[i] }

            when (status) {
                "done", "active", "completed", "qualified" -> {
                    val p = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                        shader = LinearGradient(cx - radius, circleY - radius, cx + radius, circleY + radius, theme.accentInt, theme.secondaryInt, Shader.TileMode.CLAMP)
                    }
                    canvas.drawCircle(cx, circleY, radius, p)
                    symPaint.color = AColor.WHITE
                    val sy = circleY - (symPaint.descent() + symPaint.ascent()) * 0.5f
                    canvas.drawText("✓", cx, sy, symPaint)
                }
                "freeze", "frozen" -> {
                    canvas.drawCircle(cx, circleY, radius, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = 0xFF38BDF8.toInt() })
                    symPaint.color = AColor.WHITE
                    val sy = circleY - (symPaint.descent() + symPaint.ascent()) * 0.5f
                    canvas.drawText("*", cx, sy + 2f, symPaint)
                }
                "rest" -> {
                    canvas.drawCircle(cx, circleY, radius, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = if (theme.isDark) 0xFF334155.toInt() else 0xFFE2E8F0.toInt() })
                    symPaint.color = if (theme.isDark) 0xFFCBD5E1.toInt() else 0xFF475569.toInt()
                    val sy = circleY - (symPaint.descent() + symPaint.ascent()) * 0.5f
                    canvas.drawText("Z", cx, sy, symPaint)
                }
                "missed" -> {
                    canvas.drawCircle(cx, circleY, radius, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = withAlpha(0xFFEF4444.toInt(), if (theme.isDark) 95 else 45) })
                    symPaint.color = 0xFFEF4444.toInt()
                    val sy = circleY - (symPaint.descent() + symPaint.ascent()) * 0.5f
                    canvas.drawText("–", cx, sy, symPaint)
                }
                else -> {
                    canvas.drawCircle(cx, circleY, radius, Paint(Paint.ANTI_ALIAS_FLAG).apply {
                        style = Paint.Style.STROKE
                        strokeWidth = 2.4f
                        pathEffect = DashPathEffect(floatArrayOf(5f, 4f), 0f)
                        color = if (isToday) theme.accentInt else withAlpha(if (theme.isDark) AColor.WHITE else 0xFF64748B.toInt(), 90)
                    })
                }
            }

            if (isToday) {
                canvas.drawCircle(cx, circleY, radius + 3.8f, Paint(Paint.ANTI_ALIAS_FLAG).apply {
                    style = Paint.Style.STROKE
                    strokeWidth = 2.2f
                    color = theme.accentInt
                })
            }

            labelPaint.color = when {
                isToday -> theme.accentInt
                theme.isDark -> 0xFFCBD5E1.toInt()
                else -> 0xFF475569.toInt()
            }
            canvas.drawText(dayTxt, cx, h * 0.85f, labelPaint)
        }
        return bmp
    }

    fun withAlpha(color: Int, alpha: Int): Int {
        return AColor.argb(alpha.coerceIn(0, 255), AColor.red(color), AColor.green(color), AColor.blue(color))
    }

    fun blend(c1: Int, c2: Int, ratio: Float): Int {
        val r = ratio.coerceIn(0f, 1f)
        val ir = 1f - r
        return AColor.argb(
            (AColor.alpha(c1) * ir + AColor.alpha(c2) * r).toInt(),
            (AColor.red(c1) * ir + AColor.red(c2) * r).toInt(),
            (AColor.green(c1) * ir + AColor.green(c2) * r).toInt(),
            (AColor.blue(c1) * ir + AColor.blue(c2) * r).toInt()
        )
    }

    fun darken(color: Int, amount: Float): Int {
        return blend(color, AColor.BLACK, amount)
    }

    private fun isColorLight(color: Int): Boolean {
        val lum = (0.299 * AColor.red(color) + 0.587 * AColor.green(color) + 0.114 * AColor.blue(color)) / 255.0
        return lum > 0.68
    }
}

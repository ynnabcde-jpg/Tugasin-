package com.tugasin.app.widgets

import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceModifier
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.padding
import androidx.glance.appwidget.cornerRadius
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.time.temporal.ChronoUnit

object WidgetHelpers {
    private val SHORT_DAYS = arrayOf("Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min")
    private val FULL_DAYS = arrayOf("Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu")
    private val SHORT_MONTHS = arrayOf("Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des")

    fun parseLocalDate(raw: String): LocalDate? {
        if (raw.isBlank()) return null
        return runCatching { LocalDate.parse(raw.trim().take(10)) }.getOrNull()
    }

    fun parseLocalTime(raw: String): LocalTime? {
        if (raw.isBlank()) return null
        val norm = raw.trim().replace('.', ':').take(5)
        return runCatching { LocalTime.parse(norm) }.getOrNull()
    }

    fun formatShortDate(date: LocalDate): String {
        val d = SHORT_DAYS[date.dayOfWeek.value - 1]
        val m = SHORT_MONTHS[date.monthValue - 1]
        return "$d, ${date.dayOfMonth} $m"
    }

    fun formatFullDay(date: LocalDate): String = FULL_DAYS[date.dayOfWeek.value - 1]

    fun formatSyncTime(iso: String): String {
        if (iso.isBlank()) return "Siap"
        return runCatching {
            val zdt = Instant.parse(iso).atZone(ZoneId.systemDefault())
            String.format("%02d:%02d", zdt.hour, zdt.minute)
        }.getOrElse {
            val t = iso.substringAfter('T', "").take(5)
            if (t.length == 5) t else "Siap"
        }
    }

    fun formatMmSs(totalSeconds: Int): String {
        val s = totalSeconds.coerceAtLeast(0)
        return String.format("%02d:%02d", s / 60, s % 60)
    }

    fun priorityLabel(priority: String): String = when (priority.lowercase()) {
        "high", "urgent", "tinggi" -> "Tinggi"
        "low", "rendah" -> "Rendah"
        else -> "Sedang"
    }

    fun priorityDotColor(priority: String): Color = when (priority.lowercase()) {
        "high", "urgent", "tinggi" -> Color(0xFFEF4444)
        "low", "rendah" -> Color(0xFF22C55E)
        else -> Color(0xFFF59E0B)
    }

    data class DeadlineMeta(
        val badgeText: String,
        val badgeBg: Color,
        val badgeFg: Color,
        val urgencyProgress: Float,
        val barStart: Int,
        val barEnd: Int,
        val dateText: String
    )

    fun deadlineMeta(rawDeadline: String, theme: FestiveWidgetTheme): DeadlineMeta {
        val today = LocalDate.now()
        val parsed = parseLocalDate(rawDeadline)
            ?: return DeadlineMeta(
                badgeText = "Fleksibel",
                badgeBg = theme.pillBg,
                badgeFg = theme.pillText,
                urgencyProgress = 0.25f,
                barStart = theme.accentInt,
                barEnd = theme.secondaryInt,
                dateText = rawDeadline.ifBlank { "Tanpa tenggat" }
            )

        val diff = ChronoUnit.DAYS.between(today, parsed)
        val dateStr = formatShortDate(parsed)
        return when {
            diff < 0 -> DeadlineMeta(
                badgeText = "Lewat ${-diff}h",
                badgeBg = Color(0xFFDC2626),
                badgeFg = Color(0xFFFFFFFF),
                urgencyProgress = 1.0f,
                barStart = 0xFFEF4444.toInt(),
                barEnd = 0xFFB91C1C.toInt(),
                dateText = dateStr
            )
            diff == 0L -> DeadlineMeta(
                badgeText = "HARI INI!",
                badgeBg = Color(0xFFEA580C),
                badgeFg = Color(0xFFFFFFFF),
                urgencyProgress = 0.94f,
                barStart = 0xFFF97316.toInt(),
                barEnd = 0xFFEF4444.toInt(),
                dateText = dateStr
            )
            diff == 1L -> DeadlineMeta(
                badgeText = "BESOK",
                badgeBg = Color(0xFFD97706),
                badgeFg = Color(0xFFFFFFFF),
                urgencyProgress = 0.78f,
                barStart = 0xFFF59E0B.toInt(),
                barEnd = 0xFFEA580C.toInt(),
                dateText = dateStr
            )
            diff <= 3L -> DeadlineMeta(
                badgeText = "H-$diff",
                badgeBg = Color(0xFFF59E0B),
                badgeFg = Color(0xFF1F2937),
                urgencyProgress = 0.60f,
                barStart = theme.accentInt,
                barEnd = 0xFFF59E0B.toInt(),
                dateText = dateStr
            )
            else -> DeadlineMeta(
                badgeText = "H-$diff",
                badgeBg = theme.pillBg,
                badgeFg = theme.pillText,
                urgencyProgress = (1f - (diff.toFloat() / 14f)).coerceIn(0.18f, 0.50f),
                barStart = theme.accentInt,
                barEnd = theme.secondaryInt,
                dateText = dateStr
            )
        }
    }
}

@Composable
fun FestivePill(
    text: String,
    bgColor: Color,
    textColor: Color,
    horizontalDp: Int = 6,
    verticalDp: Int = 2,
    fontSp: Int = 9
) {
    Box(
        modifier = GlanceModifier
            .background(bgColor)
            .cornerRadius(99.dp)
            .padding(horizontal = horizontalDp.dp, vertical = verticalDp.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            style = TextStyle(
                color = ColorProvider(textColor),
                fontSize = fontSp.sp,
                fontWeight = FontWeight.Bold
            ),
            maxLines = 1
        )
    }
}

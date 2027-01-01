package com.tugasin.app.widgets

import android.content.Context
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.ContentScale
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.tugasin.app.data.WidgetRepository
import com.tugasin.app.navigation.DeepLinkHelper
import java.time.LocalDate
import java.time.LocalTime

class ClassScheduleWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        val theme = WidgetThemeRenderer.resolve(context, snap)
        val bgBmp = WidgetThemeRenderer.renderBackground(theme, 460, 290, 36f, compact = false)

        val today = LocalDate.now()
        val now = LocalTime.now()
        val dayName = WidgetHelpers.formatFullDay(today)
        val totalClasses = snap.todayClasses.size

        var nextFound = false
        val itemsWithStatus = snap.todayClasses.take(3).map { cls ->
            val start = WidgetHelpers.parseLocalTime(cls.startTime)
            val end = WidgetHelpers.parseLocalTime(cls.endTime)
            val status = when {
                start != null && end != null && !now.isBefore(start) && now.isBefore(end) -> "LIVE"
                end != null && !now.isBefore(end) -> "SELESAI"
                !nextFound -> {
                    nextFound = true
                    "NEXT"
                }
                else -> "NANTI"
            }
            Pair(cls, status)
        }

        provideContent {
            Box(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .appWidgetBackground()
                    .cornerRadius(22.dp)
                    .clickable(DeepLinkHelper.openRouteAction("/calendar"))
            ) {
                Image(
                    provider = ImageProvider(bgBmp),
                    contentDescription = null,
                    contentScale = ContentScale.FillBounds,
                    modifier = GlanceModifier.fillMaxSize()
                )
                Column(
                    modifier = GlanceModifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    // Header
                    Row(
                        modifier = GlanceModifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "📚 Jadwal $dayName",
                            style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 12.sp, fontWeight = FontWeight.Bold),
                            maxLines = 1,
                            modifier = GlanceModifier.defaultWeight()
                        )
                        FestivePill(
                            text = "${theme.badgeEmoji} ${theme.displayName}",
                            bgColor = theme.pillBg,
                            textColor = theme.pillText,
                            horizontalDp = 6,
                            verticalDp = 2,
                            fontSp = 8
                        )
                        Spacer(GlanceModifier.width(4.dp))
                        FestivePill(
                            text = "$totalClasses mapel",
                            bgColor = theme.accent,
                            textColor = theme.onAccent,
                            horizontalDp = 6,
                            verticalDp = 2,
                            fontSp = 8
                        )
                    }

                    Spacer(GlanceModifier.height(7.dp))

                    if (itemsWithStatus.isEmpty()) {
                        Box(
                            modifier = GlanceModifier
                                .fillMaxWidth()
                                .defaultWeight()
                                .background(theme.cardFill)
                                .cornerRadius(14.dp)
                                .padding(10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(
                                    text = "${theme.badgeEmoji} Hari santai / tidak ada kelas!",
                                    style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 11.sp, fontWeight = FontWeight.Bold),
                                    maxLines = 1
                                )
                                Text(
                                    text = "Waktunya review materi & jaga streak",
                                    style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 9.sp),
                                    maxLines = 1
                                )
                            }
                        }
                    } else {
                        Column(modifier = GlanceModifier.fillMaxWidth().defaultWeight()) {
                            itemsWithStatus.forEachIndexed { idx, (cls, status) ->
                                val badgeBg = when (status) {
                                    "LIVE" -> Color(0xFF10B981)
                                    "NEXT" -> theme.accent
                                    "SELESAI" -> theme.cardSoftFill
                                    else -> theme.pillBg
                                }
                                val badgeFg = when (status) {
                                    "LIVE" -> Color(0xFFFFFFFF)
                                    "NEXT" -> theme.onAccent
                                    "SELESAI" -> theme.textMuted
                                    else -> theme.pillText
                                }
                                Row(
                                    modifier = GlanceModifier
                                        .fillMaxWidth()
                                        .background(theme.cardFill)
                                        .cornerRadius(10.dp)
                                        .padding(horizontal = 8.dp, vertical = 5.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = GlanceModifier.width(44.dp)) {
                                        Text(
                                            text = cls.startTime.ifBlank { "--:--" },
                                            style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 9.sp, fontWeight = FontWeight.Bold),
                                            maxLines = 1
                                        )
                                        Text(
                                            text = cls.endTime.ifBlank { "" },
                                            style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 8.sp),
                                            maxLines = 1
                                        )
                                    }
                                    Spacer(GlanceModifier.width(5.dp))
                                    Column(modifier = GlanceModifier.defaultWeight()) {
                                        Text(
                                            text = cls.subject,
                                            style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 10.sp, fontWeight = FontWeight.Bold),
                                            maxLines = 1
                                        )
                                        val metaLine = listOf(cls.room, cls.teacher).filter { it.isNotBlank() }.joinToString(" • ").ifBlank { "Ruang reguler" }
                                        Text(
                                            text = metaLine,
                                            style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 8.sp),
                                            maxLines = 1
                                        )
                                    }
                                    Spacer(GlanceModifier.width(4.dp))
                                    FestivePill(
                                        text = status,
                                        bgColor = badgeBg,
                                        textColor = badgeFg,
                                        horizontalDp = 5,
                                        verticalDp = 2,
                                        fontSp = 7
                                    )
                                }
                                if (idx < itemsWithStatus.lastIndex) {
                                    Spacer(GlanceModifier.height(4.dp))
                                }
                            }
                        }
                    }

                    Spacer(GlanceModifier.height(4.dp))

                    Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = if (totalClasses > 3) "+${totalClasses - 3} kelas lainnya" else WidgetHelpers.formatShortDate(today),
                            style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 8.sp, fontWeight = FontWeight.Medium),
                            maxLines = 1,
                            modifier = GlanceModifier.defaultWeight()
                        )
                        Text(
                            text = "Lihat Kalender →",
                            style = TextStyle(color = ColorProvider(theme.pillText), fontSize = 9.sp, fontWeight = FontWeight.Bold),
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}

class ClassScheduleWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = ClassScheduleWidget()
}

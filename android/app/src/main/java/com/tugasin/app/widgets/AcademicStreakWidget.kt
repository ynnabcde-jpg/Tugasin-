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

class AcademicStreakWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        val theme = WidgetThemeRenderer.resolve(context, snap)
        val bgBmp = WidgetThemeRenderer.renderBackground(theme, 460, 290, 36f, compact = false)
        val weekBmp = WidgetThemeRenderer.renderWeekStreakChart(snap.recentWeekDots, theme, 420, 88)

        val todayStatus = snap.recentWeekDots.lastOrNull()?.status?.lowercase() ?: ""
        val isActiveToday = todayStatus in setOf("done", "active", "completed", "qualified")
        val badgeText = if (isActiveToday) "Aktif ✓" else "Cek-in!"
        val badgeBg = if (isActiveToday) Color(0xFF10B981) else theme.accent
        val badgeFg = if (isActiveToday) Color(0xFFFFFFFF) else theme.onAccent
        val footerMsg = when {
            isActiveToday && snap.currentStreak >= snap.longestStreak && snap.currentStreak > 0 -> "🏆 Rekor baru sedang aktif!"
            isActiveToday -> "Apimu menyala! Terus lanjutkan."
            snap.currentStreak > 0 -> "Selesaikan 1 tugas/belajar hari ini!"
            else -> "Mulai streak pertamamu hari ini!"
        }

        provideContent {
            Box(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .appWidgetBackground()
                    .cornerRadius(22.dp)
                    .clickable(DeepLinkHelper.openRouteAction("/streak"))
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
                            text = "🔥 Streak Akademik",
                            style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 12.sp, fontWeight = FontWeight.Bold),
                            maxLines = 1,
                            modifier = GlanceModifier.defaultWeight()
                        )
                        FestivePill(
                            text = "${theme.badgeEmoji} ${theme.displayName}",
                            bgColor = theme.pillBg,
                            textColor = theme.pillText,
                            horizontalDp = 5,
                            verticalDp = 2,
                            fontSp = 8
                        )
                        Spacer(GlanceModifier.width(4.dp))
                        FestivePill(
                            text = badgeText,
                            bgColor = badgeBg,
                            textColor = badgeFg,
                            horizontalDp = 6,
                            verticalDp = 2,
                            fontSp = 8
                        )
                    }

                    Spacer(GlanceModifier.height(6.dp))

                    // Hero streak & stats
                    Row(
                        modifier = GlanceModifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            modifier = GlanceModifier
                                .defaultWeight()
                                .background(theme.cardFill)
                                .cornerRadius(12.dp)
                                .padding(horizontal = 9.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(text = "🔥", style = TextStyle(fontSize = 22.sp), maxLines = 1)
                            Spacer(GlanceModifier.width(6.dp))
                            Column {
                                Text(
                                    text = "${snap.currentStreak} Hari",
                                    style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 15.sp, fontWeight = FontWeight.Bold),
                                    maxLines = 1
                                )
                                Text(
                                    text = "Streak saat ini",
                                    style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 8.sp),
                                    maxLines = 1
                                )
                            }
                        }
                        Spacer(GlanceModifier.width(6.dp))
                        Column(
                            modifier = GlanceModifier
                                .width(100.dp)
                                .background(theme.cardFill)
                                .cornerRadius(12.dp)
                                .padding(horizontal = 8.dp, vertical = 5.dp)
                        ) {
                            Text(
                                text = "🏆 Rekor: ${snap.longestStreak}h",
                                style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 8.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                            Text(
                                text = "📅 Aktif: ${snap.totalActiveDays}h",
                                style = TextStyle(color = ColorProvider(theme.textSecondary), fontSize = 8.sp, fontWeight = FontWeight.Medium),
                                maxLines = 1
                            )
                            Text(
                                text = "⚡ +${snap.todayXp} XP hr ini",
                                style = TextStyle(color = ColorProvider(theme.pillText), fontSize = 8.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                        }
                    }

                    Spacer(GlanceModifier.height(6.dp))

                    // Strip 7 hari HD
                    Image(
                        provider = ImageProvider(weekBmp),
                        contentDescription = null,
                        contentScale = ContentScale.FillBounds,
                        modifier = GlanceModifier.fillMaxWidth().height(46.dp)
                    )

                    Spacer(GlanceModifier.height(4.dp))

                    Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = footerMsg,
                            style = TextStyle(color = ColorProvider(theme.textSecondary), fontSize = 8.sp, fontWeight = FontWeight.Medium),
                            maxLines = 1,
                            modifier = GlanceModifier.defaultWeight()
                        )
                        Text(
                            text = "Detail →",
                            style = TextStyle(color = ColorProvider(theme.pillText), fontSize = 9.sp, fontWeight = FontWeight.Bold),
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}

class AcademicStreakWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = AcademicStreakWidget()
}

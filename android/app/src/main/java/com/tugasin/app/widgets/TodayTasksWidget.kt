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
import androidx.glance.layout.size
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.tugasin.app.data.WidgetRepository
import com.tugasin.app.navigation.DeepLinkHelper
import java.time.LocalDate

class TodayTasksWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        val theme = WidgetThemeRenderer.resolve(context, snap)
        val bgBmp = WidgetThemeRenderer.renderBackground(theme, 460, 290, 36f, compact = false)

        val doneTotal = snap.completedTasksCount.coerceAtLeast(0)
        val activeCount = snap.totalTasks.coerceAtLeast(snap.topTasks.count { !it.done })
        val totalCombined = (activeCount + doneTotal).coerceAtLeast(1)
        val progressRatio = doneTotal.toFloat() / totalCombined.toFloat()
        val barTrack = if (theme.isDark) WidgetThemeRenderer.withAlpha(0xFFFFFFFF.toInt(), 42) else WidgetThemeRenderer.withAlpha(theme.accentInt, 40)
        val barBmp = WidgetThemeRenderer.renderLinearProgress(380, 12, progressRatio, barTrack, theme.accentInt, theme.secondaryInt)
        val todayLabel = WidgetHelpers.formatShortDate(LocalDate.now())
        val syncStr = WidgetHelpers.formatSyncTime(snap.updatedAt)

        provideContent {
            Box(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .appWidgetBackground()
                    .cornerRadius(22.dp)
                    .clickable(DeepLinkHelper.openRouteAction("/tasks"))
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
                            text = "✅ Tugas Hari Ini",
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
                            text = "$activeCount aktif",
                            bgColor = theme.accent,
                            textColor = theme.onAccent,
                            horizontalDp = 6,
                            verticalDp = 2,
                            fontSp = 8
                        )
                    }

                    Spacer(GlanceModifier.height(5.dp))

                    // Progress strip
                    Row(
                        modifier = GlanceModifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Image(
                            provider = ImageProvider(barBmp),
                            contentDescription = null,
                            contentScale = ContentScale.FillBounds,
                            modifier = GlanceModifier.defaultWeight().height(6.dp)
                        )
                        Spacer(GlanceModifier.width(6.dp))
                        Text(
                            text = if (snap.overdueTasksCount > 0) "${snap.overdueTasksCount} lewat" else "${snap.tasksDueToday} hr ini",
                            style = TextStyle(
                                color = ColorProvider(if (snap.overdueTasksCount > 0) Color(0xFFDC2626) else theme.textSecondary),
                                fontSize = 9.sp,
                                fontWeight = FontWeight.Bold
                            ),
                            maxLines = 1
                        )
                    }

                    Spacer(GlanceModifier.height(6.dp))

                    // Task list (maks 3 kartu)
                    if (snap.topTasks.isEmpty()) {
                        Box(
                            modifier = GlanceModifier
                                .fillMaxWidth()
                                .defaultWeight()
                                .background(theme.cardFill)
                                .cornerRadius(12.dp)
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(
                                    text = "🎉 Semua tugas beres!",
                                    style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 11.sp, fontWeight = FontWeight.Bold),
                                    maxLines = 1
                                )
                                Text(
                                    text = "Ketuk untuk tambah tugas baru",
                                    style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 9.sp),
                                    maxLines = 1
                                )
                            }
                        }
                    } else {
                        Column(modifier = GlanceModifier.fillMaxWidth().defaultWeight()) {
                            snap.topTasks.take(3).forEachIndexed { idx, task ->
                                val dMeta = WidgetHelpers.deadlineMeta(task.deadline, theme)
                                Row(
                                    modifier = GlanceModifier
                                        .fillMaxWidth()
                                        .background(theme.cardFill)
                                        .cornerRadius(10.dp)
                                        .padding(horizontal = 8.dp, vertical = 5.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Box(
                                        modifier = GlanceModifier
                                            .size(8.dp)
                                            .cornerRadius(99.dp)
                                            .background(WidgetHelpers.priorityDotColor(task.priority))
                                    ) {}
                                    Spacer(GlanceModifier.width(6.dp))
                                    Column(modifier = GlanceModifier.defaultWeight()) {
                                        Text(
                                            text = task.title,
                                            style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 10.sp, fontWeight = FontWeight.Bold),
                                            maxLines = 1
                                        )
                                        Text(
                                            text = "${task.subject} • ${WidgetHelpers.priorityLabel(task.priority)}",
                                            style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 8.sp),
                                            maxLines = 1
                                        )
                                    }
                                    Spacer(GlanceModifier.width(4.dp))
                                    FestivePill(
                                        text = dMeta.badgeText,
                                        bgColor = dMeta.badgeBg,
                                        textColor = dMeta.badgeFg,
                                        horizontalDp = 5,
                                        verticalDp = 2,
                                        fontSp = 8
                                    )
                                }
                                if (idx < 2 && idx < snap.topTasks.take(3).lastIndex) {
                                    Spacer(GlanceModifier.height(4.dp))
                                }
                            }
                        }
                    }

                    Spacer(GlanceModifier.height(4.dp))

                    // Footer
                    Row(
                        modifier = GlanceModifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "$todayLabel • $doneTotal selesai • Sync $syncStr",
                            style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 8.sp, fontWeight = FontWeight.Medium),
                            maxLines = 1,
                            modifier = GlanceModifier.defaultWeight()
                        )
                        Text(
                            text = "+ Tugas",
                            style = TextStyle(color = ColorProvider(theme.pillText), fontSize = 9.sp, fontWeight = FontWeight.Bold),
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}

class TodayTasksWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = TodayTasksWidget()
}

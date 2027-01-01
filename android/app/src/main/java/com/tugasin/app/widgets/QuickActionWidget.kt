package com.tugasin.app.widgets

import android.content.Context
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

class QuickActionWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        val theme = WidgetThemeRenderer.resolve(context, snap)
        val bgBmp = WidgetThemeRenderer.renderBackground(theme, 560, 156, 30f, compact = true)
        val dateStr = WidgetHelpers.formatShortDate(LocalDate.now())

        val actions = listOf(
            Triple("📝", "Tugas", "/tasks"),
            Triple("🤖", "AI", "/ai"),
            Triple("⏱️", "Fokus", "/pomodoro"),
            Triple("📅", "Jadwal", "/calendar"),
            Triple("📓", "Catatan", "/notes")
        )

        provideContent {
            Box(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .appWidgetBackground()
                    .cornerRadius(20.dp)
            ) {
                Image(
                    provider = ImageProvider(bgBmp),
                    contentDescription = null,
                    contentScale = ContentScale.FillBounds,
                    modifier = GlanceModifier.fillMaxSize()
                )
                Column(
                    modifier = GlanceModifier.fillMaxSize().padding(horizontal = 10.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        modifier = GlanceModifier
                            .fillMaxWidth()
                            .clickable(DeepLinkHelper.openRouteAction("/")),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "TUGASIN! Aksi Cepat • $dateStr",
                            style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 9.sp, fontWeight = FontWeight.Bold),
                            maxLines = 1,
                            modifier = GlanceModifier.defaultWeight()
                        )
                        FestivePill(
                            text = "${theme.badgeEmoji} ${theme.displayName}",
                            bgColor = theme.pillBg,
                            textColor = theme.pillText,
                            horizontalDp = 5,
                            verticalDp = 1,
                            fontSp = 7
                        )
                        Spacer(GlanceModifier.width(4.dp))
                        FestivePill(
                            text = "${snap.totalTasks} tugas • 🔥${snap.currentStreak}",
                            bgColor = theme.cardFill,
                            textColor = theme.textPrimary,
                            horizontalDp = 5,
                            verticalDp = 1,
                            fontSp = 7
                        )
                    }

                    Spacer(GlanceModifier.height(5.dp))

                    Row(
                        modifier = GlanceModifier.fillMaxWidth().defaultWeight(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        actions.forEachIndexed { idx, (icon, label, route) ->
                            Column(
                                modifier = GlanceModifier
                                    .defaultWeight()
                                    .background(theme.cardFill)
                                    .cornerRadius(12.dp)
                                    .padding(vertical = 5.dp)
                                    .clickable(DeepLinkHelper.openRouteAction(route)),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = icon,
                                    style = TextStyle(fontSize = 14.sp),
                                    maxLines = 1
                                )
                                Text(
                                    text = label,
                                    style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 8.sp, fontWeight = FontWeight.Bold),
                                    maxLines = 1
                                )
                            }
                            if (idx < actions.lastIndex) {
                                Spacer(GlanceModifier.width(5.dp))
                            }
                        }
                    }
                }
            }
        }
    }
}

class QuickActionWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = QuickActionWidget()
}

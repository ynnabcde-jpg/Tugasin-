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
import androidx.glance.layout.size
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.tugasin.app.data.WidgetRepository
import com.tugasin.app.navigation.DeepLinkHelper

class UpcomingDeadlineWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        val theme = WidgetThemeRenderer.resolve(context, snap)
        val bgBmp = WidgetThemeRenderer.renderBackground(theme, 480, 180, 32f, compact = true)

        val primary = snap.upcomingDeadline
            ?: snap.nextDeadlines.firstOrNull()
        val secondary = snap.nextDeadlines.firstOrNull { primary != null && it.id != primary.id }
        val meta = primary?.let { WidgetHelpers.deadlineMeta(it.deadline, theme) }
        val barTrack = if (theme.isDark) WidgetThemeRenderer.withAlpha(0xFFFFFFFF.toInt(), 42) else WidgetThemeRenderer.withAlpha(theme.accentInt, 38)
        val barBmp = WidgetThemeRenderer.renderLinearProgress(
            380,
            10,
            meta?.urgencyProgress ?: 0.14f,
            barTrack,
            meta?.barStart ?: theme.accentInt,
            meta?.barEnd ?: theme.secondaryInt
        )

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
                    modifier = GlanceModifier.fillMaxSize().padding(horizontal = 12.dp, vertical = 9.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Header
                    Row(
                        modifier = GlanceModifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "⏰ Deadline Terdekat",
                            style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 11.sp, fontWeight = FontWeight.Bold),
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
                        if (meta != null) {
                            Spacer(GlanceModifier.width(4.dp))
                            FestivePill(
                                text = meta.badgeText,
                                bgColor = meta.badgeBg,
                                textColor = meta.badgeFg,
                                horizontalDp = 6,
                                verticalDp = 2,
                                fontSp = 8
                            )
                        }
                    }

                    Spacer(GlanceModifier.height(5.dp))

                    // Hero card
                    if (primary == null || meta == null) {
                        Box(
                            modifier = GlanceModifier
                                .fillMaxWidth()
                                .background(theme.cardFill)
                                .cornerRadius(12.dp)
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                            contentAlignment = Alignment.CenterStart
                        ) {
                            Text(
                                text = "🌟 Aman! Tidak ada tenggat mendesak saat ini.",
                                style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 10.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                        }
                    } else {
                        Column(
                            modifier = GlanceModifier
                                .fillMaxWidth()
                                .background(theme.cardFill)
                                .cornerRadius(12.dp)
                                .padding(horizontal = 9.dp, vertical = 6.dp)
                        ) {
                            Row(
                                modifier = GlanceModifier.fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(
                                    modifier = GlanceModifier
                                        .size(8.dp)
                                        .cornerRadius(99.dp)
                                        .background(WidgetHelpers.priorityDotColor(primary.priority))
                                ) {}
                                Spacer(GlanceModifier.width(6.dp))
                                Text(
                                    text = primary.title,
                                    style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 11.sp, fontWeight = FontWeight.Bold),
                                    maxLines = 1,
                                    modifier = GlanceModifier.defaultWeight()
                                )
                            }
                            Spacer(GlanceModifier.height(2.dp))
                            Text(
                                text = "${primary.subject} • ${meta.dateText} • Prioritas ${WidgetHelpers.priorityLabel(primary.priority)}",
                                style = TextStyle(color = ColorProvider(theme.textSecondary), fontSize = 8.sp, fontWeight = FontWeight.Medium),
                                maxLines = 1
                            )
                            Spacer(GlanceModifier.height(4.dp))
                            Image(
                                provider = ImageProvider(barBmp),
                                contentDescription = null,
                                contentScale = ContentScale.FillBounds,
                                modifier = GlanceModifier.fillMaxWidth().height(5.dp)
                            )
                        }
                    }

                    if (secondary != null) {
                        val sMeta = WidgetHelpers.deadlineMeta(secondary.deadline, theme)
                        Spacer(GlanceModifier.height(3.dp))
                        Text(
                            text = "Berikutnya: ${secondary.title} (${sMeta.badgeText})",
                            style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 8.sp, fontWeight = FontWeight.Medium),
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}

class UpcomingDeadlineWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = UpcomingDeadlineWidget()
}

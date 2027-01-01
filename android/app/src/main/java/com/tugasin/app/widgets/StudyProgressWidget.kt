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
import androidx.glance.text.TextAlign
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.tugasin.app.data.WidgetRepository
import com.tugasin.app.navigation.DeepLinkHelper

class StudyProgressWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        val theme = WidgetThemeRenderer.resolve(context, snap)
        val bgBmp = WidgetThemeRenderer.renderBackground(theme, 340, 340, 38f, compact = false)

        val target = snap.dailyTargetMinutes.coerceAtLeast(1)
        val done = snap.todayStudyMinutes.coerceAtLeast(0)
        val ratio = (done.toFloat() / target.toFloat()).coerceIn(0f, 1f)
        val pct = (ratio * 100f).toInt()
        val remain = (target - done).coerceAtLeast(0)
        val gaugeBmp = WidgetThemeRenderer.renderCircularGauge(
            sizePx = 210,
            progress = ratio,
            theme = theme,
            centerTop = "$pct%",
            centerBottom = "$done/${target}m"
        )

        val statusTxt = when {
            done >= target -> "🎉 Target tercapai!"
            done > 0 -> "Kurang ${remain}m lagi"
            else -> "Mulai belajar yuk!"
        }

        provideContent {
            Box(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .appWidgetBackground()
                    .cornerRadius(22.dp)
                    .clickable(DeepLinkHelper.openRouteAction("/analytics"))
            ) {
                Image(
                    provider = ImageProvider(bgBmp),
                    contentDescription = null,
                    contentScale = ContentScale.FillBounds,
                    modifier = GlanceModifier.fillMaxSize()
                )
                Column(
                    modifier = GlanceModifier.fillMaxSize().padding(10.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalAlignment = Alignment.Top
                ) {
                    // Header
                    Row(
                        modifier = GlanceModifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "🎯 Progres",
                            style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 11.sp, fontWeight = FontWeight.Bold),
                            maxLines = 1,
                            modifier = GlanceModifier.defaultWeight()
                        )
                        FestivePill(
                            text = theme.badgeEmoji,
                            bgColor = theme.pillBg,
                            textColor = theme.pillText,
                            horizontalDp = 5,
                            verticalDp = 1,
                            fontSp = 9
                        )
                    }

                    // Gauge tengah
                    Box(
                        modifier = GlanceModifier.fillMaxWidth().defaultWeight(),
                        contentAlignment = Alignment.Center
                    ) {
                        Image(
                            provider = ImageProvider(gaugeBmp),
                            contentDescription = null,
                            contentScale = ContentScale.Fit,
                            modifier = GlanceModifier.size(86.dp)
                        )
                    }

                    // Dua mini kartu statistik
                    Row(modifier = GlanceModifier.fillMaxWidth()) {
                        Column(
                            modifier = GlanceModifier
                                .defaultWeight()
                                .background(theme.cardFill)
                                .cornerRadius(10.dp)
                                .padding(horizontal = 4.dp, vertical = 4.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(
                                text = "+${snap.todayXp}",
                                style = TextStyle(color = ColorProvider(theme.accent), fontSize = 10.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                            Text(
                                text = "XP hr ini",
                                style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 7.sp),
                                maxLines = 1
                            )
                        }
                        Spacer(GlanceModifier.width(5.dp))
                        Column(
                            modifier = GlanceModifier
                                .defaultWeight()
                                .background(theme.cardFill)
                                .cornerRadius(10.dp)
                                .padding(horizontal = 4.dp, vertical = 4.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            Text(
                                text = "${snap.totalTasks}",
                                style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 10.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                            Text(
                                text = "Aktif",
                                style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 7.sp),
                                maxLines = 1
                            )
                        }
                    }

                    Spacer(GlanceModifier.height(3.dp))
                    Text(
                        text = statusTxt,
                        style = TextStyle(
                            color = ColorProvider(theme.textSecondary),
                            fontSize = 8.sp,
                            fontWeight = FontWeight.Bold,
                            textAlign = TextAlign.Center
                        ),
                        maxLines = 1
                    )
                }
            }
        }
    }
}

class StudyProgressWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = StudyProgressWidget()
}

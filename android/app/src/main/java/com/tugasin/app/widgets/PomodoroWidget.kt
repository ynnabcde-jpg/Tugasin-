package com.tugasin.app.widgets

import android.content.Context
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.Image
import androidx.glance.ImageProvider
import androidx.glance.action.ActionParameters
import androidx.glance.action.actionParametersOf
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.action.ActionCallback
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.appWidgetBackground
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.appwidget.updateAll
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

private val PomodoroActionKey = ActionParameters.Key<String>("pomo_action")

class PomodoroWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        val theme = WidgetThemeRenderer.resolve(context, snap)
        val bgBmp = WidgetThemeRenderer.renderBackground(theme, 460, 290, 36f, compact = false)

        val now = System.currentTimeMillis()
        val state = snap.pomodoroState.lowercase()
        val remainingSec = when {
            (state == "running" || state == "break") && (snap.pomodoroEndTimeMs ?: 0L) > now ->
                (((snap.pomodoroEndTimeMs ?: now) - now) / 1000L).toInt().coerceAtLeast(0)
            else -> snap.pomodoroRemainingSeconds.coerceAtLeast(0)
        }
        val baseTotal = if (state == "break") 300f else 1500f
        val progress = ((baseTotal - remainingSec.toFloat()) / baseTotal).coerceIn(0f, 1f)

        val statusLabel = when (state) {
            "running" -> "FOKUS"
            "break" -> "ISTIRAHAT"
            "paused" -> "JEDA"
            else -> "SIAP"
        }
        val statusColor = when (state) {
            "running" -> theme.accent
            "break" -> Color(0xFF10B981)
            "paused" -> Color(0xFFF59E0B)
            else -> theme.pillBg
        }
        val statusFg = if (state == "idle") theme.pillText else Color(0xFFFFFFFF)
        val primaryLabel = when (state) {
            "running", "break" -> "⏸ Jeda"
            "paused" -> "▶ Lanjut"
            else -> "▶ Mulai"
        }

        val ringBmp = WidgetThemeRenderer.renderCircularGauge(
            sizePx = 210,
            progress = if (state == "idle") 0.08f else progress,
            theme = theme,
            centerTop = WidgetHelpers.formatMmSs(remainingSec),
            centerBottom = if (state == "break") "Istirahat" else "Fokus",
            overrideStart = if (state == "break") 0xFF10B981.toInt() else theme.accentInt,
            overrideEnd = if (state == "break") 0xFF34D399.toInt() else theme.secondaryInt
        )

        provideContent {
            Box(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .appWidgetBackground()
                    .cornerRadius(22.dp)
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
                    // Header (ketuk buka halaman Pomodoro)
                    Row(
                        modifier = GlanceModifier
                            .fillMaxWidth()
                            .clickable(DeepLinkHelper.openRouteAction("/pomodoro")),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "⏱️ Fokus Pomodoro",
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
                            text = statusLabel,
                            bgColor = statusColor,
                            textColor = statusFg,
                            horizontalDp = 6,
                            verticalDp = 2,
                            fontSp = 8
                        )
                    }

                    // Middle Split
                    Row(
                        modifier = GlanceModifier
                            .fillMaxWidth()
                            .defaultWeight()
                            .clickable(DeepLinkHelper.openRouteAction("/pomodoro")),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Image(
                            provider = ImageProvider(ringBmp),
                            contentDescription = null,
                            contentScale = ContentScale.Fit,
                            modifier = GlanceModifier.size(84.dp)
                        )
                        Spacer(GlanceModifier.width(10.dp))
                        Column(
                            modifier = GlanceModifier
                                .defaultWeight()
                                .background(theme.cardFill)
                                .cornerRadius(12.dp)
                                .padding(horizontal = 9.dp, vertical = 7.dp)
                        ) {
                            Text(
                                text = "Belajar hari ini",
                                style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 8.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                            Text(
                                text = "${snap.todayStudyMinutes} / ${snap.dailyTargetMinutes} mnt",
                                style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 12.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                            Spacer(GlanceModifier.height(3.dp))
                            Text(
                                text = "⚡ +${snap.todayXp} XP • 🔥 ${snap.currentStreak}h",
                                style = TextStyle(color = ColorProvider(theme.pillText), fontSize = 9.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                            Text(
                                text = "Sesi 25m fokus / 5m rehat",
                                style = TextStyle(color = ColorProvider(theme.textMuted), fontSize = 7.sp),
                                maxLines = 1
                            )
                        }
                    }

                    Spacer(GlanceModifier.height(5.dp))

                    // Tombol kontrol interaktif
                    Row(modifier = GlanceModifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = GlanceModifier
                                .defaultWeight()
                                .background(theme.accent)
                                .cornerRadius(99.dp)
                                .padding(vertical = 6.dp)
                                .clickable(
                                    actionRunCallback<PomodoroActionCallback>(
                                        parameters = actionParametersOf(PomodoroActionKey to "toggle")
                                    )
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = primaryLabel,
                                style = TextStyle(color = ColorProvider(theme.onAccent), fontSize = 10.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                        }
                        Spacer(GlanceModifier.width(6.dp))
                        Box(
                            modifier = GlanceModifier
                                .background(theme.cardFill)
                                .cornerRadius(99.dp)
                                .padding(horizontal = 10.dp, vertical = 6.dp)
                                .clickable(
                                    actionRunCallback<PomodoroActionCallback>(
                                        parameters = actionParametersOf(PomodoroActionKey to "break")
                                    )
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "☕ 5m",
                                style = TextStyle(color = ColorProvider(theme.textPrimary), fontSize = 9.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                        }
                        Spacer(GlanceModifier.width(6.dp))
                        Box(
                            modifier = GlanceModifier
                                .background(theme.cardFill)
                                .cornerRadius(99.dp)
                                .padding(horizontal = 10.dp, vertical = 6.dp)
                                .clickable(
                                    actionRunCallback<PomodoroActionCallback>(
                                        parameters = actionParametersOf(PomodoroActionKey to "reset")
                                    )
                                ),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "↺ Reset",
                                style = TextStyle(color = ColorProvider(theme.textSecondary), fontSize = 9.sp, fontWeight = FontWeight.Bold),
                                maxLines = 1
                            )
                        }
                    }
                }
            }
        }
    }
}

class PomodoroActionCallback : ActionCallback {
    override suspend fun onAction(
        context: Context,
        glanceId: GlanceId,
        parameters: ActionParameters
    ) {
        val action = parameters[PomodoroActionKey] ?: "toggle"
        val now = System.currentTimeMillis()
        val snap = WidgetRepository.loadSnapshot(context)
        when (action) {
            "toggle" -> {
                when (snap.pomodoroState.lowercase()) {
                    "running", "break" -> {
                        val end = snap.pomodoroEndTimeMs ?: 0L
                        val rem = if (end > now) ((end - now) / 1000L).toInt() else snap.pomodoroRemainingSeconds
                        WidgetRepository.savePomodoroControl(context, "paused", 0L, rem.coerceAtLeast(1))
                    }
                    "paused" -> {
                        val rem = snap.pomodoroRemainingSeconds.coerceAtLeast(60)
                        WidgetRepository.savePomodoroControl(context, "running", now + rem * 1000L, rem)
                    }
                    else -> {
                        val rem = snap.pomodoroRemainingSeconds.takeIf { it > 0 } ?: 1500
                        WidgetRepository.savePomodoroControl(context, "running", now + rem * 1000L, rem)
                    }
                }
            }
            "break" -> {
                WidgetRepository.savePomodoroControl(context, "break", now + 300_000L, 300)
            }
            "reset" -> {
                WidgetRepository.savePomodoroControl(context, "idle", 0L, 1500)
            }
        }
        PomodoroWidget().updateAll(context)
    }
}

class PomodoroWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = PomodoroWidget()
}

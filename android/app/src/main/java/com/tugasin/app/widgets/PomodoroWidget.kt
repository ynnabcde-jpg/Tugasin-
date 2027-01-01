package com.tugasin.app.widgets

import android.content.Context
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.Button
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.ActionParameters
import androidx.glance.action.actionParametersOf
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.action.ActionCallback
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.layout.width
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.tugasin.app.data.WidgetRepository
import com.tugasin.app.navigation.DeepLinkHelper

private val ACTION_KEY = ActionParameters.Key<String>("pomo_action")

class PomodoroWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        val remSec = if (snap.pomodoroState == "running" && snap.pomodoroEndTimeMs != null) {
            ((snap.pomodoroEndTimeMs - System.currentTimeMillis()) / 1000L).toInt().coerceAtLeast(0)
        } else snap.pomodoroRemainingSeconds
        val mm = (remSec / 60).toString().padStart(2, '0')
        val ss = (remSec % 60).toString().padStart(2, '0')

        provideContent {
            val bg = if (snap.theme == "dark") Color(0xFF1F2644) else Color(0xFFF3F8FF)
            val fg = if (snap.theme == "dark") Color(0xFFE8ECFA) else Color(0xFF182058)
            Column(
                modifier = GlanceModifier.fillMaxSize().background(bg).cornerRadius(20.dp).padding(14.dp)
                    .clickable(DeepLinkHelper.openRouteAction("/pomodoro"))
            ) {
                Text("Pomodoro • ${snap.pomodoroState.uppercase()}", style = TextStyle(color = ColorProvider(Color(0xFF5B8FE0)), fontWeight = FontWeight.Bold, fontSize = 11.sp))
                Text("$mm:$ss", style = TextStyle(color = ColorProvider(fg), fontWeight = FontWeight.Bold, fontSize = 22.sp))
                Spacer(modifier = GlanceModifier.height(6.dp))
                Row {
                    Button(
                        text = if (snap.pomodoroState == "running") "Jeda" else "Mulai",
                        onClick = actionRunCallback<PomodoroActionCallback>(
                            actionParametersOf(ACTION_KEY to if (snap.pomodoroState == "running") "pause" else "start")
                        )
                    )
                    Spacer(modifier = GlanceModifier.width(6.dp))
                    Button(
                        text = "Reset",
                        onClick = actionRunCallback<PomodoroActionCallback>(
                            actionParametersOf(ACTION_KEY to "reset")
                        )
                    )
                }
            }
        }
    }
}

class PomodoroActionCallback : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        val snap = WidgetRepository.loadSnapshot(context)
        when (parameters[ACTION_KEY]) {
            "start" -> {
                val end = System.currentTimeMillis() + (snap.pomodoroRemainingSeconds.coerceAtLeast(60) * 1000L)
                WidgetRepository.savePomodoroControl(context, "running", end, snap.pomodoroRemainingSeconds)
            }
            "pause" -> {
                val rem = snap.pomodoroEndTimeMs?.let { ((it - System.currentTimeMillis()) / 1000L).toInt().coerceAtLeast(0) } ?: snap.pomodoroRemainingSeconds
                WidgetRepository.savePomodoroControl(context, "paused", 0L, rem)
            }
            "reset" -> WidgetRepository.savePomodoroControl(context, "idle", 0L, 1500)
        }
        PomodoroWidget().update(context, glanceId)
    }
}

class PomodoroWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = PomodoroWidget()
}

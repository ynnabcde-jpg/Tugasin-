package id.tugasin.app.widget

import android.content.Context
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.ActionParameters
import androidx.glance.action.actionParametersOf
import androidx.glance.action.actionStartActivity
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.action.ActionCallback
import androidx.glance.appwidget.action.actionRunCallback
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.appwidget.updateAll
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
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
import id.tugasin.app.MainActivity
import id.tugasin.app.data.WidgetSnapshotStore

private val TaskIdKey = ActionParameters.Key<String>("task_id")

class ToggleTaskAction : ActionCallback {
    override suspend fun onAction(
        context: Context,
        glanceId: GlanceId,
        parameters: ActionParameters
    ) {
        val taskId = parameters[TaskIdKey] ?: return
        WidgetSnapshotStore.queueTaskToggle(context, taskId)
        TodayTasksGlanceWidget().updateAll(context)
    }
}

class TodayTasksGlanceWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snapshot = WidgetSnapshotStore.loadSnapshot(context)
        provideContent {
            Column(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .background(TugasinWidgetColors.SkySoft)
                    .cornerRadius(20.dp)
                    .padding(14.dp)
            ) {
                Row(
                    modifier = GlanceModifier
                        .fillMaxWidth()
                        .clickable(actionStartActivity<MainActivity>()),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Tugas Hari Ini",
                        style = TextStyle(color = TugasinWidgetColors.Ink, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                    )
                    Spacer(modifier = GlanceModifier.defaultWeight())
                    Text(
                        text = "TUGASIN!",
                        style = TextStyle(color = TugasinWidgetColors.SkyAccent, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    )
                }
                Spacer(modifier = GlanceModifier.height(8.dp))

                if (snapshot.topTasks.isEmpty()) {
                    Text(
                        text = "Semua tugas beres! Buka aplikasi untuk tambah tugas baru.",
                        style = TextStyle(color = TugasinWidgetColors.InkSoft, fontSize = 12.sp)
                    )
                } else {
                    snapshot.topTasks.take(3).forEach { task ->
                        Row(
                            modifier = GlanceModifier
                                .fillMaxWidth()
                                .background(TugasinWidgetColors.CreamCard)
                                .cornerRadius(12.dp)
                                .padding(horizontal = 10.dp, vertical = 7.dp)
                                .clickable(actionRunCallback<ToggleTaskAction>(actionParametersOf(TaskIdKey to task.id))),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = if (task.isDone) "✓" else "○",
                                style = TextStyle(
                                    color = if (task.isDone) TugasinWidgetColors.SkyAccent else TugasinWidgetColors.PeachAccent,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            )
                            Spacer(modifier = GlanceModifier.width(8.dp))
                            Column(modifier = GlanceModifier.defaultWeight()) {
                                Text(
                                    text = task.title,
                                    maxLines = 1,
                                    style = TextStyle(color = TugasinWidgetColors.Ink, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                                )
                                Text(
                                    text = "${task.subject} • ${task.dueLabel}",
                                    maxLines = 1,
                                    style = TextStyle(color = TugasinWidgetColors.InkSoft, fontSize = 10.sp)
                                )
                            }
                        }
                        Spacer(modifier = GlanceModifier.height(6.dp))
                    }
                }
            }
        }
    }
}

class TodayTasksGlanceWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = TodayTasksGlanceWidget()
}

package com.tugasin.app.widgets

import android.content.Context
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.tugasin.app.data.WidgetRepository
import com.tugasin.app.navigation.DeepLinkHelper

class TodayTasksWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        provideContent {
            val bg = if (snap.theme == "dark") Color(0xFF1F2644) else Color(0xFFFDFCFD)
            val fg = if (snap.theme == "dark") Color(0xFFE8ECFA) else Color(0xFF182058)
            Column(
                modifier = GlanceModifier.fillMaxSize().background(bg).cornerRadius(20.dp).padding(14.dp)
                    .clickable(DeepLinkHelper.openRouteAction("/tasks"))
            ) {
                Row(modifier = GlanceModifier.fillMaxWidth()) {
                    Text("Tugas Hari Ini", style = TextStyle(color = ColorProvider(fg), fontWeight = FontWeight.Bold, fontSize = 14.sp))
                    Spacer(modifier = GlanceModifier.defaultWeight())
                    Text("${snap.tasksDueToday} jatuh tempo", style = TextStyle(color = ColorProvider(Color(0xFF5B8FE0)), fontSize = 11.sp))
                }
                Spacer(modifier = GlanceModifier.height(8.dp))
                if (snap.topTasks.isEmpty()) {
                    Text("Belum ada tugas aktif. Ketuk untuk tambah tugas.", style = TextStyle(color = ColorProvider(Color(0xFF6B759E)), fontSize = 12.sp))
                } else {
                    snap.topTasks.take(4).forEach { t ->
                        Text(
                            text = "${if (t.done) "☑" else "☐"} ${t.title}",
                            maxLines = 1,
                            style = TextStyle(color = ColorProvider(fg), fontSize = 12.sp),
                            modifier = GlanceModifier.padding(vertical = 2.dp).clickable(DeepLinkHelper.openRouteAction("/tasks/${t.id}"))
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

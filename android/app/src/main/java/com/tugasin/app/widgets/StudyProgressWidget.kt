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
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.tugasin.app.data.WidgetRepository
import com.tugasin.app.navigation.DeepLinkHelper

class StudyProgressWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        val pct = if (snap.dailyTargetMinutes > 0) ((snap.todayStudyMinutes * 100) / snap.dailyTargetMinutes).coerceAtMost(100) else 0
        provideContent {
            val bg = if (snap.theme == "dark") Color(0xFF1F2644) else Color(0xFFEFFBF6)
            val fg = if (snap.theme == "dark") Color(0xFFE8ECFA) else Color(0xFF182058)
            Column(
                modifier = GlanceModifier.fillMaxSize().background(bg).cornerRadius(20.dp).padding(14.dp)
                    .clickable(DeepLinkHelper.openRouteAction("/planner"))
            ) {
                Text("Progres Belajar", style = TextStyle(color = ColorProvider(fg), fontWeight = FontWeight.Bold, fontSize = 13.sp))
                Spacer(modifier = GlanceModifier.height(4.dp))
                Text("${snap.todayStudyMinutes} / ${snap.dailyTargetMinutes} mnt ($pct%)", style = TextStyle(color = ColorProvider(Color(0xFF21835E)), fontWeight = FontWeight.Bold, fontSize = 14.sp))
                Text("Tugas aktif: ${snap.totalTasks} • +${snap.todayXp} XP hari ini", style = TextStyle(color = ColorProvider(Color(0xFF5A648E)), fontSize = 11.sp))
            }
        }
    }
}

class StudyProgressWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = StudyProgressWidget()
}

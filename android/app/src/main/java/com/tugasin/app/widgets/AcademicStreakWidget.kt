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
import androidx.glance.layout.Box
import androidx.glance.layout.Column
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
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

class AcademicStreakWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        provideContent {
            val bg = if (snap.theme == "dark") Color(0xFF1F2644) else Color(0xFFFFF8EC)
            val fg = if (snap.theme == "dark") Color(0xFFE8ECFA) else Color(0xFF182058)
            Column(
                modifier = GlanceModifier.fillMaxSize().background(bg).cornerRadius(20.dp).padding(14.dp)
                    .clickable(DeepLinkHelper.openRouteAction("/streak"))
            ) {
                Text("Tugasin Streak", style = TextStyle(color = ColorProvider(Color(0xFFD08A2B)), fontWeight = FontWeight.Bold, fontSize = 12.sp))
                Text("${snap.currentStreak} Hari 🔥", style = TextStyle(color = ColorProvider(fg), fontWeight = FontWeight.Bold, fontSize = 20.sp))
                Text("Terpanjang: ${snap.longestStreak} hr • Aktif: ${snap.totalActiveDays} hr • +${snap.todayXp} XP", style = TextStyle(color = ColorProvider(Color(0xFF5A648E)), fontSize = 10.sp))
                Spacer(modifier = GlanceModifier.height(8.dp))
                Row {
                    snap.recentWeekDots.take(7).forEach { dot ->
                        val color = when (dot.status) {
                            "active" -> Color(0xFF54C295)
                            "partial" -> Color(0xFFFCCE8E)
                            "missed" -> Color(0xFFF59B9F)
                            "rest" -> Color(0xFFA2D6FD)
                            else -> Color(0xFFDCE4FA)
                        }
                        Box(modifier = GlanceModifier.size(16.dp).background(color).cornerRadius(8.dp)) {}
                        Spacer(modifier = GlanceModifier.width(4.dp))
                    }
                }
            }
        }
    }
}

class AcademicStreakWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = AcademicStreakWidget()
}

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

class UpcomingDeadlineWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetRepository.loadSnapshot(context)
        val up = snap.upcomingDeadline
        provideContent {
            val bg = if (snap.theme == "dark") Color(0xFF1F2644) else Color(0xFFFFF8EB)
            val fg = if (snap.theme == "dark") Color(0xFFE8ECFA) else Color(0xFF182058)
            Column(
                modifier = GlanceModifier.fillMaxSize().background(bg).cornerRadius(20.dp).padding(14.dp)
                    .clickable(DeepLinkHelper.openRouteAction(if (up != null) "/tasks/${up.id}" else "/tasks"))
            ) {
                Text("Deadline Terdekat", style = TextStyle(color = ColorProvider(Color(0xFFD08A2B)), fontWeight = FontWeight.Bold, fontSize = 11.sp))
                Spacer(modifier = GlanceModifier.height(6.dp))
                if (up == null) {
                    Text("Tidak ada deadline mendesak.", style = TextStyle(color = ColorProvider(fg), fontSize = 12.sp))
                } else {
                    Text(up.title, maxLines = 1, style = TextStyle(color = ColorProvider(fg), fontWeight = FontWeight.Bold, fontSize = 14.sp))
                    Text("${up.subject} • ${up.deadline}", style = TextStyle(color = ColorProvider(Color(0xFF5A648E)), fontSize = 11.sp))
                }
            }
        }
    }
}

class UpcomingDeadlineWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = UpcomingDeadlineWidget()
}

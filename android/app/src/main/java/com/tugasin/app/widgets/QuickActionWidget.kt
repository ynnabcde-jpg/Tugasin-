package com.tugasin.app.widgets

import android.content.Context
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.glance.Button
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Row
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.padding
import androidx.glance.layout.width
import com.tugasin.app.navigation.DeepLinkHelper

class QuickActionWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            Row(
                modifier = GlanceModifier.fillMaxSize().background(Color(0xFFFDFCFD)).cornerRadius(20.dp).padding(10.dp)
            ) {
                Button(text = "+ Tugas", onClick = DeepLinkHelper.openRouteAction("/tasks"))
                Spacer(modifier = GlanceModifier.width(4.dp))
                Button(text = "Streak", onClick = DeepLinkHelper.openRouteAction("/streak"))
                Spacer(modifier = GlanceModifier.width(4.dp))
                Button(text = "Fokus", onClick = DeepLinkHelper.openRouteAction("/pomodoro"))
                Spacer(modifier = GlanceModifier.width(4.dp))
                Button(text = "AI", onClick = DeepLinkHelper.openRouteAction("/ai"))
            }
        }
    }
}

class QuickActionWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = QuickActionWidget()
}

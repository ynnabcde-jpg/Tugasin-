package id.tugasin.app.widget

import android.content.Context
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.actionStartActivity
import androidx.glance.action.clickable
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.LinearProgressIndicator
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Column
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.fillMaxWidth
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import id.tugasin.app.MainActivity
import id.tugasin.app.data.WidgetSnapshotStore

class StreakXpGlanceWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetSnapshotStore.loadSnapshot(context)
        val progress = if (snap.xpForNextLevel > 0) {
            (snap.xpInLevel.toFloat() / snap.xpForNextLevel.toFloat()).coerceIn(0f, 1f)
        } else 0f

        provideContent {
            Column(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .background(TugasinWidgetColors.ButterSoft)
                    .cornerRadius(20.dp)
                    .padding(14.dp)
                    .clickable(actionStartActivity<MainActivity>())
            ) {
                Text(
                    text = "Streak & Level",
                    style = TextStyle(color = TugasinWidgetColors.InkSoft, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                )
                Spacer(modifier = GlanceModifier.height(6.dp))
                Text(
                    text = "${snap.streakDays} Hari",
                    style = TextStyle(color = TugasinWidgetColors.PeachAccent, fontSize = 26.sp, fontWeight = FontWeight.Bold)
                )
                Text(
                    text = "Lv. ${snap.level} • ${snap.levelTitle}",
                    style = TextStyle(color = TugasinWidgetColors.Ink, fontSize = 12.sp, fontWeight = FontWeight.Medium)
                )
                Spacer(modifier = GlanceModifier.height(10.dp))
                LinearProgressIndicator(
                    progress = progress,
                    modifier = GlanceModifier.fillMaxWidth().height(8.dp),
                    color = TugasinWidgetColors.ButterAccent,
                    backgroundColor = TugasinWidgetColors.CreamCard
                )
                Spacer(modifier = GlanceModifier.height(6.dp))
                Text(
                    text = "${snap.xpInLevel} / ${snap.xpForNextLevel} XP • Freeze: ${snap.freezeCount}",
                    style = TextStyle(color = TugasinWidgetColors.InkSoft, fontSize = 10.sp)
                )
            }
        }
    }
}

class StreakXpGlanceWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = StreakXpGlanceWidget()
}

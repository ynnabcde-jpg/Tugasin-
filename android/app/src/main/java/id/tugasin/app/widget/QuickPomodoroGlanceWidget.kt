package id.tugasin.app.widget

import android.content.Context
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.glance.Button
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.action.actionStartActivity
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver
import androidx.glance.appwidget.cornerRadius
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.layout.Alignment
import androidx.glance.layout.Column
import androidx.glance.layout.Spacer
import androidx.glance.layout.fillMaxSize
import androidx.glance.layout.height
import androidx.glance.layout.padding
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import id.tugasin.app.MainActivity
import id.tugasin.app.data.WidgetSnapshotStore

class QuickPomodoroGlanceWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        val snap = WidgetSnapshotStore.loadSnapshot(context)
        provideContent {
            Column(
                modifier = GlanceModifier
                    .fillMaxSize()
                    .background(TugasinWidgetColors.PeachSoft)
                    .cornerRadius(20.dp)
                    .padding(14.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "Fokus Cepat",
                    style = TextStyle(color = TugasinWidgetColors.Ink, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                )
                Spacer(modifier = GlanceModifier.height(6.dp))
                Text(
                    text = "${snap.focusMinutesToday} mnt",
                    style = TextStyle(color = TugasinWidgetColors.LavenderAccent, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                )
                Text(
                    text = "Fokus hari ini",
                    style = TextStyle(color = TugasinWidgetColors.InkSoft, fontSize = 11.sp)
                )
                Spacer(modifier = GlanceModifier.height(10.dp))
                Button(
                    text = "Mulai 25m",
                    onClick = actionStartActivity<MainActivity>()
                )
            }
        }
    }
}

class QuickPomodoroGlanceWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = QuickPomodoroGlanceWidget()
}

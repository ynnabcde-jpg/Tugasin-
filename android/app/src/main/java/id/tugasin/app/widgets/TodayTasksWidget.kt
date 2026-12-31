package id.tugasin.app.widgets
import android.content.Context
import androidx.glance.GlanceId
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.provideContent
import androidx.glance.text.Text
class TodayTasksWidget : GlanceAppWidget() {
  override suspend fun provideGlance(context: Context, id: GlanceId) { provideContent { Text("Tugasin! — Hari Ini") } }
}

package id.tugasin.app.receiver

import android.content.Context
import androidx.glance.appwidget.updateAll
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import id.tugasin.app.widget.QuickPomodoroGlanceWidget
import id.tugasin.app.widget.StreakXpGlanceWidget
import id.tugasin.app.widget.TodayTasksGlanceWidget

class WidgetSyncWorker(
    appContext: Context,
    params: WorkerParameters
) : CoroutineWorker(appContext, params) {
    override suspend fun doWork(): Result {
        TodayTasksGlanceWidget().updateAll(applicationContext)
        StreakXpGlanceWidget().updateAll(applicationContext)
        QuickPomodoroGlanceWidget().updateAll(applicationContext)
        return Result.success()
    }
}

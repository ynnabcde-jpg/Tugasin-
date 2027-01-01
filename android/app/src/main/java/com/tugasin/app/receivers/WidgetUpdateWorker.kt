package com.tugasin.app.receivers

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.glance.appwidget.updateAll
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import com.tugasin.app.widgets.AcademicStreakWidget
import com.tugasin.app.widgets.ClassScheduleWidget
import com.tugasin.app.widgets.PomodoroWidget
import com.tugasin.app.widgets.QuickActionWidget
import com.tugasin.app.widgets.StudyProgressWidget
import com.tugasin.app.widgets.TodayTasksWidget
import com.tugasin.app.widgets.UpcomingDeadlineWidget
import java.util.concurrent.TimeUnit

class WidgetUpdateWorker(
    private val appContext: Context,
    params: WorkerParameters
) : CoroutineWorker(appContext, params) {
    override suspend fun doWork(): Result {
        TodayTasksWidget().updateAll(appContext)
        UpcomingDeadlineWidget().updateAll(appContext)
        ClassScheduleWidget().updateAll(appContext)
        StudyProgressWidget().updateAll(appContext)
        PomodoroWidget().updateAll(appContext)
        QuickActionWidget().updateAll(appContext)
        AcademicStreakWidget().updateAll(appContext)
        return Result.success()
    }

    companion object {
        fun enqueueImmediate(context: Context) {
            val req = OneTimeWorkRequestBuilder<WidgetUpdateWorker>().build()
            WorkManager.getInstance(context).enqueue(req)
        }

        fun schedulePeriodic(context: Context) {
            val periodic = PeriodicWorkRequestBuilder<WidgetUpdateWorker>(30, TimeUnit.MINUTES).build()
            WorkManager.getInstance(context).enqueueUniquePeriodicWork(
                "tugasin_widget_refresh",
                ExistingPeriodicWorkPolicy.KEEP,
                periodic
            )
        }
    }
}

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {
            WidgetUpdateWorker.schedulePeriodic(context)
            WidgetUpdateWorker.enqueueImmediate(context)
        }
    }
}

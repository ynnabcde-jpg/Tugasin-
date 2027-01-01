package com.tugasin.app.data

import android.content.Context
import org.json.JSONObject

object WidgetRepository {
    private const val PREF_NAME = "tugasin_widget_cache"
    private const val KEY_SNAPSHOT = "snapshot_json"
    private const val KEY_POMO_STATE = "pomo_state"
    private const val KEY_POMO_END = "pomo_end_ms"
    private const val KEY_POMO_REM = "pomo_remaining_sec"

    fun saveSnapshotJson(context: Context, json: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_SNAPSHOT, json)
            .apply()
    }

    fun clearAll(context: Context) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .edit()
            .clear()
            .apply()
    }

    fun savePomodoroControl(context: Context, state: String, endTimeMs: Long, remainingSec: Int) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_POMO_STATE, state)
            .putLong(KEY_POMO_END, endTimeMs)
            .putInt(KEY_POMO_REM, remainingSec)
            .apply()
    }

    fun loadSnapshot(context: Context): TugasinWidgetSnapshot {
        val prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
        val raw = prefs.getString(KEY_SNAPSHOT, null) ?: return TugasinWidgetSnapshot(isEmpty = true)
        return try {
            val obj = JSONObject(raw)
            val tasksArr = obj.optJSONArray("topTasks")
            val tasks = buildList {
                if (tasksArr != null) {
                    for (i in 0 until tasksArr.length()) {
                        val t = tasksArr.getJSONObject(i)
                        add(
                            WidgetTaskItem(
                                id = t.optString("id"),
                                title = t.optString("title"),
                                subject = t.optString("subject", "Umum"),
                                priority = t.optString("priority", "normal"),
                                deadline = t.optString("deadline"),
                                done = t.optBoolean("done", false)
                            )
                        )
                    }
                }
            }
            val upObj = obj.optJSONObject("upcomingDeadline")
            val upcoming = upObj?.let {
                WidgetDeadlineItem(
                    id = it.optString("id"),
                    title = it.optString("title"),
                    deadline = it.optString("deadline"),
                    priority = it.optString("priority", "normal"),
                    subject = it.optString("subject", "Umum")
                )
            }
            val clsArr = obj.optJSONArray("todayClasses")
            val classes = buildList {
                if (clsArr != null) {
                    for (i in 0 until clsArr.length()) {
                        val c = clsArr.getJSONObject(i)
                        add(
                            WidgetClassItem(
                                subject = c.optString("subject"),
                                startTime = c.optString("startTime"),
                                endTime = c.optString("endTime"),
                                room = c.optString("room"),
                                teacher = c.optString("teacher")
                            )
                        )
                    }
                }
            }
            val dotsArr = obj.optJSONArray("recentWeekDots")
            val dots = buildList {
                if (dotsArr != null) {
                    for (i in 0 until dotsArr.length()) {
                        val d = dotsArr.getJSONObject(i)
                        add(WidgetStreakDot(d.optString("date"), d.optString("status", "future")))
                    }
                }
            }
            val localPomoState = prefs.getString(KEY_POMO_STATE, null)
            val localPomoEnd = prefs.getLong(KEY_POMO_END, -1L)
            val localPomoRem = prefs.getInt(KEY_POMO_REM, -1)

            TugasinWidgetSnapshot(
                updatedAt = obj.optString("updatedAt"),
                dateKey = obj.optString("dateKey"),
                currentStreak = obj.optInt("currentStreak", 0),
                longestStreak = obj.optInt("longestStreak", 0),
                totalActiveDays = obj.optInt("totalActiveDays", 0),
                todayStudyMinutes = obj.optInt("todayStudyMinutes", 0),
                dailyTargetMinutes = obj.optInt("dailyTargetMinutes", 15),
                todayXp = obj.optInt("todayXp", 0),
                totalTasks = obj.optInt("totalTasks", 0),
                tasksDueToday = obj.optInt("tasksDueToday", 0),
                topTasks = tasks,
                upcomingDeadline = upcoming,
                todayClasses = classes,
                recentWeekDots = dots,
                pomodoroState = localPomoState ?: obj.optString("pomodoroState", "idle"),
                pomodoroEndTimeMs = if (localPomoEnd > 0) localPomoEnd else obj.optLong("pomodoroEndTimeMs", 0L).takeIf { it > 0 },
                pomodoroRemainingSeconds = if (localPomoRem >= 0) localPomoRem else obj.optInt("pomodoroRemainingSeconds", 1500),
                theme = obj.optString("theme", "light"),
                isEmpty = false
            )
        } catch (_: Exception) {
            TugasinWidgetSnapshot(isEmpty = true)
        }
    }
}

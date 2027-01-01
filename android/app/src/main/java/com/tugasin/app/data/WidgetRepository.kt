package com.tugasin.app.data

import android.content.Context
import org.json.JSONObject

object WidgetRepository {
    private const val PREF_NAME = "tugasin_widget_cache"
    private const val KEY_SNAPSHOT = "snapshot_json"
    private const val KEY_POMO_STATE = "pomo_state"
    private const val KEY_POMO_END = "pomo_end_ms"
    private const val KEY_POMO_REM = "pomo_remaining_sec"
    private const val KEY_FESTIVE_ID = "festive_theme_id"
    private const val KEY_FESTIVE_NAME = "festive_theme_name"
    private const val KEY_FESTIVE_EVENT = "festive_event_name"
    private const val KEY_FESTIVE_ACCENT = "festive_accent_color"

    fun saveSnapshotJson(context: Context, json: String) {
        val editor = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE).edit()
        editor.putString(KEY_SNAPSHOT, json)
        runCatching {
            val obj = JSONObject(json)
            val fId = obj.optString("festiveThemeId", "")
            if (fId.isNotBlank()) {
                editor.putString(KEY_FESTIVE_ID, fId)
                editor.putString(KEY_FESTIVE_NAME, obj.optString("festiveThemeName", ""))
                editor.putString(KEY_FESTIVE_EVENT, obj.optString("festiveEventName", ""))
                editor.putString(KEY_FESTIVE_ACCENT, obj.optString("accentColor", ""))
            }
        }
        editor.apply()
    }

    fun saveFestiveTheme(
        context: Context,
        themeId: String,
        themeName: String,
        eventName: String,
        accentColor: String
    ) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_FESTIVE_ID, themeId.ifBlank { "default" })
            .putString(KEY_FESTIVE_NAME, themeName)
            .putString(KEY_FESTIVE_EVENT, eventName)
            .putString(KEY_FESTIVE_ACCENT, accentColor)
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
        val savedFestiveId = prefs.getString(KEY_FESTIVE_ID, null)?.takeIf { it.isNotBlank() }
        val savedFestiveName = prefs.getString(KEY_FESTIVE_NAME, "") ?: ""
        val savedFestiveEvent = prefs.getString(KEY_FESTIVE_EVENT, "") ?: ""
        val savedFestiveAccent = prefs.getString(KEY_FESTIVE_ACCENT, "") ?: ""
        val localPomoState = prefs.getString(KEY_POMO_STATE, null)
        val localPomoEnd = prefs.getLong(KEY_POMO_END, -1L)
        val localPomoRem = prefs.getInt(KEY_POMO_REM, -1)

        val raw = prefs.getString(KEY_SNAPSHOT, null)
        if (raw.isNullOrBlank()) {
            return TugasinWidgetSnapshot(
                pomodoroState = localPomoState ?: "idle",
                pomodoroEndTimeMs = localPomoEnd.takeIf { it > 0L },
                pomodoroRemainingSeconds = if (localPomoRem >= 0) localPomoRem else 1500,
                festiveThemeId = savedFestiveId ?: "default",
                festiveThemeName = savedFestiveName,
                festiveEventName = savedFestiveEvent,
                accentColor = savedFestiveAccent,
                isEmpty = true
            )
        }

        return try {
            val obj = JSONObject(raw)
            val tasksArr = obj.optJSONArray("topTasks")
            val tasks = buildList {
                if (tasksArr != null) {
                    for (i in 0 until tasksArr.length()) {
                        val t = tasksArr.optJSONObject(i) ?: continue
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

            val nextArr = obj.optJSONArray("nextDeadlines")
            val nextDeadlines = buildList {
                if (nextArr != null) {
                    for (i in 0 until nextArr.length()) {
                        val d = nextArr.optJSONObject(i) ?: continue
                        add(
                            WidgetDeadlineItem(
                                id = d.optString("id"),
                                title = d.optString("title"),
                                deadline = d.optString("deadline"),
                                priority = d.optString("priority", "normal"),
                                subject = d.optString("subject", "Umum")
                            )
                        )
                    }
                }
            }

            val clsArr = obj.optJSONArray("todayClasses")
            val classes = buildList {
                if (clsArr != null) {
                    for (i in 0 until clsArr.length()) {
                        val c = clsArr.optJSONObject(i) ?: continue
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
                        val d = dotsArr.optJSONObject(i) ?: continue
                        add(WidgetStreakDot(d.optString("date"), d.optString("status", "future")))
                    }
                }
            }

            val snapFestiveId = obj.optString("festiveThemeId", "").takeIf { it.isNotBlank() }
            TugasinWidgetSnapshot(
                updatedAt = obj.optString("updatedAt"),
                dateKey = obj.optString("dateKey"),
                currentStreak = obj.optInt("currentStreak", 0),
                longestStreak = obj.optInt("longestStreak", 0),
                totalActiveDays = obj.optInt("totalActiveDays", 0),
                todayStudyMinutes = obj.optInt("todayStudyMinutes", 0),
                dailyTargetMinutes = obj.optInt("dailyTargetMinutes", 15).coerceAtLeast(1),
                todayXp = obj.optInt("todayXp", 0),
                totalTasks = obj.optInt("totalTasks", 0),
                tasksDueToday = obj.optInt("tasksDueToday", 0),
                topTasks = tasks,
                upcomingDeadline = upcoming,
                todayClasses = classes,
                recentWeekDots = dots,
                pomodoroState = localPomoState ?: obj.optString("pomodoroState", "idle"),
                pomodoroEndTimeMs = (if (localPomoEnd > 0L) localPomoEnd else obj.optLong("pomodoroEndTimeMs", 0L)).takeIf { it > 0L },
                pomodoroRemainingSeconds = if (localPomoRem >= 0) localPomoRem else obj.optInt("pomodoroRemainingSeconds", 1500),
                theme = obj.optString("theme", "light"),
                isEmpty = false,
                festiveThemeId = savedFestiveId ?: snapFestiveId ?: "default",
                festiveThemeName = savedFestiveName.ifBlank { obj.optString("festiveThemeName", "") },
                festiveEventName = savedFestiveEvent.ifBlank { obj.optString("festiveEventName", "") },
                accentColor = savedFestiveAccent.ifBlank { obj.optString("accentColor", "") },
                completedTasksCount = obj.optInt("completedTasksCount", 0),
                overdueTasksCount = obj.optInt("overdueTasksCount", 0),
                nextDeadlines = nextDeadlines
            )
        } catch (_: Exception) {
            TugasinWidgetSnapshot(
                festiveThemeId = savedFestiveId ?: "default",
                festiveThemeName = savedFestiveName,
                festiveEventName = savedFestiveEvent,
                accentColor = savedFestiveAccent,
                isEmpty = true
            )
        }
    }
}

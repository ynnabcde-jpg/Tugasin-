package com.tugasin.app.data

data class WidgetTaskItem(
    val id: String,
    val title: String,
    val subject: String,
    val priority: String,
    val deadline: String,
    val done: Boolean
)

data class WidgetDeadlineItem(
    val id: String,
    val title: String,
    val deadline: String,
    val priority: String,
    val subject: String
)

data class WidgetClassItem(
    val subject: String,
    val startTime: String,
    val endTime: String,
    val room: String,
    val teacher: String
)

data class WidgetStreakDot(
    val date: String,
    val status: String
)

data class TugasinWidgetSnapshot(
    val updatedAt: String = "",
    val dateKey: String = "",
    val currentStreak: Int = 0,
    val longestStreak: Int = 0,
    val totalActiveDays: Int = 0,
    val todayStudyMinutes: Int = 0,
    val dailyTargetMinutes: Int = 15,
    val todayXp: Int = 0,
    val totalTasks: Int = 0,
    val tasksDueToday: Int = 0,
    val topTasks: List<WidgetTaskItem> = emptyList(),
    val upcomingDeadline: WidgetDeadlineItem? = null,
    val todayClasses: List<WidgetClassItem> = emptyList(),
    val recentWeekDots: List<WidgetStreakDot> = emptyList(),
    val pomodoroState: String = "idle",
    val pomodoroEndTimeMs: Long? = null,
    val pomodoroRemainingSeconds: Int = 1500,
    val theme: String = "light",
    val isEmpty: Boolean = true,
    val festiveThemeId: String = "default",
    val festiveThemeName: String = "",
    val festiveEventName: String = "",
    val accentColor: String = "",
    val completedTasksCount: Int = 0,
    val overdueTasksCount: Int = 0,
    val nextDeadlines: List<WidgetDeadlineItem> = emptyList()
)

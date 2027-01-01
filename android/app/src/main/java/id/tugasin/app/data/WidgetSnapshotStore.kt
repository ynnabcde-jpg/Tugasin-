package id.tugasin.app.data

import android.content.Context
import com.google.gson.Gson
import com.google.gson.annotations.SerializedName

data class WidgetTaskItem(
    @SerializedName("id") val id: String = "",
    @SerializedName("title") val title: String = "",
    @SerializedName("subject") val subject: String = "Umum",
    @SerializedName("colorToken") val colorToken: String = "sky",
    @SerializedName("isDone") val isDone: Boolean = false,
    @SerializedName("dueLabel") val dueLabel: String = "Hari ini"
)

data class WidgetSnapshot(
    @SerializedName("updatedAt") val updatedAt: String = "",
    @SerializedName("displayName") val displayName: String = "Sobat Tugasin",
    @SerializedName("level") val level: Int = 1,
    @SerializedName("levelTitle") val levelTitle: String = "Pemula Ceria",
    @SerializedName("xpInLevel") val xpInLevel: Int = 0,
    @SerializedName("xpForNextLevel") val xpForNextLevel: Int = 120,
    @SerializedName("streakDays") val streakDays: Int = 0,
    @SerializedName("freezeCount") val freezeCount: Int = 0,
    @SerializedName("focusMinutesToday") val focusMinutesToday: Int = 0,
    @SerializedName("dailyXpToday") val dailyXpToday: Int = 0,
    @SerializedName("dailyXpGoal") val dailyXpGoal: Int = 120,
    @SerializedName("topTasks") val topTasks: List<WidgetTaskItem> = emptyList()
)

object WidgetSnapshotStore {
    private const val PREF_NAME = "tugasin_widget_prefs"
    private const val KEY_SNAPSHOT = "snapshot_json"
    private const val KEY_PENDING_TOGGLES = "pending_toggles"
    private val gson = Gson()

    fun saveSnapshot(context: Context, json: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_SNAPSHOT, json)
            .apply()
    }

    fun loadSnapshot(context: Context): WidgetSnapshot {
        val raw = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .getString(KEY_SNAPSHOT, null) ?: return WidgetSnapshot()
        return try {
            gson.fromJson(raw, WidgetSnapshot::class.java) ?: WidgetSnapshot()
        } catch (_: Exception) {
            WidgetSnapshot()
        }
    }

    fun queueTaskToggle(context: Context, taskId: String) {
        val prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
        val current = prefs.getStringSet(KEY_PENDING_TOGGLES, emptySet())?.toMutableSet() ?: mutableSetOf()
        current.add(taskId)
        prefs.edit().putStringSet(KEY_PENDING_TOGGLES, current).apply()

        // Optimistic local UI flip inside cached snapshot
        val snap = loadSnapshot(context)
        val updatedTasks = snap.topTasks.map {
            if (it.id == taskId) it.copy(isDone = !it.isDone) else it
        }
        saveSnapshot(context, gson.toJson(snap.copy(topTasks = updatedTasks)))
    }

    fun getPendingToggles(context: Context): List<String> {
        return context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .getStringSet(KEY_PENDING_TOGGLES, emptySet())?.toList() ?: emptyList()
    }

    fun clearPendingToggles(context: Context) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .edit()
            .remove(KEY_PENDING_TOGGLES)
            .apply()
    }
}

package id.tugasin.app.bridge

import androidx.glance.appwidget.updateAll
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import id.tugasin.app.data.WidgetSnapshotStore
import id.tugasin.app.widget.QuickPomodoroGlanceWidget
import id.tugasin.app.widget.StreakXpGlanceWidget
import id.tugasin.app.widget.TodayTasksGlanceWidget
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

@CapacitorPlugin(name = "TugasinWidget")
class TugasinWidgetPlugin : Plugin() {

    @PluginMethod
    fun updateSnapshot(call: PluginCall) {
        val payloadJson = call.getString("payloadJson") ?: return call.reject("payloadJson required")
        val ctx = context
        WidgetSnapshotStore.saveSnapshot(ctx, payloadJson)

        CoroutineScope(Dispatchers.Default).launch {
            TodayTasksGlanceWidget().updateAll(ctx)
            StreakXpGlanceWidget().updateAll(ctx)
            QuickPomodoroGlanceWidget().updateAll(ctx)
        }

        val ret = JSObject()
        ret.put("updated", true)
        call.resolve(ret)
    }

    @PluginMethod
    fun getPendingToggles(call: PluginCall) {
        val ids = WidgetSnapshotStore.getPendingToggles(context)
        val arr = JSArray()
        ids.forEach { arr.put(it) }
        val ret = JSObject()
        ret.put("taskIds", arr)
        call.resolve(ret)
    }

    @PluginMethod
    fun clearPendingToggles(call: PluginCall) {
        WidgetSnapshotStore.clearPendingToggles(context)
        val ret = JSObject()
        ret.put("cleared", true)
        call.resolve(ret)
    }
}

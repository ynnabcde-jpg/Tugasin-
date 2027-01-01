package com.tugasin.app.data

import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.tugasin.app.receivers.WidgetUpdateWorker

@CapacitorPlugin(name = "TugasinWidgetBridge")
class WidgetBridgePlugin : Plugin() {
    @PluginMethod
    fun syncSnapshot(call: PluginCall) {
        val json = call.getString("json") ?: return call.reject("Payload json kosong.")
        WidgetRepository.saveSnapshotJson(context, json)
        WidgetUpdateWorker.enqueueImmediate(context)
        call.resolve(JSObject().put("ok", true))
    }

    @PluginMethod
    fun clearData(call: PluginCall) {
        WidgetRepository.clearAll(context)
        WidgetUpdateWorker.enqueueImmediate(context)
        call.resolve(JSObject().put("ok", true))
    }
}

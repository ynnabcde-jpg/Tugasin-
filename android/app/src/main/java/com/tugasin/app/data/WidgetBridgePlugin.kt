package com.tugasin.app.data

import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.tugasin.app.receivers.WidgetUpdateWorker

@CapacitorPlugin(name = "TugasinWidget")
class WidgetBridgePlugin : Plugin() {
    @PluginMethod
    fun syncSnapshot(call: PluginCall) {
        val json = call.getString("json") ?: return call.reject("Payload json kosong.")
        WidgetRepository.saveSnapshotJson(context, json)
        WidgetUpdateWorker.enqueueImmediate(context)
        call.resolve(JSObject().put("ok", true))
    }

    @PluginMethod
    fun syncFestiveTheme(call: PluginCall) {
        val themeId = call.getString("themeId") ?: "default"
        val themeName = call.getString("themeName") ?: ""
        val eventName = call.getString("eventName") ?: ""
        val accentColor = call.getString("accentColor") ?: ""
        WidgetRepository.saveFestiveTheme(context, themeId, themeName, eventName, accentColor)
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

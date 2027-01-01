package com.tugasin.app

import android.os.Bundle
import com.getcapacitor.BridgeActivity
import com.tugasin.app.data.WidgetBridgePlugin
import com.tugasin.app.receivers.WidgetUpdateWorker

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(WidgetBridgePlugin::class.java)
        super.onCreate(savedInstanceState)
        WidgetUpdateWorker.schedulePeriodic(this)
    }
}

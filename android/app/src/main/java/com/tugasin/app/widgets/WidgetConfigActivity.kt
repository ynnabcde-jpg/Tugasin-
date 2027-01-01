package com.tugasin.app.widgets

import android.appwidget.AppWidgetManager
import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import com.tugasin.app.receivers.WidgetUpdateWorker

class WidgetConfigActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setResult(RESULT_CANCELED)
        val appWidgetId = intent?.extras?.getInt(
            AppWidgetManager.EXTRA_APPWIDGET_ID,
            AppWidgetManager.INVALID_APPWIDGET_ID
        ) ?: AppWidgetManager.INVALID_APPWIDGET_ID

        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(48, 64, 48, 48)
        }
        layout.addView(TextView(this).apply {
            text = "Pasang Widget TUGASIN!"
            textSize = 20f
        })
        layout.addView(TextView(this).apply {
            text = "Widget akan membaca ringkasan lokal yang tersinkron dari aplikasi TUGASIN! dan tetap ringan bagi baterai."
            setPadding(0, 16, 0, 32)
        })
        layout.addView(Button(this).apply {
            text = "Simpan & Tampilkan Widget"
            setOnClickListener {
                WidgetUpdateWorker.enqueueImmediate(this@WidgetConfigActivity)
                val res = Intent().putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId)
                setResult(RESULT_OK, res)
                finish()
            }
        })
        setContentView(layout)
    }
}

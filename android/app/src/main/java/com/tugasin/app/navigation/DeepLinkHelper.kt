package com.tugasin.app.navigation

import android.content.Intent
import android.net.Uri
import androidx.glance.action.Action
import androidx.glance.appwidget.action.actionStartActivity
import com.tugasin.app.MainActivity

object DeepLinkHelper {
    fun openRouteAction(path: String): Action {
        val intent = Intent(Intent.ACTION_VIEW, Uri.parse("tugasin://app$path")).apply {
            setClassName("com.tugasin.app", MainActivity::class.java.name)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        return actionStartActivity(intent)
    }
}

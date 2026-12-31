package id.tugasin.app.data
import android.content.Context
object WidgetDataBridge {
  fun clearOnLogout(context: Context) { context.getSharedPreferences("tugasin_widget_cache", Context.MODE_PRIVATE).edit().clear().apply() }
}

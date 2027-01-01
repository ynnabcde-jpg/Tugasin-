package id.tugasin.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import id.tugasin.app.bridge.TugasinWidgetPlugin;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(TugasinWidgetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}

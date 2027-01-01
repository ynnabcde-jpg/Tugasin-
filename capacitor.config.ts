import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tugasin.app',
  appName: 'TUGASIN!',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_tugasin',
      iconColor: '#5B8FE0',
    },
    App: {
      disableBackButtonHandler: false,
    },
  },
  android: {
    backgroundColor: '#FDFCFD',
    allowMixedContent: false,
  },
};

export default config;

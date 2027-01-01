import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.tugasin.app',
  appName: 'TUGASIN!',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#FFFDF8',
  },
  plugins: {
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#E2F4FC',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_tugasin',
      iconColor: '#BFA2DB',
    },
  },
};

export default config;

import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tugasin.app',
  appName: 'TUGASIN!',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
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

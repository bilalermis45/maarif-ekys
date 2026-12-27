import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.maarifekys.app',
  appName: 'MEB EKYS AI',
  webDir: 'dist',
  server: {
    url: 'https://maarif-ekys.vercel.app',
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;

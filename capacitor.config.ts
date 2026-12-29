import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.shiftdrive.launcher',
  appName: 'ShiftDrive',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  android: {
    backgroundColor: '#0c0b0a',
    allowMixedContent: false,
    captureInput: true,
  },
};

export default config;

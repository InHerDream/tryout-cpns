// Konfigurasi Expo. Nama, ikon, warna, dan bundle id diambil dari ../merek/merek.json
// sehingga penggantian merek cukup di satu folder.
const merek = require('../merek/merek.json');

const projectId = process.env.EAS_PROJECT_ID;
// Versi web dipasang di pastiasn.id/app (halaman depan ada di pastiasn.id). Hanya diisi saat
// membangun web (lihat skrip/bangun-situs.mjs), supaya build Android/iOS dan update OTA tidak terpengaruh.
const baseUrl = process.env.EXPO_WEB_BASE_URL;

module.exports = () => ({
  expo: {
    name: merek.nama,
    slug: merek.slug,
    scheme: merek.skema,
    version: merek.versi,
    orientation: 'portrait',
    icon: '../merek/ikon.png',
    userInterfaceStyle: 'light',
    backgroundColor: merek.warna.latar,
    ios: {
      bundleIdentifier: merek.bundleId,
      supportsTablet: true,
      config: { usesNonExemptEncryption: false },
      infoPlist: {
        NSPhotoLibraryUsageDescription: 'Dipakai untuk memilih foto bukti transfer pembayaran.',
      },
    },
    android: {
      package: merek.bundleId,
      // Naikkan setiap kali mengunggah build baru ke Google Play (kode 1 sudah terunggah; kode 2 dan 3 sudah dibangun).
      versionCode: 4,
      // Izin yang tidak dipakai aplikasi. Dibuang agar review Google Play tidak menanyakannya.
      blockedPermissions: [
        'android.permission.RECORD_AUDIO',
        'android.permission.SYSTEM_ALERT_WINDOW',
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
      ],
      adaptiveIcon: {
        foregroundImage: '../merek/ikon-adaptif.png',
        backgroundColor: merek.warna.ikonLatar,
      },
    },
    web: {
      favicon: '../merek/favicon.png',
      output: 'single',
      name: merek.judulToko,
      shortName: merek.nama,
      description: merek.tagline,
      themeColor: merek.warna.tinta,
    },
    plugins: [
      'expo-router',
      'expo-web-browser',
      'expo-font',
      ['expo-splash-screen', {
        image: '../merek/splash.png',
        imageWidth: 180,
        resizeMode: 'contain',
        backgroundColor: merek.warna.latar,
        dark: { image: '../merek/splash.png', backgroundColor: merek.warna.latarGelap },
      }],
      // Pembelian di App Store dan Google Play. Butuh development build, tidak jalan di Expo Go.
      'expo-iap',
      ['expo-image-picker', { photosPermission: 'Dipakai untuk memilih foto bukti transfer pembayaran.', cameraPermission: false, microphonePermission: false }],
    ],
    experiments: { typedRoutes: true, ...(baseUrl ? { baseUrl } : {}) },
    runtimeVersion: { policy: 'appVersion' },
    updates: projectId ? { url: `https://u.expo.dev/${projectId}` } : { enabled: false },
    extra: {
      merek,
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
      ...(projectId ? { eas: { projectId } } : {}),
    },
  },
});

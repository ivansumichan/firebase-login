# Firebase Auth App

Aplikasi autentikasi React Native dengan Expo, TypeScript, React Navigation, dan Firebase Authentication. Login email/password dan Google langsung menggunakan Firebase Authentication; aplikasi ini tidak memakai backend tambahan.

## Menyiapkan Firebase

1. Buat project di [Firebase Console](https://console.firebase.google.com/).
2. Pada **Project settings → General → Your apps**, tambahkan aplikasi Web dan salin nilai konfigurasi Firebase.
3. Aktifkan **Authentication → Sign-in method → Email/Password**.
4. Jika `.env` belum ada, buat dari template:

   ```powershell
   if (-not (Test-Path .env)) { Copy-Item .env.example .env }
   ```

5. Isi enam variabel `EXPO_PUBLIC_FIREBASE_*` di `.env` menggunakan nilai dari Firebase Web App. Jangan commit `.env`; variabel tersebut sudah masuk `.gitignore`.

Variabel Expo `EXPO_PUBLIC_*` tertanam ke bundle aplikasi. Perlakukan nilainya sebagai konfigurasi publik, bukan sebagai tempat menyimpan secret atau service-account key.

## Mengaktifkan Google Sign-In

1. Di Firebase Console, buka **Authentication → Sign-in method**, aktifkan **Google**, lalu simpan.
2. Di **Project settings → General**, pilih project ID yang benar dan pastikan email dukungan project tersedia.
3. Di Google Cloud Console untuk project Firebase yang sama, konfigurasi **OAuth consent screen** dan buat OAuth 2.0 Client ID bertipe **Web application**. Isi nilai client ID sebagai `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
4. Buat OAuth 2.0 Client ID bertipe **Android** untuk package name aplikasi dan SHA-1 certificate yang digunakan. Isi sebagai `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`. Samakan package name dengan `android.package` di `app.json`; gunakan SHA-1 dari build/signing certificate yang akan dipakai.
5. Untuk iOS, buat OAuth 2.0 Client ID bertipe **iOS** yang menggunakan bundle identifier aplikasi, lalu isi `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`. Nilai ini opsional untuk Android-only builds.
6. Pastikan Google provider pada Firebase menggunakan Web client ID project yang sama. Jangan gunakan client ID dari project Google/Firebase berbeda.
7. Setelah mengubah `.env`, restart Expo dengan cache bersih:

   ```powershell
   npx expo start --clear
   ```

Google login menggunakan OAuth Authorization Code + PKCE melalui `expo-auth-session`, lalu menukar ID token dengan Firebase credential. **OAuth redirect tidak dapat diuji dengan Expo Go**; gunakan development build dan pastikan OAuth client/package/SHA-1 serta redirect scheme cocok.

`android.package` dan `ios.bundleIdentifier` saat ini bernilai contoh `com.example.firebaseauthapp`. Ganti dengan identifier unik milik aplikasi Anda sebelum membuat OAuth client atau membangun aplikasi.

## Menjalankan aplikasi

```powershell
npm install
npx expo start
```

Untuk alur email/password, jalankan di Expo Go atau development build. Untuk Google Sign-In, buat development build Android (`npx expo run:android`) atau build EAS, lalu jalankan Metro dengan `npx expo start --dev-client`. Jika variabel Firebase belum diisi, aplikasi menampilkan petunjuk konfigurasi dan menonaktifkan aksi autentikasi.

## Struktur utama

```text
app/
  components/   # Input dan tombol reusable
  navigation/   # Stack yang bergantung pada status autentikasi
  screens/      # Login, Register, Home, dan Details
  services/     # Operasi Firebase Authentication dan pesan error
  types/        # Tipe route React Navigation
FirebaseConfig.ts
App.tsx
.env.example
```

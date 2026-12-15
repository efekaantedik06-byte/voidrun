# VOIDRUN — App Store & Google Play Store Yayınlama Rehberi

Bu proje **Capacitor** ile hem **iOS (App Store)** hem de **Android (Google Play Store)** için paketlenmeye hazır hale getirilmiştir.

## 1. Hazır Dosyalar & Varlıklar
- **Web Build:** `www/` (`npm run build:web` ile güncellenir)
- **iOS Projesi:** `ios/App/App.xcworkspace` (Xcode ile açılır)
- **Android Projesi:** `android/` (Android Studio ile açılır)
- **App Store İkonu (`1024×1024`):** `store-assets/icon-1024.png` *(iOS `AppIcon` içine gömülü)*
- **Google Play İkonu (`512×512`):** `store-assets/icon-512.png` *(Android `mipmap-*` ikonları güncel)*
- **Google Play Kapak Görseli (`1024×500`):** `store-assets/feature-graphic-1024x500.png`
- **Gizlilik Politikası (TR + EN):** `privacy.html` *(GitHub Pages ile ücretsiz HTTPS linki alınır)*
- **Offline Pixel Font:** `assets/fonts/` (`Silkscreen` — internetsiz ortamda tam uyumlu)
- **Uygulama İçi Hesap Silme:** Ayarlar → **Hesabı Kalıcı Sil** *(Apple Guideline 5.1.1(v) & Google Play uyumlu)*
- **iOS ATT & Android Geri Tuşu:** `js/native.js` içinde otomatik yönetilir

---

## 2. Yayın Öncesi Gerçek AdMob ID Değişimi
Şu an projede Google'ın resmi **Test AdMob ID'leri** (`IS_TESTING: true`) tanımlıdır. Yayına göndermeden önce kendi Google AdMob hesabından aldığın gerçek ID'lerle şu 3 yeri güncelle:
1. `js/config.js` → `ADMOB.IS_TESTING: false`, `REWARDED_IOS` ve `REWARDED_ANDROID`
2. `ios/App/App/Info.plist` → `GADApplicationIdentifier`
3. `android/app/src/main/AndroidManifest.xml` → `com.google.android.gms.ads.APPLICATION_ID`

Değişiklikten sonra tek komutla tüm platformları eşitle:
```bash
npm run cap:sync
```

---

## 3. Apple App Store'a Yükleme (Mac + Xcode)
1. [Apple Developer Program](https://developer.apple.com/programs/) hesabınla giriş yap.
2. Projeyi Xcode'da aç:
   ```bash
   npm run ios
   ```
3. Xcode'da sol üstten **App → Signing & Capabilities** sekmesine git:
   - **Team** olarak kendi Apple Developer hesabını seç.
   - **Bundle Identifier** (`com.voidrun.game`) kısmını istersen kendi alan adına göre güncelle.
   - **Deployment Info** bölümünden yalnızca **Portrait** (Dikey) yönünü işaretli bırak.
4. Üst menüden **Product → Archive** seç, ardından **Distribute App → App Store Connect → Upload** ile gönder.
5. [App Store Connect](https://appstoreconnect.apple.com) üzerinden ekran görüntülerini, aşağıdaki TR/EN açıklamaları ve `privacy.html` linkini ekleyip **İncelemeye Gönder (Submit for Review)** butonuna bas.

---

## 4. Google Play Store'a Yükleme (Android Studio)
1. [Google Play Console](https://play.google.com/console) geliştirici hesabını aç.
2. Projeyi Android Studio'da aç:
   ```bash
   npm run android
   ```
3. Üst menüden **Build → Generate Signed App Bundle / APK → Android App Bundle (.aab)** seçerek kendi imzalama anahtarınla (Keystore) `.aab` dosyasını oluştur.
   *(Önemli: Keystore dosyanı ve şifresini güvenli bir yerde yedekle!)*
4. Google Play Console'da yeni uygulama oluştur, `.aab` dosyasını yükle, `store-assets/icon-512.png`, `store-assets/feature-graphic-1024x500.png`, ekran görüntüleri ve `privacy.html` linkini ekleyip yayına gönder.

---

## 5. Hazır Mağaza Metinleri (Kopyala-Yapıştır)

### Türkçe (TR)
- **Uygulama Adı:** VOIDRUN: Karanlık Zindan
- **Kısa Açıklama (80 karakter):** Tek parmakla zıpla, eğil, atıl! 25 eşsiz boss'u aş, prensesi kurtar!
- **Tam Açıklama:**
  Karanlık Zindan seni bekliyor! **VOIDRUN**, 2x HD pixel-art grafiklere sahip, yüksek tempolu bir karanlık fantezi sonsuz koşu (endless runner) oyunudur.

  - **Tek Parmakla Akıcı Kontroller:** Yukarı kaydır zıpla, aşağı kaydır eğil, sağa kaydır **Kılıç Atılımı (Void Dash)** ile engelleri parçala, sola kaydır **Kalkan Duruşu** ile saldırıları savuştur!
  - **25 Biyom & 25 Eşsiz Bölüm Boss'u:** Taş Zindan'dan Boşluk İmparatorluğu'na kadar 25 farklı dünyada her bölüme özel dev bosslarla yüzleş! Altın küreleri geri yansıtarak karşı saldırı yap.
  - **25 Farklı Kule Mini Oyunu & Lütuf Kartları:** Her 1000 puanda Karanlık Kule'ye ulaş, eşsiz mini oyunlarla prensesi kurtar ve koşunu güçlendiren **Roguelike Lütuf Kartları**ndan birini seç!
  - **Derin Market & Koleksiyon:** Özel pasifli **16 Şövalye Zırhı**, **10 Yoldaş Pet**, **6 Koşu İzi**, **14 Kalıcı Yükseltme**, **5 Gizemli Sandık**, **40 Başarım Rozeti** ve **25 Biyom Atlası**.
  - **Günlük Etkinlikler & Online Sıralama:** 7 Günlük Ödül, Günlük Şans Çarkı, her gün değişen **Günlük Sınav**, Dünya Top 20 Sıralaması ve kullanıcı adıyla arkadaş ekleme!
  - **TR / EN Dil Desteği & Çevrimdışı Oynanış:** İnternet olmadan da her yerde kesintisiz oyna!

### English (EN)
- **App Name:** VOIDRUN: Dark Dungeon
- **Short Description (80 chars):** Swipe to jump, duck & Void Dash! Conquer 25 unique bosses & rescue the Princess!
- **Full Description:**
  Enter the Dark Dungeon! **VOIDRUN** is a fast-paced 2x HD pixel-art dark fantasy endless runner crafted for crisp one-thumb mobile arcade action.

  - **Fluid One-Thumb Swipe Controls:** Swipe Up to jump, Down to duck & fast-fall, Right to unleash **Void Dash** through spikes & fireballs, and Left to raise **Aegis Guard**!
  - **25 Biomes & 25 Unique Stage Bosses:** Race across 25 dark-fantasy worlds—each guarded by its own giant stage boss! Parry glowing golden orbs right back to deal massive counter-damage.
  - **25 Tower Minigames & Roguelike Boons:** Reach the Dark Tower every 1000 points, beat 25 unique minigames to rescue the Princess, and draft 1 of 3 powerful **Run Boons**!
  - **Massive Progression & Collection:** Unlock **16 Knight Armors** with unique passives, **10 Companion Pets**, **6 Running Trails**, **14 Permanent Upgrades**, **5 Mystery Chests**, **40 Achievement Badges**, and a **25-Biome Atlas**.
  - **Daily Events & Online Leaderboards:** 7-Day Daily Rewards, Daily Lucky Wheel, rotating **Daily Challenges**, Global Top 20 Leaderboard, and Friend Challenges!
  - **Offline Ready & Bilingual (EN/TR):** Play anywhere with instant English & Turkish switching!

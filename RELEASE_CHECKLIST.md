# VOIDRUN — App Store & Google Play Store Yayınlama Rehberi

Bu proje **Capacitor** ile hem **iOS (App Store)** hem de **Android (Google Play Store)** için paketlenmeye hazır hale getirilmiştir.

## 1. Hazır Dosyalar & Varlıklar
- **Web Build:** `www/` (`npm run build:web` ile güncellenir)
- **iOS Projesi:** `ios/App/App.xcworkspace` (Xcode ile açılır)
- **Android Projesi:** `android/` (Android Studio ile açılır)
- **App Store İkonu (`1024×1024`):** `store-assets/icon-1024.png`
- **Google Play İkonu (`512×512`):** `store-assets/icon-512.png`
- **Google Play Kapak Görseli (`1024×500`):** `store-assets/feature-graphic-1024x500.png`
- **Gizlilik Politikası (TR + EN):** `privacy.html` *(Ücretsiz GitHub Pages / Netlify'a yükleyip linkini mağazalara yapıştırabilirsin)*

---

## 2. Kodu Değiştirdikten Sonra Senkronize Etme
Oyunda herhangi bir değişiklik yaptığında tek komut yeterlidir:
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
4. `App/Assets.xcassets/AppIcon` içine `store-assets/icon-1024.png` dosyasını sürükleyip bırak.
5. Üst menüden **Product → Archive** seç, ardından **Distribute App → App Store Connect → Upload** ile gönder.
6. [App Store Connect](https://appstoreconnect.apple.com) üzerinden ekran görüntülerini, aşağıdaki TR/EN açıklamaları ve `privacy.html` linkini ekleyip **İncelemeye Gönder (Submit for Review)** butonuna bas.

---

## 4. Google Play Store'a Yükleme (Android Studio)
1. [Google Play Console](https://play.google.com/console) geliştirici hesabını aç.
2. Projeyi Android Studio'da aç:
   ```bash
   npm run android
   ```
3. `android/app/src/main/AndroidManifest.xml` içinde `android:screenOrientation="portrait"` ayarlı olduğundan emin ol.
4. Android Studio'da **File → New → Image Asset** ile `store-assets/icon-1024.png` dosyasını uygulama ikonu olarak uygula.
5. Üst menüden **Build → Generate Signed App Bundle / APK → Android App Bundle (.aab)** seçerek kendi imzalama anahtarınla (Keystore) `.aab` dosyasını oluştur.
   *(Önemli: Keystore dosyanı ve şifresini güvenli bir yerde yedekle!)*
6. Google Play Console'da yeni uygulama oluştur, `.aab` dosyasını yükle, `store-assets/icon-512.png`, `store-assets/feature-graphic-1024x500.png`, ekran görüntüleri ve `privacy.html` linkini ekleyip yayına gönder.

---

## 5. Hazır Mağaza Metinleri (Kopyala-Yapıştır)

### Türkçe (TR)
- **Uygulama Adı:** VOIDRUN: Karanlık Zindan
- **Kısa Açıklama (80 karakter):** Tek parmakla zıpla, eğil, kılıç atılımı yap! Dev bossları aş, prensesi kurtar!
- **Tam Açıklama:**
  Karanlık Zindan seni bekliyor! **VOIDRUN**, yüksek tempolu, 2D pixel-art bir karanlık fantezi sonsuz koşu (endless runner) oyunudur.

  - **Tek Parmakla Akıcı Kontroller:** Yukarı kaydır zıpla, aşağı kaydır eğil, sağa kaydır **Kılıç Atılımı (Void Dash)** ile engelleri parçala!
  - **3 Farklı Biyom & Dev Bosslar:** Taş Zindan'da *Kızıl Ejderha*, Lav Mahzeni'nde *Lav Golemi* ve Boşluk Diyarı'nda *Boşluk Gözü* ile yüzleş! Altın küreleri geri yansıtarak bosslara karşı saldırı yap.
  - **Her 1000 Puanda Karanlık Kule:** Kule kapılarını aç, 3 farklı mini oyunla (*Kilit Kırma, Muhafız Düellosu, Rün Mührü*) prensesi kurtar ve dev altın ödüllerini kap!
  - **Zengin Market & Rozetler:** Özel pasifli 6 şövalye zırhı, 4 kalıcı yükseltme, tek kullanımlık eşyalar ve 8 kalıcı başarım rozeti.
  - **Tamamen Çevrimdışı & TR/EN Dil Desteği:** İnternet gerektirmez, her yerde anında oyna!

### English (EN)
- **App Name:** VOIDRUN: Dark Dungeon
- **Short Description (80 chars):** Swipe to jump, duck & Void Dash! Conquer giant bosses and rescue the Princess!
- **Full Description:**
  Enter the Dark Dungeon! **VOIDRUN** is a fast-paced 2D pixel-art dark fantasy endless runner built for one-thumb mobile arcade action.

  - **Crisp Swipe Controls:** Swipe Up to jump, Down to duck & fast-fall, and Right to unleash **Void Dash**—smashing straight through spikes, bats, and fireballs!
  - **3 Biomes & Giant Bosses:** Battle the *Crimson Dragon* in the Stone Dungeon, the *Lava Golem* in the Lava Vault, and the *Void Eye* in the Void Realm. Parry glowing golden orbs right back at the Boss!
  - **1000-Point Dark Tower Quests:** Reach the towering Gothic Keep and master 3 rotating minigames (*Lock Breaker, Guardian Duel, Rune Seal*) to rescue the Princess for massive gold rewards!
  - **Deep Market & Badges:** Unlock 6 knight armors with unique passive perks, 4 permanent upgrades, starter consumables, and 8 achievement badges.
  - **100% Offline & Bilingual (EN/TR):** Play anywhere with instant Turkish & English language switching!

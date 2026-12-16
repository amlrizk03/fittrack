# Kabul ve doğrulama planı

## Bu ortamda doğrulananlar

- 17 otomatik test geçti: Haversine, GPS doğruluk/gürültü/hız sınırları, yeni segment, tarih, seri, rozet eşikleri, manuel giriş; pause/resume kaynak temizliği, arka plan duraklatma, izin beklerken iptal, geç gelen GPS aboneliği ve bisiklet.
- JSX dosyaları Babel parser ile; göreli importlar ve JSON yapılandırmaları yerel statik kontrolle doğrulandı.
- `create-expo-app` ve `expo-doctor` npm DNS hatası yüzünden çalıştırılamadı. Paket kurulumu ve Metro export henüz doğrulanmış değildir.

## Kurulum sonrası zorunlu kontroller

| Senaryo | Beklenen sonuç | Durum |
| --- | --- | --- |
| `scripts/setup.ps1` | Güncel blank şablon, bağımlılıklar ve Doctor tamamlanır | Bekliyor |
| `npm run export:check` | Android Metro paketi hatasız oluşur | Bekliyor |
| Kayıt / giriş / reset | Hatalı formlar engellenir, gerçek hesap akışları tamamlanır | Firebase gerekli |
| Uygulamayı kapat/aç | Oturum korunur, kullanıcıya ait veriler gelir | Cihaz gerekli |
| İki hesapla veri izolasyonu | A hesabı B hesabının profil/aktivite/rozetlerini okuyamaz/yazamaz | Firebase gerekli |
| Rules Playground | Oturumsuz erişim, negatif adım, bilinmeyen tür, fazla alan reddedilir | Firebase gerekli |
| İki istemciden aynı rozet | Tek belge, transaction sonucu yalnızca ilkinde `true` | Firebase gerekli |
| Fiziksel yürüyüş | Geçerli GPS noktaları rota ve mesafe oluşturur | Cihaz gerekli |
| İzin reddi / GPS kapalı | Açıklama görünür; manuel tamamlama çalışır | Cihaz gerekli |
| Duraklat, yer değiştir, devam et | Haritada ayrı segment, mola hareketi mesafeye eklenmez | Cihaz gerekli |
| Arka plana al | Süre ve kaynaklar durur; dönüşte otomatik başlamaz | Cihaz gerekli |
| İzin ekranında iptal | Geç izin cevabı takibi yeniden başlatmaz | Taklit API testi geçti; cihaz bekliyor |
| Android Expo Go | Adım sayarı yerine manuel giriş kullanılabilir | Cihaz gerekli |
| Development Build | İvmeölçer, jiroskop, Pedometer izinleri ve verileri | Cihaz gerekli |
| Hatalı manuel giriş | NaN, negatif, gelecek tarih, geçersiz gün ve bisiklet adımı engellenir | Mantık testleri geçti |
| CRUD | Ekle/düzenle/sil değişiklikleri tüm ekranlara yansır | Firebase gerekli |
| Bağlantıyı kes / kayıt dene | Başarı gösterilmez; form korunur; tekrar deneme aynı ID'yi kullanır | Firebase gerekli |
| Silme iptali | Belge değişmez; silme onayı sonrası özetler güncellenir | Firebase gerekli |
| 6 rozet | Eşiklere göre kazanılır; aktivite silince korunur | Mantık testleri geçti; entegrasyon bekliyor |
| Hedef değiştir | Yeni hedef dashboard'a yansır; eski goalAtSave değişmez | Firebase gerekli |
| Test bildirimi | İzin sonrası yaklaşık 5 sn içinde yerel bildirim | Cihaz gerekli |
| Hatırlatıcı değiştir / kapat | Önceki kullanıcı hatırlatıcısı kaldırılır; yeni saat tek plan oluşturur | Cihaz gerekli |
| Çıkış / hesap değişimi | Hatırlatıcı ve abonelikler temizlenir; eski kullanıcı verisi gösterilmez | Cihaz gerekli |
| Küçük ekran, büyük yazı | Taşma/örtüşme yok, klavye formu erişilmez kılmaz | Görsel test bekliyor |
| TalkBack/VoiceOver | Buton etiketleri, hedef ilerlemesi ve grafik özetleri okunur | Erişilebilirlik testi bekliyor |

## İzolasyon kontrolü

1. A hesabıyla kayıt oluşturun, UID'yi Firebase Console'dan alın.
2. B hesabıyla aynı yolu okumayı/yazmayı Rules Playground'da deneyin; sonuç `deny` olmalı.
3. A hesabıyla kendi yoluna doğru veri yazmayı deneyin; sonuç `allow` olmalı.
4. Oturumsuz aynı erişim `deny`; `achievements` güncelleme/silme sahibi için de `deny` olmalı.

Bu kontroller yapılmadan Firebase güvenliğinin entegrasyon düzeyinde test edildiği iddia edilmemelidir.

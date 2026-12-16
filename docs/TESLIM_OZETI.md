# FitTrack — Teslim Formu Özeti

**Ders:** Mobil Programlama  
**Proje:** FitTrack — Fiziksel Aktivite Takip Uygulaması  
**Dil / çatı:** JavaScript, React Native, Expo  
**Öğrenci / numara:** Teslimden önce doldurulacak.

## Proje özeti

FitTrack, kullanıcının yürüyüş, koşu ve bisiklet aktivitelerini kaydetmesini ve gelişimini izlemesini sağlayan bir mobil uygulamadır. Firebase Authentication ile kullanıcı hesabı, Cloud Firestore ile kullanıcıya özel aktivite geçmişi sağlanır. Uygulama ön planda GPS rotası, süre ve desteklenen cihazlarda adım verisi toplar; donanım kısıtlarında manuel giriş sunar. Günlük hedef halkası, dönem istatistikleri, canlı sensör grafikleri ve altı rozet, verilerin anlaşılır biçimde sunulmasını amaçlar.

## Öne çıkan teknik özellikler

- Expo Router ile beş ana sekme, iki gizli ekran ve kimlik doğrulama yönlendirmeleri.
- AsyncStorage destekli kalıcı Firebase Auth oturumu; kullanıcıya göre sınırlandırılmış Firestore kuralları.
- Firestore CRUD, gerçek zamanlı abonelikler ve transaction ile yinelenmeyen rozet kaydı.
- Haversine mesafesi; 25 m doğruluk, 3 m hareket ve tür bazlı maksimum hız filtreleri.
- Arka planda otomatik duraklatma, devam ederken yeni rota segmenti ve abonelik temizliği.
- Accelerometer/Gyroscope X/Y/Z değerleri, toplam ivme ve son 50 örneğin SVG çizgileri.
- Günlük/7 günlük/30 günlük istatistik, adım çubukları, hedef ve dağılım halkaları.
- Yerel günlük hatırlatıcı, test bildirimi, hedef/rozet bildirimi ve haptik geri bildirim.
- Manuel kayıt doğrulama, açık veri kaynağı etiketleri ve hata sonrası aynı kayıt kimliğiyle tekrar deneme.
- Marck Script/Andika tipografisi, pastel yüzeyler, erişilebilir etiketler ve büyük butonlar.

## Teknik kısıtlar ve çözümler

| Kısıt | Çözüm |
| --- | --- |
| Android Expo Go Pedometer desteği | Manuel adım girişi; sensör doğrulaması için Development Build |
| GPS gürültüsü ve sıçramalar | Doğruluk, minimum hareket, zaman ve maksimum hız filtreleri |
| Mola sırasında yer değiştirme | Ayrı Polyline segmentleri; mola mesafesi biriktirilmez |
| İzin/abonelik yanıtlarının geç gelmesi | Nesil kimliğiyle iptal; geç aboneliği hemen kaldırma |
| Aynı rozetin eşzamanlı hesaplanması | Firestore transaction ve rozet ID'sine göre tek belge |
| Yeniden kayıt denemesinde çoğalma | Form boyunca sabit belge ID'si |
| Uzun rota boyutu | Segment uçlarını koruyan seyreltme, 3.000 nokta üst sınırı |
| Bildirim zamanlaması | Yerel işletim sistemi planlayıcısı; kesin saniye garantisi yok |
| Bağımsız Android haritası | Kısıtlanmış Google Maps API anahtarı ve native build yapılandırması |
| npm ağ erişimi | Kaynak kodu hazırlandı; güncel blank şablonuyla kurulum betiği sağlandı |

## Doğrulama durumu

17 otomatik mantık/yaşam döngüsü testi başarılıdır. JavaScript sözdizimi ve göreli importlar denetlenmiştir. npm erişimi `ENOTFOUND registry.npmjs.org` ile engellendiğinden bağımlılık kurulumu ve Expo Doctor tamamlanamamıştır. Firebase ve fiziksel cihaz testleri kullanıcı yapılandırması sonrasında yapılmalıdır. Bu durumlar tamamlanmadan raporda “tüm sistem testleri başarılı” yazılmamalıdır.

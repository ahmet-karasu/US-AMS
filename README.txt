US-AMS v0.4 — Kullanıma hazırlık sürümü / Release candidate
Proje: cnogcifbimqdeargfagg

Bu statik web uygulaması mevcut Supabase projesine bağlıdır. Paket gerçek okul envanter verilerini, kullanıcı parolalarını veya ayrıcalıklı API anahtarlarını içermez. Kullanıcı adı arayüzde kullanılır; girişte username@us-ams.invalid biçiminde Auth hesabına dönüştürülür.

İLK YÖNETİCİ (henüz oluşturulmadı)
1. Proje sahibi Supabase Auth > Users sayfasında admin@us-ams.invalid hesabını kendi güçlü parolasıyla oluşturup e-posta doğrulamasını onaylamalıdır. Bu iç e-posta adresi yalnızca kullanıcı adı eşleştirmesi içindir; e-posta alma veya parola sıfırlama için kullanılamaz.
2. Güvenilir proje yöneticisi Auth hesabının kimliğini public.profiles tablosunda super_admin rolüyle eşleştirmelidir. Bu işlem yalnızca doğrulanmış Auth hesabı oluşturulduktan sonra yapılır. Kendi rolünü yükseltebilen herkese açık kayıt akışı yoktur. Herkese açık Auth kayıtlarını kapatın.
3. Uygulamada admin kullanıcı adı ve kendi parolanızla giriş yapın. Parolanızı sohbet veya kaynak dosyasında paylaşmayın.

YAYINLAMA
HTTPS destekleyen statik web sunucusuna index.html ve app.js yüklenir. Ücretsiz GitHub Pages için örnek GitHub Actions iş akışı dahildir. İş akışı henüz çalıştırılmadı. GitHub Pages ayarlarında GitHub Actions kaynak olarak seçilmelidir. Uygulamanın canlı adresi henüz yoktur. Yerel test: bu dizinde python -m http.server 8080 komutunu çalıştırıp tarayıcıda http://localhost:8080 adresini açın. Supabase ve model/CDN erişimi için internet gerekir.

v0.4 EKLERİ
- Yöneticiye özel kurum, şehir, okul ekleme; oda ve okul düzenleme; mevcut Auth hesaplarına profil/yetki bağlama.
- Demirbaş transferi: bütün kayıt adedinin hedef odaya taşınması; okul arası transfer yalnızca üst yönetici; geçmişi ve nedeni sunucuda saklanır. Kısmi adet transferi henüz yok.
- Katalog bilgi kartı fotoğrafları: yönetici kaynak/lisans bilgisi ile fotoğraf yükleyebilir; 50 KB sınırı; özel depolama. Örnek görsellerin tamamı henüz eklenmedi.
- 356 katalog kaleminin Türkçe açıklamaları ve İngilizce adları sunucuda mevcut; Arapça ve Sorani çevirilerin tamamlanması gerekiyor.
- Kontrol havuzu: belirsiz 12 orijinal Excel kaydı; yönetici eşleşmeyi kendisi seçmelidir.
- JSON dışa aktarma: okul, odalar, demirbaşlar, katalog, bakım/zimmet/sayım, transfer ve oda fotoğrafı meta verileri. Bu dosya ikili fotoğrafları, Auth kullanıcılarını veya tüm DB tablolarını içermez; tam felaket kurtarma yedeği değildir.
- Görsel arama: CLIP modeli tarayıcıda çalışacak biçimde kodlanmıştır. Kullanıcının arama fotoğrafı Supabase'e yüklenmez. Gerçek cihaz ve fotoğraf doğruluk testleri henüz yapılmadı.

TESTLER
JavaScript sözdizimi kontrolü geçti. Chromium üzerinde sahte Supabase verisi ile giriş ekranı, giriş akışı, RTL yönü, katalog numarası ve alternatif ad araması, bilgi kartı, transfer akışı ve yönetim menüsü testleri geçti. Bu testler gerçek hesapla giriş, canlı veri yazma veya görüntü tanıma doğruluk testlerinin yerine geçmez. Supabase üzerinde veri sayıları ve RLS kuralları kontrol edildi; güvenlik danışmanı uyarı bildirmedi.

Bu paket nihai üretim sürümü olarak kabul edilmemelidir. İlk yönetici hesabı, gerçek kullanıcı testleri, dört dilde eksiksiz katalog açıklamaları ve fotoğrafları, kısmi transfer, tam yedekleme ve canlı yayınlama eksiktir. Ücretli API yapılandırılmamıştır.

US-AMS v1.2 — Pilot kullanım / Pilot release
United Science Asset Management System
Canlı uygulama: https://ahmet-karasu.github.io/US-AMS/

KULLANIM
Mevcut yetkili hesabınızla giriş yapın. Kullanıcı adı veya e-posta ile giriş desteklenir. Parolayı kimseyle paylaşmayın.
Ana panelden oda seçin; demirbaşları katalog kodu veya dört dilde isim ile arayın. Katalog kartı açıklamaları ve mevcut örnek fotoğrafları gösterir. A4 oda listesi tarayıcıdan yazdırılabilir veya PDF olarak kaydedilebilir.
Fotoğraftan arama cihaz üzerinde çalışır. Sonuçlar öneridir; doğru eşleşmeyi kullanıcı seçer. Modelin ilk kullanımı internet bağlantısı gerektirir.
Katalog fotoğrafı filtresi ile eksik örnekleri görün. Yönetici lisanslı aday görselleri inceleyip onaylayabilir; 50 KB altında saklanır. Oda fotoğrafları seçilen oda ekranının üstünden yüklenir ve 200 KB altında saklanır. Ana panelde oda kartının üzerine gelince oda içerikleri görünür.
Her envanter satırındaki QR düğmesi, adet kadar numaralı etiketi gösterir ve yazdırır. QR cihazda üretilir; bağlantı yetkili giriş sonrası mevcut kayıt bilgilerini açar. Toplu kayıtlardaki numaralı etiketler ayrı demirbaş kayıtları değildir; aynı envanter satırını gösterir.
İhtiyaçlar menüsünden okul ve oda için katalog kalemi, adet ve not girin. İhtiyaç temin edilmeden stok toplamına katılmaz. Aktifleştirildiğinde tam miktar tek işlemde yeni aktif envanter kaydı olarak ilgili odaya eklenir. Bekleyen kayıt düzenlenebilir veya iptal edilebilir; tamamlanan kayıtlar geçmişte kalır. İhtiyaç kayıtları JSON ve şifreli yedeklere dahil edilir.

OKUL LOGOLARI
Okul yönetiminde yeni okul oluştururken veya mevcut okulun Logo ekle / değiştir düğmesiyle PDF, PNG, JPG veya WEBP yükleyin (en fazla 8 MB). PDF ilk sayfası tarayıcıda raster logoya dönüştürülür; kenar boşluğu kırpılır. Logo ilgili okulun tüm A4 oda raporlarında kullanılır, boşsa US işareti kalır. Logo verisi okul kaydıyla birlikte veritabanı/JSON yedeklerine dahil edilir. PDF dönüşümü ilk kullanımda internet bağlantısı ve PDF.js kütüphanesi gerektirir.

YÖNETİCİ VE YEDEKLEME
Yeni kullanıcılar için önce Supabase Auth hesabı oluşturulur, ardından üst yönetici uygulamadaki kullanıcı yetkileri bölümünden uygun okul ve rolü atar. Her kullanıcıya ayrı Auth hesabı bağlanabilir; aynı okula birden çok okul yöneticisi atanabilir. Yalnızca gerekli kişilere genel yönetici yetkisi verin. Üst yönetici hesabını ve yetki sınırlarını koruyun.
Haftalık mantıksal veritabanı yedeklemesi son dört yedeği saklar. Bu yedek aynı projededir ve tek başına bağımsız felaket kurtarma değildir.
Üst yönetici, dışa aktarma bölümünden şifreli taşınabilir .usams yedeğini indirebilir. En az 12 karakterli bağımsız şifreyi güvenle saklayın; şifre kaybolursa dosya açılamaz. Dosyayı başka güvenli bir konumda saklayın.
Geri yükleme mevcut temel kayıtların ve fotoğrafların üzerine yazmaz. Auth hesapları, parolalar, tüm geçmiş/denetim kayıtlarının tam otomatik geri yüklenmesi ve yeni bir projeye eksiksiz kurulum bu işlevin kapsamında değildir. Fotoğraf kurtarması kontrollü test ortamında sınanmıştır; gerçek depolama ile uçtan uca test gerekir.
Özel okul verileri ve gizli anahtarlar açık GitHub deposuna konulmamalıdır.

DOĞRULAMA VE SINIRLAR
Otomatik sözdizimi ve yedekleme testleri; SQL yetki, okul izolasyonu ve temel kayıt kurtarma testleri yapılmıştır. Gerçek görsel tanıma değerlendirmesi ayrı GitHub Actions iş akışındadır. Model doğruluğu garanti edilmez.
Örnek fotoğraflar kısmen doğrulanmıştır; eksik olanlar uygulamada işaretlenir. İnsan onayı gerektiren fiziksel sayım verileri kontrol havuzunda kalır.
Ücretli API veya barındırma hizmeti etkinleştirilmedi. Ücretsiz hizmetlerin kota ve erişim koşullarına tabidir.
Bu pilot sürüm günlük envanter kullanımına sunulur; eksiksiz fotoğraf koleksiyonu, geniş saha kabul testi ve tam bağımsız otomatik kurtarma tamamlanmış değildir.

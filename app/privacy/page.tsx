
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni | Cappadocia Tour Booking",
  description:
    "Cappadocia Tour Booking kişisel verilerin işlenmesine ilişkin aydınlatma metni.",
};

const sectionStyle = {
  padding: "30px 0",
  borderBottom: "1px solid #e5e2d9",
};

const headingStyle = {
  fontFamily: "Georgia, serif",
  fontSize: "1.65rem",
  fontWeight: 400,
  color: "#123c34",
  marginBottom: "16px",
};

const paragraphStyle = {
  fontSize: "15px",
  lineHeight: 1.9,
  color: "#526760",
  marginBottom: "14px",
};

export default function PrivacyPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#faf9f6",
        padding: "60px 20px 100px",
      }}
    >
      <article
        style={{
          maxWidth: "940px",
          margin: "0 auto",
        }}
      >
        <a
          href="/"
          style={{
            color: "#a47a46",
            fontSize: "13px",
            textDecoration: "none",
          }}
        >
          ← Ana sayfaya dön
        </a>

        <header style={{ marginTop: "45px", marginBottom: "45px" }}>
          <p
            style={{
              color: "#a47a46",
              letterSpacing: "3px",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            CAPPADOCIA TOUR BOOKING
          </p>

          <h1
            style={{
              fontFamily: "Georgia, serif",
              fontSize: "clamp(2.4rem, 5vw, 4.3rem)",
              fontWeight: 400,
              color: "#123c34",
              lineHeight: 1.15,
              margin: "24px 0",
            }}
          >
            Kişisel Verilerin
            <br />
            İşlenmesine İlişkin
            <br />
            Aydınlatma Metni
          </h1>

          <p style={paragraphStyle}>
            6698 sayılı Kişisel Verilerin Korunması Kanunu
            kapsamında bilgilendirme.
          </p>
        </header>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>01 — Veri Sorumlusu</h2>

          <p style={paragraphStyle}>
            Kişisel verilerinizin işlenmesine ilişkin
            veri sorumlusu:
          </p>

          <p style={paragraphStyle}>
            <strong>
              Cappadocia Deluxe Turizm Ticaret Limited Şirketi
            </strong>
            <br />
            Seyahat Acentası: Hidden Gems Travel Agency
            <br />
            A Grubu Seyahat Acentası Belge No: 2489
            <br />
            Adres: Yukarı Mahallesi, Yunus Emre Caddesi
            No: 14/1, Nevşehir, Türkiye
            <br />
            E-posta:{" "}
            <a href="mailto:info@cappadociatourbooking.com">
              info@cappadociatourbooking.com
            </a>
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            02 — İşlenebilecek Kişisel Veriler
          </h2>

          <p style={paragraphStyle}>
            Web sitemiz üzerinden tur veya teklif talebi
            oluşturmanız durumunda aşağıdaki veri
            kategorileri işlenebilir:
          </p>

          <ul style={paragraphStyle}>
            <li>Ad ve soyad</li>
            <li>E-posta adresi ve telefon numarası</li>
            <li>Talep edilen tur ve destinasyon bilgileri</li>
            <li>Seyahat tarihi ve katılımcı sayısı</li>
            <li>Konaklama sınıfı ve oda tercihleri</li>
            <li>İletilen talep notları</li>
            <li>Tercih edilen iletişim dili</li>
            <li>
              Teklif talebinin durumu ve ilgili
              iletişim kayıtları
            </li>
            <li>
              Güvenlik amacıyla işlenebilecek IP adresi
              ve doğrulama verileri
            </li>
          </ul>

          <p style={paragraphStyle}>
            Web sitemiz üzerinden kampanya, reklam veya tanıtım amaçlı
            ticari elektronik ileti (SMS, e-posta vb.) gönderilmez;
            bu amaçla ayrıca bir izin de istenmez.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            03 — Kişisel Verilerin İşlenme Amaçları
          </h2>

          <p style={paragraphStyle}>
            Kişisel veriler, ilgili işlemin niteliğine
            göre aşağıdaki amaçlarla işlenebilir:
          </p>

          <ul style={paragraphStyle}>
            <li>
              Tur ve seyahat taleplerinin değerlendirilmesi
            </li>
            <li>
              Fiyat ve müsaitlik tekliflerinin hazırlanması
            </li>
            <li>
              Talep sahibiyle iletişim kurulması
            </li>
            <li>
              Talep edilen teklifin ve müşteri
              iletişiminin takip edilmesi
            </li>
            <li>
              İstenen seyahat hizmetlerine ilişkin
              bilgilendirme yapılması
            </li>
            <li>
              Kesinleşen rezervasyonların ve seyahat
              organizasyonlarının yürütülmesi
            </li>
            <li>
              Rezervasyonunuz kesinleştiğinde rezervasyon
              onayı ve seyahatinize ilişkin bilgilendirme
              e-postası gönderilmesi
            </li>
            <li>
              Web sitesi güvenliğinin sağlanması ve
              otomatik başvuruların önlenmesi
            </li>
            <li>
              Uygulanabilir hukuki yükümlülüklerin
              yerine getirilmesi
            </li>
          </ul>

          <p style={paragraphStyle}>
            Bir teklif talebinin iletilmesi, tek başına
            kesin rezervasyon veya ödeme işlemi
            anlamına gelmez.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            04 — Veri Toplama Yöntemi ve Hukuki Sebep
          </h2>

          <p style={paragraphStyle}>
            Kişisel veriler; web sitesindeki teklif
            formları, doğrudan gönderilen e-postalar
            ve tercih ettiğiniz iletişim kanalları
            aracılığıyla elektronik ortamda
            elde edilebilir.
          </p>

          <p style={paragraphStyle}>
            Teklif talebinin değerlendirilmesi ve
            talep edilen hizmete yönelik iletişim
            kurulması bakımından, şartları oluştuğunda
            6698 sayılı Kanun'un 5/2-c maddesinde
            düzenlenen sözleşmenin kurulması veya
            ifasıyla doğrudan ilgili olma hukuki
            sebebine dayanılabilir.
          </p>

          <p style={paragraphStyle}>
            Web sitesi ve bilgi sistemlerinin
            güvenliğinin sağlanması bakımından,
            ilgili kişilerin temel hak ve
            özgürlüklerine zarar vermemek ve
            gerekli dengeleme değerlendirmesini
            yapmak kaydıyla Kanun'un 5/2-f
            maddesindeki meşru menfaat şartı
            gündeme gelebilir.
          </p>

          <p style={paragraphStyle}>
            Kanuni yükümlülüklerin yerine getirilmesi
            için gerekli veri işleme faaliyetlerinde
            Kanun'un 5/2-ç maddesi uygulanabilir.
          </p>

          <p style={paragraphStyle}>
            Aydınlatma metninin sunulması,
            kişisel verilerin işlenmesine yönelik
            genel bir açık rıza alınması
            anlamına gelmez.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            05 — Kişisel Verilerin Aktarılması
          </h2>

          <p style={paragraphStyle}>
            Kişisel veriler, tur ve seyahat
            taleplerinin değerlendirilmesi
            amacıyla şirketin yetkili personeli
            tarafından işlenebilir.
          </p>

          <p style={paragraphStyle}>
            <strong>Teklif aşamasında:</strong>{" "}
            Henüz kesinleşmemiş rezervasyonlara
            ilişkin ad, soyad ve iletişim bilgileri,
            fiyat veya müsaitlik araştırması
            amacıyla otellere ya da iş ortağı
            seyahat acentalarına aktarılmaz.
            Bu araştırmalarda mümkün olduğu
            ölçüde kişiyi tanımlamayan seyahat
            bilgileri kullanılır.
          </p>

          <p style={paragraphStyle}>
            <strong>
              Rezervasyon kesinleştikten sonra:
            </strong>{" "}
            Talep edilen seyahat hizmetinin
            gerçekleştirilmesi için gerekli
            kişisel veriler, yalnızca ilgili
            hizmetin sunulmasında görev alan
            otellere, tur operatörlerine,
            seyahat acentalarına, ulaşım
            işletmelerine ve diğer hizmet
            sağlayıcılarına aktarılabilir.
          </p>

          <p style={paragraphStyle}>
            İlgili hizmetin gerektirmesi halinde
            bu alıcılar Türkiye, Rusya,
            Amerika Birleşik Devletleri,
            İspanya veya diğer ülkelerde
            bulunabilir.
          </p>

          <p style={paragraphStyle}>
            Kişisel veriler, bütün iş ortaklarına
            toplu olarak aktarılmaz.
            Her aktarım, ilgili rezervasyonun
            yürütülmesi için gerekli veri
            kategorileri ve ilgili alıcılarla
            sınırlandırılır.
          </p>

          <p style={paragraphStyle}>
            Web sitesi altyapısı, güvenlik,
            talep yönetimi ve rezervasyon onayı
            e-postalarının gönderilmesi kapsamında
            Cloudflare gibi teknoloji ve e-posta
            gönderim hizmet sağlayıcılarından
            yararlanılabilir.
          </p>

          <p style={paragraphStyle}>
            WhatsApp üzerinden iletişim kurulması
            halinde, ilgili mesajlaşma hizmetinin
            veri işleme faaliyetleri de söz
            konusu olabilir.
          </p>

          <p style={paragraphStyle}>
            Bu teknoloji ve iletişim
            hizmetlerinin kullanılması nedeniyle,
            henüz rezervasyon kesinleşmeden
            de teknik verilerin veya iletişim
            içeriklerinin yurt dışında işlenmesi
            ya da aktarılması söz konusu olabilir.
            Bu faaliyetler, rezervasyon sonrasında
            iş ortaklarına yapılan aktarımlardan
            ayrı olarak değerlendirilir.
          </p>

          <p style={paragraphStyle}>
            Yurt dışına kişisel veri aktarımı,
            ancak 6698 sayılı Kanun'un
            9. maddesinde öngörülen uygulanabilir
            şartlar ve hukuki güvenceler
            sağlandığında gerçekleştirilebilir.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            06 — Kişisel Verilerin Saklanması ve İmhası
          </h2>

          <p style={paragraphStyle}>
            Kişisel veriler, işlenme amaçlarının
            gerektirdiği süre boyunca ve
            uygulanabilir hukuki saklama
            yükümlülükleri dikkate alınarak
            muhafaza edilir.
          </p>

          <p style={paragraphStyle}>
            <strong>
              Rezervasyona dönüşmeyen teklif talepleri:
            </strong>{" "}
            Bu kayıtlar, teklif tarihinden
            itibaren en fazla 12 ay saklanır.
          </p>

          <p style={paragraphStyle}>
            Teklifin geçerliliğinin sona ermesi,
            ilgili işleme amacının ortadan kalkması
            veya saklama süresinin dolması
            halinde; devam eden bir hukuki
            saklama gerekliliği bulunmuyorsa
            kişisel veriler uygun yöntemlerle
            silinir, yok edilir veya anonim
            hale getirilir.
          </p>

          <p style={paragraphStyle}>
            <strong>
              Kesinleşen rezervasyonlar:
            </strong>{" "}
            Rezervasyon, sözleşme, ödeme ve
            mali belgelere ilişkin kayıtlar,
            ilgili mevzuattaki yükümlülüklere
            göre farklı saklama sürelerine
            tabi olabilir.
          </p>

          <p style={paragraphStyle}>
            Veri işleme sebepleri ve uygulanabilir
            saklama yükümlülükleri ortadan
            kalktığında kişisel veriler
            mevzuata uygun olarak silinir,
            yok edilir veya anonimleştirilir.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            07 — İlgili Kişi Hakları
          </h2>

          <p style={paragraphStyle}>
            6698 sayılı Kanun'un 11. maddesi
            kapsamında, koşulları oluştuğunda
            aşağıdaki haklara sahipsiniz:
          </p>

          <ul style={paragraphStyle}>
            <li>
              Kişisel verilerinizin işlenip
              işlenmediğini öğrenme ve işlenmişse
              bilgi talep etme
            </li>
            <li>
              İşlenme amacını ve amacına uygun
              kullanılıp kullanılmadığını öğrenme
            </li>
            <li>
              Yurt içinde veya yurt dışında
              kişisel verilerinizin aktarıldığı
              üçüncü kişileri öğrenme
            </li>
            <li>
              Eksik veya yanlış işlenen
              kişisel verilerin düzeltilmesini
              isteme
            </li>
            <li>
              Kanuni koşulları oluştuğunda
              kişisel verilerin silinmesini
              veya yok edilmesini isteme
            </li>
            <li>
              Düzeltme, silme veya yok etme
              işlemlerinin kişisel verilerin
              aktarıldığı üçüncü kişilere
              bildirilmesini isteme
            </li>
            <li>
              İşlenen verilerin münhasıran
              otomatik sistemler aracılığıyla
              analiz edilmesi sonucu kişinin
              kendisi aleyhine bir sonucun
              ortaya çıkmasına itiraz etme
            </li>
            <li>
              Kişisel verilerin kanuna aykırı
              işlenmesi sebebiyle zarara
              uğranması halinde zararın
              giderilmesini talep etme
            </li>
          </ul>

          <p style={paragraphStyle}>
            Kişisel verilerinizle ilgili
            taleplerinizi, ilgili mevzuatta
            öngörülen başvuru yöntemlerini
            kullanarak veri sorumlusuna
            iletebilirsiniz.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            08 — Başvuru ve İletişim
          </h2>

          <p style={paragraphStyle}>
            Kişisel verileriniz hakkındaki
            soru ve talepleriniz için
            aşağıdaki kurumsal iletişim
            bilgilerini kullanabilirsiniz:
          </p>

          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e3e6e0",
              padding: "26px",
            }}
          >
            <p
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "22px",
                color: "#123c34",
                margin: "0 0 12px",
              }}
            >
              Cappadocia Tour Booking
            </p>

            <p style={{ ...paragraphStyle, marginBottom: "10px" }}>
              Cappadocia Deluxe Turizm Ticaret
              Limited Şirketi
            </p>

            <p style={{ ...paragraphStyle, marginBottom: "12px" }}>
              Yukarı Mahallesi, Yunus Emre Caddesi
              No: 14/1, Nevşehir, Türkiye
            </p>

            <a
              href="mailto:info@cappadociatourbooking.com"
              style={{
                color: "#a47a46",
                overflowWrap: "anywhere",
              }}
            >
              info@cappadociatourbooking.com
            </a>

            <p style={{ ...paragraphStyle, marginTop: "18px" }}>
              6698 sayılı Kanun kapsamında yapılan
              usulüne uygun başvurular, talebin
              niteliğine göre en kısa sürede ve
              en geç 30 gün içinde sonuçlandırılır.
            </p>

            <p style={paragraphStyle}>
              Başvuruların kimlik doğrulaması
              ve ilgili mevzuatta öngörülen
              başvuru yöntemleri çerçevesinde
              yapılması gerekmektedir.
            </p>

            <p style={paragraphStyle}>
              E-posta adresi genel iletişim
              amacıyla kullanılabilir.
              KVKK kapsamındaki resmi başvurular
              için ilgili mevzuatın öngördüğü
              yazılı veya elektronik başvuru
              yöntemlerine uyulmalıdır.
            </p>
          </div>
        </section>

        <footer
          style={{
            paddingTop: "35px",
            fontSize: "13px",
            lineHeight: 1.8,
            color: "#82918b",
          }}
        >
          © Cappadocia Tour Booking
          <br />
          Cappadocia Deluxe Turizm Ticaret Limited Şirketi
          <br />
          Son güncelleme: Aralık 2026
        </footer>
      </article>
    </main>
  );
}


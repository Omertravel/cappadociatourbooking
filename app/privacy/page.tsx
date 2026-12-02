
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

        <div
          role="note"
          style={{
            background: "#fff3df",
            border: "1px solid #e7c995",
            padding: "22px",
            marginBottom: "25px",
            lineHeight: 1.8,
            color: "#6e5127",
            fontSize: "14px",
          }}
        >
          <strong>Yayın öncesi taslak</strong>
          <p style={{ margin: "8px 0 0" }}>
            Bu metin henüz nihai olarak onaylanmamıştır.
            Veri saklama süreleri, üçüncü taraf hizmet
            sağlayıcıları, yurt dışına veri aktarımı ve
            hukuki dayanaklar doğrulanmadan resmi
            aydınlatma metni olarak kullanılmamalıdır.
          </p>
        </div>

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
              Güvenlik amacıyla işlenebilecek IP adresi
              ve doğrulama verileri
            </li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            03 — Kişisel Verilerin İşlenme Amaçları
          </h2>
          <p style={paragraphStyle}>
            Kişisel veriler, ilgili işlemin niteliğine göre
            aşağıdaki amaçlarla işlenebilir:
          </p>
          <ul style={paragraphStyle}>
            <li>Tur ve seyahat taleplerinin değerlendirilmesi</li>
            <li>Fiyat ve müsaitlik tekliflerinin hazırlanması</li>
            <li>Talep sahibiyle iletişim kurulması</li>
            <li>
              İstenen seyahat hizmetlerine ilişkin
              bilgilendirme yapılması
            </li>
            <li>
              Web sitesi güvenliğinin sağlanması ve
              otomatik başvuruların önlenmesi
            </li>
            <li>
              Uygulanabilir hukuki yükümlülüklerin yerine
              getirilmesi
            </li>
          </ul>
          <p style={paragraphStyle}>
            Bir teklif talebinin iletilmesi, tek başına
            kesin rezervasyon veya ödeme işlemi anlamına
            gelmez.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            04 — Veri Toplama Yöntemi ve Hukuki Sebep
          </h2>
          <p style={paragraphStyle}>
            Veriler, web sitesindeki teklif formları,
            doğrudan gönderilen e-postalar ve tercih
            ettiğiniz iletişim kanalları aracılığıyla
            elektronik ortamda elde edilebilir.
          </p>
          <p style={paragraphStyle}>
            Talebin değerlendirilmesiyle doğrudan ilgili
            işlemler bakımından 6698 sayılı Kanun'un
            5/2-c maddesindeki sözleşmenin kurulması veya
            ifasıyla doğrudan ilgili olma şartı;
            sistem güvenliği bakımından ise gerekli
            dengeleme değerlendirmesi yapılmak kaydıyla
            5/2-f maddesindeki meşru menfaat şartı
            gündeme gelebilir.
          </p>
          <p style={paragraphStyle}>
            Nihai hukuki sebepler, fiili veri işleme
            faaliyetlerine göre veri sorumlusu tarafından
            doğrulanacaktır.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            05 — Kişisel Verilerin Aktarılması
          </h2>
          <p style={paragraphStyle}>
            Kişisel veriler, talebin değerlendirilmesi
            amacıyla şirketin yetkili personeli tarafından
            işlenebilir.
          </p>
          <p style={paragraphStyle}>
            Teknik altyapı ve güvenlik hizmetleri için
            Cloudflare gibi hizmet sağlayıcılardan
            yararlanılmaktadır. WhatsApp üzerinden
            iletişim kurulması halinde ilgili mesajlaşma
            hizmetinin veri işleme süreçleri de
            söz konusu olabilir.
          </p>
          <p style={paragraphStyle}>
            Seyahat hizmetinin hazırlanması için gerekli
            olması halinde otel, ulaşım ve tur hizmeti
            sunan iş ortaklarına veri aktarımı ayrıca
            değerlendirilecektir.
          </p>
          <p style={paragraphStyle}>
            Yurt dışına aktarımın kapsamı ve uygulanacak
            hukuki güvenceler, hizmet sağlayıcılarıyla
            ilgili inceleme tamamlandıktan sonra bu
            metinde açıklığa kavuşturulacaktır.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            06 — Saklama ve İmha
          </h2>
          <p style={paragraphStyle}>
            Kişisel verilerin saklama süreleri,
            işleme amaçları ve uygulanabilir mevzuat
            çerçevesinde belirlenecektir.
          </p>
          <p style={paragraphStyle}>
            İşleme faaliyetleri için somut saklama ve
            imha süreleri doğrulanarak nihai metne
            eklenecektir.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            07 — İlgili Kişi Hakları
          </h2>
          <p style={paragraphStyle}>
            6698 sayılı Kanun'un 11. maddesi kapsamında,
            koşulları oluştuğunda aşağıdaki haklara
            sahipsiniz:
          </p>
          <ul style={paragraphStyle}>
            <li>
              Kişisel verilerinizin işlenip işlenmediğini
              öğrenme ve işlenmişse bilgi talep etme
            </li>
            <li>
              İşlenme amacını ve amacına uygun kullanılıp
              kullanılmadığını öğrenme
            </li>
            <li>
              Verilerinizin aktarıldığı üçüncü kişileri
              öğrenme
            </li>
            <li>
              Eksik veya yanlış verilerin düzeltilmesini
              isteme
            </li>
            <li>
              Kanuni koşulları oluştuğunda silme veya
              yok etme talebinde bulunma
            </li>
            <li>
              Düzeltme ve silme işlemlerinin veri
              aktarılan üçüncü kişilere bildirilmesini
              isteme
            </li>
            <li>
              Münhasıran otomatik sistemlerle analiz
              sonucunda aleyhinize bir sonuç çıkmasına
              itiraz etme
            </li>
            <li>
              Kanuna aykırı işleme nedeniyle zarara
              uğramanız halinde zararın giderilmesini
              talep etme
            </li>
          </ul>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>
            08 — Başvuru ve İletişim
          </h2>
          <p style={paragraphStyle}>
            Kişisel verileriniz hakkındaki soru ve
            talepleriniz için aşağıdaki kurumsal
            iletişim adresini kullanabilirsiniz:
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

            <a
              href="mailto:info@cappadociatourbooking.com"
              style={{
                color: "#a47a46",
                overflowWrap: "anywhere",
              }}
            >
              info@cappadociatourbooking.com
            </a>

            <p style={{ ...paragraphStyle, marginTop: "14px" }}>
              Başvurularınız, yürürlükteki mevzuatta
              öngörülen usul ve süreler kapsamında
              değerlendirilecektir.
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
          Bu sayfa hukuki inceleme aşamasındaki taslaktır.
        </footer>
      </article>
    </main>
  );
}

# KMİ Sosyal Tesis menüsü

Canlı adres: https://sosyal-tesis-menu.netlify.app (basılı QR kod buraya gider, adresi değiştirmeyin)

Sadece bu deponun sahibi ve yetki verdiği GitHub hesapları değişiklik yapabilir. Menüye bakmak için giriş gerekmez.

## Fiyat ve ürün değiştirme

Ürünler `menu.csv`, haftalık çorbalar `corba.csv` dosyasındadır. Her satır bir üründür, sütunlar `;` ile ayrılır.

**Tarayıcıdan (tek değişiklik için):**
1. [menu.csv dosyasını düzenleme sayfasını](https://github.com/muhammedcgr/menu/edit/main/menu.csv) aç.
2. Satırı değiştir, yeşil **Commit changes** (Değişiklikleri kaydet) düğmesine bas.

**Excel ile (çok değişiklik için):**
1. [menu.csv](https://github.com/muhammedcgr/menu/blob/main/menu.csv) sayfasındaki indirme düğmesiyle dosyayı indir, Excel'de aç.
2. Değiştir, **CSV UTF-8** türünde ve `menu.csv` adıyla kaydet.
3. [Yükleme sayfasına](https://github.com/muhammedcgr/menu/upload/main) sürükle, değişiklikleri kaydet.

Değişiklik genellikle 10-15 dakika içinde menüde görünür.

| Sütun | Ne yazılır |
|---|---|
| Bölüm | Kahvaltılıklar veya Yiyecekler |
| Grup | Tostlar gibi alt başlık, boş olabilir |
| Ürün | Ürün adı |
| Açıklama | Garnitür gibi kısa bilgi, boş olabilir |
| Fiyat | `22,00` |
| Durum | `Satışta`, `Tükendi` veya `Satışa Kapalı` |
| Görsel | `gorseller` klasöründeki dosyanın adı, boş olabilir |
| Fiyat Tarihi | Fiyatın değiştiği gün, `25.12.2026`. Bilinmiyorsa boş bırakılır |

- **Yeni ürün:** Yeni satır ekle. **Ürün kaldırma:** Satırı sil.
- **Son güncelleme tarihi:** Sayfada, Fiyat Tarihi sütunundaki en yeni tarih görünür.
- **Hata olursa:** Dosya her değişiklikte denetlenir, sorun varsa GitHub e-posta gönderir. Anlaşılmayan fiyat yerine menüde "Kasaya sorun" yazar.
- **Geri alma:** Dosyanın GitHub'daki **History** (Geçmiş) bölümünde bütün eski halleri durur.

## Teknik notlar

- Sayfa veriyi `/veri/` üzerinden GitHub Pages'ten okur (`netlify.toml`). **GitHub Pages kapatılmamalı**, yoksa fiyat değişiklikleri menüye yansımaz.
- CSV ve görsel değişiklikleri Netlify'da yeni yayın başlatmaz. Kod değişikliği başlatır ve 15 kredi harcar (ücretsiz planda ayda 300).
- Denetim: `node kontrol.mjs`
- 25.12.2026 öncesi sürüm: `yedek-2026-12-25` dalı.

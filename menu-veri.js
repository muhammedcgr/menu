// CSV okuma ve denetleme. Hem sayfa (index.html) hem kontrol.mjs kullanır.
(function (kok) {
  const GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  const DURUMLAR = { "": "", "satışta": "", "tükendi": "Tükendi", "satışa kapalı": "Satışa Kapalı" };
  const kucuk = (s) => s.trim().replace(/\s+/g, " ").toLocaleLowerCase("tr");

  // Excel dosyayı UTF-8 ya da Türkçe Windows (1254) olarak kaydedebilir.
  function metneCevir(veri) {
    try { return new TextDecoder("utf-8", { fatal: true }).decode(veri); }
    catch { return new TextDecoder("windows-1254").decode(veri); }
  }

  // Satırları { satir, "Sütun adı": değer } olarak döndürür. Ayraç ; veya , olabilir.
  function csvOku(metin) {
    metin = metin.replace(/^\uFEFF/, "");
    const ilk = metin.split(/\r?\n/, 1)[0];
    const ayrac = ilk.includes(";") ? ";" : ",";
    const satirlar = [];
    let satir = [], hucre = "", tirnak = false, no = 1, bas = 1;
    const bitir = () => {
      satir.push(hucre.trim()); hucre = "";
      if (satir.some(Boolean)) satirlar.push({ no: bas, h: satir });
      satir = [];
    };
    for (let i = 0; i < metin.length; i++) {
      const c = metin[i];
      if (c === "\n") no++;
      if (tirnak) {
        if (c !== '"') hucre += c;
        else if (metin[i + 1] === '"') { hucre += '"'; i++; }
        else tirnak = false;
      } else if (c === '"' && !hucre.trim()) { tirnak = true; hucre = ""; }
      else if (c === ayrac) { satir.push(hucre.trim()); hucre = ""; }
      else if (c === "\n") { bitir(); bas = no; }
      else if (c !== "\r") hucre += c;
    }
    bitir();
    const baslik = (satirlar.shift() || { h: [] }).h;
    return {
      baslik,
      satirlar: satirlar.map(({ no, h }) => {
        const o = { satir: no };
        baslik.forEach((b, i) => { o[b] = h[i] || ""; });
        return o;
      }),
    };
  }

  // "22,00", "22", "22.50", "1.250,00 TL" -> kuruş. Anlaşılmazsa null.
  function fiyatOku(s) {
    s = s.replace(/TL|₺|\s/gi, "");
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s = s.replace(/\./g, "");
    if (!/^\d+([.,]\d{1,2})?$/.test(s)) return null;
    const kurus = Math.round(parseFloat(s.replace(",", ".")) * 100);
    return kurus > 0 ? kurus : null;
  }
  function fiyatYaz(kurus) {
    const tam = String(Math.floor(kurus / 100)).replace(/\B(?=(\d{3})+$)/g, ".");
    return tam + "," + String(kurus % 100).padStart(2, "0") + " TL";
  }

  // "25.12.2026" -> "2026-12-25". Geçersizse null.
  function tarihOku(s) {
    const m = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(s);
    if (!m) return null;
    const iso = m[3] + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0");
    const d = new Date(iso + "T00:00:00Z");
    return !isNaN(d) && d.toISOString().slice(0, 10) === iso ? iso : null;
  }

  function menuOku(metin) {
    const { baslik, satirlar } = csvOku(metin);
    const eksik = ["Bölüm", "Ürün", "Fiyat"].filter((b) => !baslik.includes(b));
    if (eksik.length) throw new Error("menu.csv içinde şu sütun başlıkları yok: " + eksik.join(", "));
    const hatalar = [], urunler = [], gorulen = new Set();
    for (const s of satirlar) {
      const hata = (m) => hatalar.push("menu.csv satır " + s.satir + (s["Ürün"] ? " (" + s["Ürün"] + ")" : "") + ": " + m);
      if (!s["Ürün"] || !s["Bölüm"]) { hata("Bölüm veya Ürün boş, satır gösterilmez."); continue; }
      const anahtar = kucuk(s["Bölüm"]) + "|" + kucuk(s["Ürün"]);
      if (gorulen.has(anahtar)) hata("aynı ürün iki kez yazılmış.");
      gorulen.add(anahtar);
      const fiyat = fiyatOku(s["Fiyat"]);
      if (fiyat === null) hata('fiyat anlaşılamadı: "' + s["Fiyat"] + '". Örnek: 22,00');
      const durum = DURUMLAR[kucuk(s["Durum"] || "")];
      if (durum === undefined) hata('durum anlaşılamadı: "' + s["Durum"] + '". Satışta, Tükendi veya Satışa Kapalı yazın.');
      const tarih = s["Fiyat Tarihi"] ? tarihOku(s["Fiyat Tarihi"]) : "";
      if (tarih === null) hata('tarih anlaşılamadı: "' + s["Fiyat Tarihi"] + '". Örnek: 25.12.2026');
      urunler.push({
        bolum: s["Bölüm"], grup: s["Grup"] || "", ad: s["Ürün"], aciklama: s["Açıklama"] || "",
        fiyat, durum: durum || "", gorsel: s["Görsel"] || "", tarih: tarih || "",
      });
    }
    if (!urunler.length) throw new Error("menu.csv içinde ürün yok.");
    return { urunler, hatalar };
  }

  // Pazartesiden pazara 7 çorba. Eksik gün "" olur.
  function corbaOku(metin) {
    const { satirlar } = csvOku(metin);
    const corbalar = GUNLER.map((g) => (satirlar.find((s) => kucuk(s["Gün"] || "") === kucuk(g)) || {})["Çorba"] || "");
    const hatalar = GUNLER.filter((g, i) => !corbalar[i]).map((g) => "corba.csv: " + g + " günü eksik.");
    return { corbalar, hatalar };
  }

  const api = { GUNLER, metneCevir, csvOku, fiyatOku, fiyatYaz, tarihOku, menuOku, corbaOku };
  if (typeof module !== "undefined") module.exports = api; else kok.MenuVeri = api;
})(this);

// Menüyü menu.csv ve corba.csv dosyalarından çizer.
(function () {
  const V = window.MenuVeri;
  // "veri/" canlı sitede GitHub'daki güncel dosyalara gider (bkz. netlify.toml).
  // Ulaşılamazsa siteyle birlikte yayınlanan kopya kullanılır.
  const KAYNAKLAR = location.hostname.endsWith(".netlify.app") ? ["veri/", ""] : [""];
  const YENILE = 5 * 60 * 1000;
  let sonYukleme = 0, corbalar = [];

  async function indir(yol) {
    const y = await fetch(yol, { cache: "no-cache", signal: AbortSignal.timeout(6000) });
    if (!y.ok) throw new Error(yol + ": " + y.status);
    return V.metneCevir(await y.arrayBuffer());
  }

  async function yukle() {
    for (const kaynak of KAYNAKLAR) {
      try {
        const [menu, corba] = await Promise.all([indir(kaynak + "menu.csv"), indir(kaynak + "corba.csv")]);
        const { urunler } = V.menuOku(menu);
        corbalar = V.corbaOku(corba).corbalar;
        ciz(urunler, kaynak);
        document.getElementById("uyari").hidden = kaynak === KAYNAKLAR[0];
        sonYukleme = Date.now();
        return;
      } catch (e) { console.warn("Menü okunamadı:", e.message); }
    }
    const bilgi = document.querySelector(".bilgi");
    if (bilgi) bilgi.textContent = "Menü şu an açılamıyor. Lütfen sayfayı yenileyin.";
  }

  function el(ad, sinif, metin) {
    const e = document.createElement(ad);
    if (sinif) e.className = sinif;
    if (metin) e.textContent = metin;
    return e;
  }

  function ciz(urunler, kaynak) {
    const ana = document.querySelector("main"), nav = document.querySelector("nav");
    const ilk = !ana.querySelector("section");
    const bolumler = [...new Set(urunler.map((u) => u.bolum))];
    nav.replaceChildren(...bolumler.map((b, i) => {
      const a = el("a", "", b);
      a.href = "#bolum-" + (i + 1);
      return a;
    }));
    ana.replaceChildren(...bolumler.map((b, i) => {
      const s = el("section");
      s.id = "bolum-" + (i + 1);
      s.append(el("h2", "", b));
      const bu = urunler.filter((u) => u.bolum === b);
      for (const g of new Set(bu.map((u) => u.grup))) {
        if (g) s.append(el("h3", "", g));
        const ul = el("ul");
        ul.append(...bu.filter((u) => u.grup === g).map((u) => urunSatiri(u, kaynak)));
        s.append(ul);
      }
      return s;
    }));
    const tarih = urunler.map((u) => u.tarih).sort().pop();
    const t = document.getElementById("tarih");
    t.hidden = !tarih;
    t.textContent = tarih ? "Fiyat listesi son güncelleme: " + tarih.split("-").reverse().join(".") : "";
    corbaGoster();
    if (ilk && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  function urunSatiri(u, kaynak) {
    const li = el("li", u.durum ? "yok" : "");
    if (u.gorsel) {
      li.classList.add("gorselli");
      const img = el("img");
      img.width = img.height = 104;
      img.alt = u.ad;
      img.loading = "lazy";
      img.onerror = () => { img.remove(); li.classList.remove("gorselli"); };
      img.src = kaynak + "gorseller/" + encodeURIComponent(u.gorsel);
      li.append(img);
    }
    const div = el("div");
    div.append(el("span", "ad", u.ad));
    if (u.aciklama) div.append(el("small", "", u.aciklama));
    if (u.ad === "Günün Çorbası") {
      const liste = el("div", "corba");
      div.append(liste);
    }
    if (u.durum) div.append(document.createElement("br"), el("span", "durum", u.durum));
    li.append(div, el("b", "", u.fiyat === null ? "Kasaya sorun" : V.fiyatYaz(u.fiyat)));
    return li;
  }

  function corbaGoster() {
    const kutu = document.querySelector(".corba");
    if (!kutu) return;
    const kisa = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Europe/Istanbul" }).format(new Date());
    const bugun = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(kisa);
    kutu.replaceChildren();
    if (corbalar[bugun]) kutu.append(el("span", "bugun", "Bugün: " + corbalar[bugun]));
    corbalar.forEach((c, i) => {
      if (c) kutu.append(el("small", i === bugun ? "gun" : "", V.GUNLER[i] + ": " + c));
    });
  }

  yukle();
  // Açık kalan sayfada çorba ve fiyatlar eskimesin.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    corbaGoster();
    if (Date.now() - sonYukleme > YENILE) yukle();
  });
})();

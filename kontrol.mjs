// menu.csv ve corba.csv dosyalarını denetler: node kontrol.mjs [önceki menu.csv]
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
const V = createRequire(import.meta.url)("./menu-veri.js");
const oku = (yol) => V.metneCevir(readFileSync(yol));
const hatalar = [];
try {
  const { urunler, hatalar: h } = V.menuOku(oku("menu.csv"));
  hatalar.push(...h);
  if (!urunler.some((u) => u.ad === "Günün Çorbası")) hatalar.push('menu.csv: "Günün Çorbası" satırı yok, haftalık çorba listesi görünmez.');
  for (const u of urunler)
    if (u.gorsel && !existsSync("gorseller/" + u.gorsel)) hatalar.push(`menu.csv (${u.ad}): gorseller klasöründe "${u.gorsel}" yok.`);
  const onceki = process.argv[2];
  if (onceki && existsSync(onceki) && readFileSync(onceki).length) {
    const eski = new Map(V.menuOku(oku(onceki)).urunler.map((u) => [u.bolum + "|" + u.ad, u]));
    for (const u of urunler) {
      const e = eski.get(u.bolum + "|" + u.ad);
      if ((!e || e.fiyat !== u.fiyat) && (!u.tarih || u.tarih === e?.tarih))
        hatalar.push(`menu.csv (${u.ad}): fiyat yeni ya da değişmiş, "Fiyat Tarihi" sütununa bugünün tarihini yazın.`);
    }
  }
  console.log(urunler.length + " ürün okundu.");
} catch (e) { hatalar.push(e.message); }
try { hatalar.push(...V.corbaOku(oku("corba.csv")).hatalar); } catch (e) { hatalar.push(e.message); }
for (const h of hatalar) console.log((process.env.GITHUB_ACTIONS ? "::error::" : "HATA: ") + h);
if (hatalar.length) process.exit(1);
console.log("Hata yok.");

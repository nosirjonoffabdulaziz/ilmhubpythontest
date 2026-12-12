# Ilmhub Python platformasi (v3)

## Nimalar bor
- **6 ta bosqich:**
  - har birida 20–24 ta savoldan iborat to'plam;
  - o'quvchiga tasodifiy **15 tasi** tushadi;
  - qulf bilan ochiladi: oldingisini tugatgan o'quvchiga keyingisi ochiladi.
- **Imtihonlar:**
  - kunlik vazifa (10 savol), haftalik (20), oylik (30);
  - har biri davr ichida **bir marta** topshiriladi;
  - savollar hamma bosqichlardan aralash tanlanadi.
- **Savollar:** jami 135 ta, hammasi Python'da tekshirilgan. Har bir o'quvchida savollar ham, variantlar ham boshqacha tartibda chiqadi.
- **Kabinet:** jami ball, kunlik seriya 🔥, haftalik reyting va natijalar tarixi.
- **3 til:** o'zbek (yangi alifbo), rus, ingliz. **Yorug' va qorong'i mavzu.**
- **Telegram:** har bir natija va ban botga keladi.
- **O'qituvchi paneli (`/teacher`):**
  - natijalar, test bo'yicha filtr, Excel;
  - o'quvchilarning bosqichlari;
  - banlar va "Ruxsat berish";
  - imtihonlarni ochish/yopish, bosqich qulfi, o'tish foizi.

## Ban tizimi
| Holat | Natija |
|---|---|
| Boshqa tab, oyna, ilova yoki AI'ga o'tish; telefonda ekranni bo'lish | darhol BAN |
| Ctrl+C / V / X, PrintScreen, F12 | darhol BAN |
| Sahifani yangilash yoki yopish, "orqaga" tugmasi | darhol BAN |
| Test tugamay internet uzilsa yoki sahifa yopilsa | qayta kirganda BAN |
| To'liq ekrandan chiqish | 10 soniyalik ogohlantirish; qaytmasa yoki 2-marta chiqsa BAN |

## 📷 Kamera nazorati (yangi)
Yoqish: panelda **Imtihonlar → Kamera nazorati**. Boshida **o'chiq** turadi, chunki sinfdagi kompyuterlarda kamera bo'lmasligi mumkin.

- Test boshlanishidan oldin o'quvchi kamerani yoqadi. Yuzi aniqlangandan keyingina testni boshlay oladi.
- Test davomida kamera burchakda doim yoqiq turadi. Quyidagi holatlarda BAN:
  - **telefon** kadrda aniq ko'rinsa, darhol; xira ko'rinsa, 2.5 soniyada 2 marta aniqlanganda (har 0.35 soniyada tekshiriladi);
  - **boshqa odam** kadrda bo'lsa (yuzi yoki gavdasi, hatto chetda turgan bo'lsa ham), 3 soniyada;
  - o'quvchi **pastga yoki yon tomonga** 6 soniyadan ko'p qarasa (telefondan javob o'qish);
  - yuz 8 soniya ko'rinmasa;
  - kamera o'chirilsa.
- Ban suratida telefon va odam ramkaga olinib, ishonch foizi bilan ko'rsatiladi.
- Sezgirlikni `index.html` dagi `CAMCFG` qatorlarida o'zgartirish mumkin.
- Ban paytida **bitta surat** olinadi. U Telegramga va panelga (📸 belgisi) keladi va 30 kundan so'ng o'chadi.
- Video yozilmaydi va hech qayerga yuborilmaydi. Aniqlash o'quvchi brauzerining o'zida ishlaydi (Google MediaPipe, EfficientDet-Lite2 modeli).
- Kamera ishlatilishi haqida ota-onalarga oldindan xabar bering.

Ban olgan o'quvchi shu testni qayta boshlay olmaydi. Panelda **Banlar → Ruxsat berish** bosilsa, qayta topshira oladi.

## GitHub'ga yuklash (yangilash)
1. Repository → **Add file → Upload files**.
2. Zip'dan chiqqan **hamma narsani** sahifaga sudrab tashlang. Bunga `api` papkasi ham kiradi; tashqarida boshqa papka bo'lmasin.
3. **Commit changes**. Bir xil nomli fayllar o'zi almashadi, Vercel esa 1 daqiqada o'zi qayta deploy qiladi.

**Environment Variables o'zgarmaydi:** `ADMIN_PASSWORD`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` va Upstash (`KV_REST_API_URL`, `KV_REST_API_TOKEN`) avvalgidek qoladi.

Eski natijalar o'chmaydi: panelda ular **📁 v1** filtrida ko'rinadi.

## Savol qo'shish
`api/_questions.js`:
```js
Q("L6", "list", 30, "out", `a = [1, 2]\nprint(a * 2)`, ["[1, 2, 1, 2]", "[2, 4]", "[1, 2]", ERR]),
```
- **Birinchi variant har doim to'g'ri.**
- `"out"` "Ekranga nima chiqadi?" degani, u 3 tilga o'zi tarjima qilinadi.
- Savol matnini o'zingiz yozmoqchi bo'lsangiz: `{ uz: "...", ru: "...", en: "..." }`.

## Kompyuterda sinash
`node dev-server.js`, keyin http://localhost:3000 ni oching (panel paroli: 1234).

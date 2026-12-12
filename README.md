# Ilmhub Python Test: o'rnatish

3 ta test × 30 savol = 90 ta savol (9–13 yosh). Natija Telegramga keladi, o'qituvchi paneli `/teacher` manzilida.

## ❗ Eng muhim qoida
GitHub'ga fayllarni **papkasiz** yuklang. Repository ochilganda darhol `api`, `index.html`, `teacher.html`, `logo.png` ko'rinishi kerak.

## 1. GitHub'ga yuklash
1. github.com → **New repository** (yangi, bo'sh) → Create.
2. **uploading an existing file** havolasini bosing.
3. Zip'dan chiqqan fayllarning **hammasini** belgilang (`api` papkasi bilan birga) va sahifaga **sudrab tashlang**.
4. **Commit changes**.

## 2. Vercel'ga ulash
vercel.com → **Add New → Project** → shu repository → **Deploy** (hech narsani o'zgartirmang).

## 3. Sozlamalar (Settings → Environment Variables)
| Nomi | Qiymati |
|---|---|
| `ADMIN_PASSWORD` | o'qituvchi paneli paroli |
| `TELEGRAM_BOT_TOKEN` | @BotFather bergan token |
| `TELEGRAM_CHAT_ID` | @userinfobot bergan Id (guruh uchun `-100...`) |

Botingizga kirib **/start** bosishni unutmang. Natijalar guruhga kelsin desangiz, botni guruhga qo'shing.

## 4. Baza (ban va panel uchun shart)
Vercel → loyiha → **Storage → Create Database → Upstash for Redis** → **Connect**.

## 5. Redeploy
**Deployments → oxirgisi → ⋯ → Redeploy**.

Tekshirish: `https://SAYTINGIZ.vercel.app/teacher` sahifasi ochilsa va parol bilan kirsa, hammasi joyida.

---

## Ban tizimi (3 holat)
1. **Boshqa oynaga o'tish:** yangi tab, AI, Google, boshqa dastur yoki ilova, brauzerdagi AI panel.
2. **Nusxa olish:** Ctrl+C / V / X, skrinshot (PrintScreen), F12, Ctrl+U/S/P.
3. **Testdan chiqish:** sahifani yangilash yoki yopish, «orqaga» tugmasi, to'liq ekrandan chiqish.

Ban olgan o'quvchi shu testni (o'sha ism-familiya bilan) qayta boshlay olmaydi. Panelda **«Ruxsat berish»** tugmasi bor.

Telefonda nusxa olish bloklanadi, boshqa ilovaga o'tilsa ban beriladi. iPhone'da to'liq ekran rejimi yo'q, lekin boshqa ilovaga o'tish baribir aniqlanadi.

## Savollarni o'zgartirish
`api/_questions.js` → `S("mavzu", soniya, "savol", "kod", ["TO'G'RI", "xato", "xato", "xato"])`.
**Birinchi variant har doim to'g'ri javob.** Saytda variantlar aralashtirib ko'rsatiladi.

## Kompyuterda sinash
`node dev-server.js` → http://localhost:3000 (panel parol: 1234)

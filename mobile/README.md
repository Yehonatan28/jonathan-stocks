# בין המספרים (אפליקציה)

Expo SDK 58, TypeScript, Expo Router. כרגע: ארבעה כפתורים ומסך "חברה" מלא ל-AAPL.

## הרצה בטלפון
צריך במחשב: Node 22.13 ומעלה, ו-Git. בטלפון: Expo Go. שניהם על אותה רשת Wi-Fi.

```bash
git clone --branch mobile-app https://github.com/Yehonatan28/jonathan-stocks.git
```
```bash
cd jonathan-stocks/mobile
```
```bash
npm install
```
```bash
npx expo start
```

אחר כך סורקים את הקוד שמופיע (באייפון עם המצלמה, באנדרואיד מתוך Expo Go).
באייפון צריך חשבון Expo, ולהתחבר גם במחשב (`npx expo login`) וגם באפליקציה.
אם המסך מוצג משמאל לימין, סוגרים את Expo Go לגמרי ופותחים שוב.

## איפה עורכים
- ההסברים: `content/concepts.he.json`
- הנתונים השמורים: `src/data/AAPL.json`, נוצר ב-`python mobile/scripts/snapshot.py AAPL` (מתיקיית המאגר הראשית)

## בדיקות
```bash
npm test
```
```bash
npm run typecheck
```

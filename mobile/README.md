# בין המספרים (אפליקציה)

Expo SDK 58, TypeScript, Expo Router.

מסכים: **היום** (שוק, נתוני דמה) · **שלי** (תיק ידני, מעקב, תיק דמה) · **AI** (הכפתור המרכזי) · **ללמוד** (נרות, ממוצע נע ו-RSI, מילון) · **כלים** (חברה, השוואה, מיון, ריבית דריבית, גודל פוזיציה).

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
אם כבר יש אצלך את התיקייה, במקום ההורדה מריצים בתוכה `git pull` ואז `npm install`.

## להדליק את ה-AI
בלי שרת, מסך ה-AI עונה מהמילון ומהדוחות בלבד, ומסומן כך. כדי לחבר את Gemini על המחשב שלך:

1. מתיקיית המאגר הראשית: `pip install -r requirements.txt`
2. מגדירים משתני סביבה `GEMINI_API_KEY` (המפתח שלך) ו-`SEC_CONTACT` (האימייל שלך, דרישה של SEC). לא כותבים אותם באף קובץ.
3. מריצים את השרת כך שהטלפון יגיע אליו: `flask --app app run --host 0.0.0.0 --port 5000`
4. בחלון שני, בתוך `mobile/`, כשבמקום הכתובת שמים את ה-IP של המחשב ברשת:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.20:5000 npx expo start
```

ב-Windows PowerShell קודם `$env:EXPO_PUBLIC_API_URL="http://192.168.1.20:5000"` ואז `npx expo start`.

## המדריך החכם (AI)
- **בתצוגה המקדימה ב-claude.ai:** שואלים את Claude מתוך הדף, על חשבון המכסה של מי שפתח אותו. אין שרת ואין מפתח.
- **באפליקציה:** שרת קטן ונפרד, `mobile_server.py`, שאין בו שום דבר מהאתר. עדיין לא פרוס.

פריסה ב-Render (רק אחרי החלטה):
1. יוצרים מפתח ב-Google AI Studio. בשכבה החינמית Google רשאית להשתמש בשאלות ובתשובות לשיפור המוצרים שלה.
2. ב-Render: New > Blueprint, בוחרים את המאגר, ענף `mobile-app`, ובשדה Blueprint path כותבים `render.mobile.yaml`.
3. ממלאים `GEMINI_API_KEY` ו-`SEC_CONTACT` (אימייל) בטופס של Render. לא בקוד.
4. בודקים ש-`https://<הכתובת>/health` מחזיר `"ai": true`.
5. בונים את האפליקציה עם `EXPO_PUBLIC_API_URL=https://<הכתובת>`.

בשכבה החינמית השרת נרדם אחרי 15 דקות בלי פניות, והשאלה הראשונה אחר כך לוקחת כדקה.
יש הגבלה של 10 שאלות בעשר דקות לכתובת, ו-200 ביום לכל השרת (`AI_DAILY_LIMIT`).

## איפה עורכים
- ההסברים והמילון: `content/concepts.he.json`
- עיצוב (צבעים ופונטים): `src/theme.ts`
- חברות: `src/data/companies/`, `src/data/saved.ts`, `src/data/directory.ts`
- נתוני מסך "היום": `src/data/market.ts`

## בדיקות
```bash
npm test
```
```bash
npm run typecheck
```

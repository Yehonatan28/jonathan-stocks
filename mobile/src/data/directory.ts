/** The companies saved into the app. */
export type Entry = { ticker: string; name: string; he: string; sector: string };

const e = (ticker: string, name: string, he: string, sector: string): Entry => ({ ticker, name, he, sector });

export const DIRECTORY: Entry[] = [
  e('AAPL', 'Apple', 'אפל', 'טכנולוגיה'), e('MSFT', 'Microsoft', 'מיקרוסופט', 'טכנולוגיה'), e('NVDA', 'NVIDIA', 'אנבידיה', 'שבבים'),
  e('GOOGL', 'Alphabet (Google)', 'גוגל', 'תקשורת'), e('AMZN', 'Amazon', 'אמזון', 'קמעונאות'), e('META', 'Meta', 'מטא', 'תקשורת'),
  e('TSLA', 'Tesla', 'טסלה', 'רכב'), e('NFLX', 'Netflix', 'נטפליקס', 'תקשורת'), e('KO', 'Coca-Cola', 'קוקה קולה', 'צריכה בסיסית'),
  e('PEP', 'PepsiCo', 'פפסיקו', 'צריכה בסיסית'), e('MCD', "McDonald's", 'מקדונלדס', 'מסעדות'), e('SBUX', 'Starbucks', 'סטארבקס', 'מסעדות'),
  e('NKE', 'Nike', 'נייקי', 'הלבשה'), e('DIS', 'Disney', 'דיסני', 'בידור'), e('WMT', 'Walmart', 'וולמארט', 'קמעונאות'),
  e('COST', 'Costco', 'קוסטקו', 'קמעונאות'), e('V', 'Visa', 'ויזה', 'תשלומים'), e('JPM', 'JPMorgan Chase', 'ג׳יי פי מורגן', 'בנקים'),
  e('INTC', 'Intel', 'אינטל', 'שבבים'), e('BA', 'Boeing', 'בואינג', 'תעופה'),
];

export const directoryEntry = (ticker: string) => DIRECTORY.find((d) => d.ticker === ticker);

export function searchDirectory(query: string): Entry[] {
  const q = query.trim().toLowerCase();
  if (!q) return DIRECTORY;
  return DIRECTORY.filter((d) => [d.ticker, d.name, d.he, d.sector].some((v) => v.toLowerCase().includes(q)));
}

/** The market screen's figures. INVENTED for the layout: no price feed is licensed for public display yet.
 *  A real provider replaces `marketProvider` and sets demo to false. */
export type Market = {
  demo: boolean;
  day: string;
  mood: number;
  sectors: { he: string; en: string; change: number }[];
  lines: { what: string; means: string }[];
};

const demo: Market = {
  demo: true,
  day: '2026-12-30',
  mood: 38,
  sectors: [
    { he: 'טכנולוגיה', en: 'Tech', change: -1.6 }, { he: 'תקשורת', en: 'Comm.', change: -0.9 }, { he: 'צריכה מחזורית', en: 'Discretionary', change: -1.2 },
    { he: 'פיננסים', en: 'Financials', change: -0.4 }, { he: 'בריאות', en: 'Health', change: 0.6 }, { he: 'צריכה בסיסית', en: 'Staples', change: 0.9 },
    { he: 'תעשייה', en: 'Industrials', change: -0.5 }, { he: 'אנרגיה', en: 'Energy', change: 1.3 }, { he: 'שירותים', en: 'Utilities', change: 0.7 },
    { he: 'חומרים', en: 'Materials', change: -0.1 }, { he: 'נדל"ן', en: 'Real estate', change: 0.2 },
  ],
  lines: [
    { what: 'מניות הטכנולוגיה ירדו יותר מהשאר.', means: 'משקלן במדד גדול, ולכן המדד כולו יכול לרדת גם כשחלק מהענפים עלו.' },
    { what: 'אנרגיה וצריכה בסיסית עלו.', means: 'ענפים לא זזים יחד. זה תיאור של יום אחד, לא מגמה.' },
    { what: 'מדד הפחד והחמדנות ירד לאזור "פחד".', means: 'הוא מתאר את מצב הרוח לאחרונה. הוא לא אומר מה יקרה מחר.' },
  ],
};

export const marketProvider = { async get(): Promise<Market> { return demo; } };

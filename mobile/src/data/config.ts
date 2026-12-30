/** Address of the Jonathan Stocks server, for example http://192.168.1.20:5000. Empty: the app works offline only. */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

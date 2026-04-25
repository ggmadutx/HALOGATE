export type CurrencyCode = "USD" | "EUR" | "GBP" | "SGD" | "AED" | "JPY" | "AUD";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  exchangeRate: number;
  locale: string;
  minimumFractionDigits: number;
  maximumFractionDigits: number;
}

export const currencies: Record<CurrencyCode, CurrencyConfig> = {
  USD: {
    code: "USD",
    symbol: "$",
    name: "US Dollar",
    exchangeRate: 1.0,
    locale: "en-US",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    name: "Euro",
    exchangeRate: 0.92,
    locale: "de-DE",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  },
  GBP: {
    code: "GBP",
    symbol: "£",
    name: "British Pound",
    exchangeRate: 0.79,
    locale: "en-GB",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  },
  SGD: {
    code: "SGD",
    symbol: "S$",
    name: "Singapore Dollar",
    exchangeRate: 1.34,
    locale: "en-SG",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  },
  AED: {
    code: "AED",
    symbol: "د.إ",
    name: "UAE Dirham",
    exchangeRate: 3.67,
    locale: "ar-AE",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  },
  JPY: {
    code: "JPY",
    symbol: "¥",
    name: "Japanese Yen",
    exchangeRate: 149.5,
    locale: "ja-JP",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  },
  AUD: {
    code: "AUD",
    symbol: "A$",
    name: "Australian Dollar",
    exchangeRate: 1.53,
    locale: "en-AU",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  },
};

export const currencyList = Object.values(currencies);

export const CURRENCY_STORAGE_KEY = "halogate-preferred-currency";

export function getStoredCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "USD";
  const stored = localStorage.getItem(CURRENCY_STORAGE_KEY);
  if (stored && stored in currencies) {
    return stored as CurrencyCode;
  }
  return "USD";
}

export function setStoredCurrency(code: CurrencyCode): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(CURRENCY_STORAGE_KEY, code);
  }
}

export function convertPrice(usdPrice: number, targetCurrency: CurrencyCode): number {
  const config = currencies[targetCurrency];
  return Math.round(usdPrice * config.exchangeRate);
}

export function formatPrice(price: number, currencyCode: CurrencyCode = "USD"): string {
  const config = currencies[currencyCode];
  return new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency: config.code,
    minimumFractionDigits: config.minimumFractionDigits,
    maximumFractionDigits: config.maximumFractionDigits,
  }).format(price);
}

export function formatPriceWithConversion(
  usdPrice: number,
  currencyCode: CurrencyCode = "USD",
): string {
  const convertedPrice = convertPrice(usdPrice, currencyCode);
  return formatPrice(convertedPrice, currencyCode);
}

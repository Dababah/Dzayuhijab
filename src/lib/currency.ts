import { currency, type Currency } from "./data";

// ============ Format Price ============

export const formatPrice = (
  amount: number,
  currencyCode: Currency = "IDR",
  options: { showSymbol?: boolean; showDecimal?: boolean } = {}
) => {
  const c = currency[currencyCode];
  const formatted = amount.toFixed(c.decimalDigits);
  const parts = formatted.split(".");
  const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const decimalPart = parts[1] || "";

  let result = `${c.symbol}${integerPart}${decimalPart ? "." + decimalPart : ""}`;

  if (options.showSymbol === false) {
    result = result.replace(c.symbol, "");
  }
  if (options.showDecimal === false) {
    result = result.replace(`.${decimalPart}`, "");
  }

  return result;
};

// ============ Convert Price ============

export const convertPrice = (
  amount: number,
  from: Currency,
  to: Currency = "IDR"
) => {
  const fromRate = currency[from].rateToIDR;
  const toRate = currency[to].rateToIDR;
  return (amount * fromRate) / toRate;
};

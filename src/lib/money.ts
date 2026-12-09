// Prices are stored in centavos: 250000 is ₱2,500.00
const php = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" });
const phpWhole = new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 });

// `whole` drops the centavos, for price tags ("₱2,500")
export function formatPHP(cents: number, { whole = false } = {}) {
  return (whole ? phpWhole : php).format(cents / 100);
}

const staticExchangeRates = {
  INR: 1,
  USD: 0.012,
  EUR: 0.011,
};

async function convertCurrency(amount, from = "INR", to = "INR") {
  const fromRate = staticExchangeRates[from.toUpperCase()];
  const toRate = staticExchangeRates[to.toUpperCase()];

  if (!fromRate || !toRate) {
    throw new Error(`Unsupported currency conversion: ${from} to ${to}`);
  }

  const converted = (amount / fromRate) * toRate;
  console.log("converted=", converted);
  return parseFloat(converted.toFixed(2));
}
export default convertCurrency;

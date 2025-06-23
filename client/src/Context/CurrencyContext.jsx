import React, { createContext, useState, useEffect, useCallback } from "react";


export const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState(() => localStorage.getItem('currency') || 'INR');
  const [exchangeRates, setExchangeRates] = useState({ INR: 1 });

 const countryCurrencyMap = [
    // Asia
    { code: 'INR', symbol: '₹', country: 'India', rate: 1 },
    { code: 'SGD', symbol: 'S$', country: 'Singapore', rate: 0.016 },

    // Europe
    { code: 'EUR', symbol: '€', country: 'Eurozone', rate: 0.011 },
    { code: 'GBP', symbol: '£', country: 'United Kingdom', rate: 0.009},

    // North America
    { code: 'USD', symbol: '$', country: 'United States', rate: 0.012 },
    { code: 'CAD', symbol: 'C$', country: 'Canada', rate: 0.015 },

    // Oceania
    { code: 'AUD', symbol: 'A$', country: 'Australia', rate: 0.016 },

    // Middle East
    { code: 'AED', symbol: 'د.إ', country: 'United Arab Emirates', rate: 0.044 },
  ];

  const fetchExchangeRates = useCallback(() => {
    const rates = Object.fromEntries(
      countryCurrencyMap.map(({ code, rate }) => [code, rate])
    );
    setExchangeRates(rates);
  }, []);

  const switchCurrency = useCallback((newCurrency) => {
    setCurrency(newCurrency);
    localStorage.setItem('currency', newCurrency);
  }, []);

  const convertPrice = useCallback((amountInINR) => {
    return amountInINR * (exchangeRates[currency] || 1);
  }, [currency, exchangeRates]);

  useEffect(() => {
    fetchExchangeRates();
  }, [fetchExchangeRates]);

   const getCurrencySymbol = useCallback((currCode) => {
    const currency = countryCurrencyMap.find(c => c.code === currCode);
    return currency ? currency.symbol : currCode;
  }, []);

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        switchCurrency,
        convertPrice,
        countryCurrencyMap,
        fetchExchangeRates,
        getCurrencySymbol 
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};
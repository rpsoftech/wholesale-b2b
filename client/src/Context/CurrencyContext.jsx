import React, { createContext, useState, useEffect, useCallback } from "react";
import { getAllPublicCurrencies } from "../api/Public/publicApi";

export const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState(
    () => localStorage.getItem("currency") || "INR"
  );
  const [exchangeRates, setExchangeRates] = useState({ INR: 1 });
  const [currencyList, setCurrencyList] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getAllPublicCurrencies();
      setCurrencyList(res.data.data);

      // Create exchange rates object from the API data
      const rates = {};
      res.data.data.forEach(curr => {
        rates[curr.code] = curr.exchangeRate;
      });
      setExchangeRates(rates);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const switchCurrency = useCallback((newCurrency) => {
    setCurrency(newCurrency);
    localStorage.setItem("currency", newCurrency);
  }, []);

  const convertPrice = useCallback(
    (amountInINR) => {
      return amountInINR * (exchangeRates[currency] || 1);
    },
    [currency, exchangeRates]
  );

  const convertFromTo = useCallback(
    (amount, fromCurrency, toCurrency) => {
      if (!amount) return 0;
      if (!exchangeRates[fromCurrency] || !exchangeRates[toCurrency]) {
        console.warn("Missing exchange rate for", fromCurrency, toCurrency);
        return amount;
      }
      // Pehle amount ko INR me badlo
      const amountInINR = fromCurrency === "INR"
        ? Number(amount)
        : Number(amount) * (exchangeRates["INR"] / exchangeRates[fromCurrency]);

      // Fir INR se target currency me convert karo
      return toCurrency === "INR"
        ? amountInINR
        : amountInINR * (exchangeRates[toCurrency] || 1);
    },
    [exchangeRates]
  );

  const formatPrice = useCallback(
    (amount, currCode = currency) => {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: currCode,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount);
    },
    [currency]
  );



  const getCurrencySymbol = useCallback((currCode) => {
    const currency = currencyList.find((c) => c.code === currCode);
    return currency ? currency.symbol : currCode;
  }, [currencyList]);

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        switchCurrency,
        convertPrice,
        formatPrice, 
        convertFromTo,
        countryCurrencyMap: currencyList,
        fetchExchangeRates: fetchData,
        exchangeRates,
        getCurrencySymbol,
        loading
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};
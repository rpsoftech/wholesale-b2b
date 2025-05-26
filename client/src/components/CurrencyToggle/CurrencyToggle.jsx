import React, { useState } from "react";
import { FaDollarSign, FaEuroSign } from "react-icons/fa6";
import { IoIosArrowDown } from "react-icons/io";
import { LuIndianRupee } from "react-icons/lu";
import { FaPoundSign } from "react-icons/fa";

const CurrencyToggle = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState("INR");

  const currencies = [
    { code: "INR", symbol: <LuIndianRupee />, name: "Indian Rupee" },
    { code: "USD", symbol: <FaDollarSign />, name: "US Dollar" },
    { code: "EUR", symbol: <FaEuroSign />, name: "Euro" },
    { code: "GBP", symbol: <FaPoundSign />, name: "British Pound" },
  ];

  const toggleDropdown = () => setIsOpen(!isOpen);
  const selectCurrency = (currency) => {
    setSelectedCurrency(currency.code);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        className="flex items-center gap-1 focus:outline-none hover:opacity-80 transition-opacity cursor-pointer"
      >
        <span className="hidden sm:block ">({selectedCurrency})</span>
        <span className=" -mt-0.5 text-[17px] xl:text-md">
          {currencies.find((c) => c.code === selectedCurrency)?.symbol}
        </span>
        <IoIosArrowDown
          size={14}
          className={`transition-transform hidden sm:block ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute text-xs xl:text-md -right-20 sm:right-0 mt-2 w-40 bg-white rounded-md shadow-lg z-50 cursor-pointer">
          {currencies.map((currency) => (
            <div
              key={currency.code}
              onClick={() => selectCurrency(currency)}
              className={`px-4 py-2 cursor-pointer hover:bg-gray-100 ${
                selectedCurrency === currency.code
                  ? "bg-gray-100 text-[#C68B73]"
                  : "text-gray-800"
              }`}
            >
              <div className="flex items-center gap-2">
                <span>{currency.symbol}</span>
                <span>{currency.code}</span>
                <span className="text-xs text-gray-500">{currency.name}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CurrencyToggle;

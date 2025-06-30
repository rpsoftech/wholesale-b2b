import React, { useContext, useState } from "react";
import { IoIosArrowDown } from "react-icons/io";
import { CurrencyContext } from "../../Context/CurrencyContext";
import CurrencyToggle from "../CurrencyToggle/CurrencyToggle";

const TopBar = () => {
  const { convertPrice, currency,getCurrencySymbol  } = useContext(CurrencyContext);
  const Price = 499;
  return (
    <div className="bg-[#C68B73] text-white text-[11px] xl:text-sm px-4 md:px-6 py-4 sm:py-3 flex justify-center sm:justify-between items-center">
      <span>Free shipping world wide for all orders over {getCurrencySymbol(currency)}{convertPrice(Price).toFixed(2)} </span>

      <div className="hidden md:block">
        <CurrencyToggle />
      </div>
    </div>
  );
};

export default TopBar;

import React, { useState } from "react";
import { ChevronDown, X } from "lucide-react";

const Calendar = ({ onClose }) => {
  const [selectedRange, setSelectedRange] = useState("July - December");

  const days = ["S", "M", "T", "W", "T", "F", "S"];
  const dates = Array.from({ length: 35 }, (_, i) => i + 1);

  const highlightColors = {
    green: [2, 5, 6, 8, 14, 20, 23, 24, 28],
    black: [10, 25],
    orange: [16]
  };

  const getBgColor = (date) => {
    if (highlightColors.green.includes(date)) return "bg-lime-300";
    if (highlightColors.black.includes(date)) return "bg-black text-white";
    if (highlightColors.orange.includes(date)) return "bg-orange-500 text-white";
    return "bg-gray-100";
  };

  return (
    <div className="w-full mx-auto bg-white p-6 rounded-3xl shadow-lg relative ">
     
      
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1 bg-gray-100 rounded-full">
           <svg
            fill="none"
            viewBox="0 0 24 25"
            xmlns="http://www.w3.org/2000/svg"
            className=" size-6"
          >
            <path
              d="M7 4.866v-1.5m10 1.5v-1.5"
              stroke="#000"
              strokeLinecap="round"
              strokeWidth="1.5"
            />
            <path
              d="M9 15.366l1.5-1.5v4"
              stroke="#000"
              strokeLinecap="round"
              strokeWidth="1.5"
            />
            <path
              d="M21.5 9.866H10.75m-8.75 0h3.875m7.125 7v-2a1 1 0 012 0v2a1 1 0 01-2 0z"
              stroke="#000"
              strokeLinecap="round"
              strokeWidth="1.5"
            />
            <path
              d="M14 22.866h-4c-3.771 0-5.657 0-6.828-1.172C2.001 20.522 2 18.637 2 14.866v-2c0-3.77 0-5.657 1.172-6.828C4.344 4.868 6.229 4.866 10 4.866h4c3.771 0 5.657 0 6.828 1.172C21.999 7.21 22 9.095 22 12.866v2c0 3.771 0 5.657-1.172 6.828-.653.654-1.528.943-2.828 1.07"
              stroke="#000"
              strokeLinecap="round"
              strokeWidth="1.5"
            />
          </svg>
          </div>
          <h2 className="text-lg font-semibold">Calendar</h2>
        </div>
        <div className="flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-xs cursor-pointer">
          {selectedRange} <ChevronDown className="w-4 h-4" />
        </div>
      </div>

      <div className="grid grid-cols-7 gap-3 sm:gap-0 text-center text-xs font-semibold text-gray-500 mb-2">
        {days.map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {dates.map((date) => (
          <div
            key={date}
            className={`w-7 sm:w-10 h-7 sm:h-10 flex items-center justify-center rounded-full text-[10px] sm:text-xs font-medium ${getBgColor(
              date
            )}`}
          >
            {date <= 30 ? date : ""}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Calendar;
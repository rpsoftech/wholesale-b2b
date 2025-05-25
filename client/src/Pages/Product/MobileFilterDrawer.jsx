import React, { useState } from "react";
import { FaFilter } from "react-icons/fa";
import { RxCross2 } from "react-icons/rx";

const MobileFilterDrawer = ({ filters }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState({});

  const handleOptionSelect = (tabIndex, optionIndex) => {
    setSelectedOptions((prev) => {
      const currentTabOptions = prev[tabIndex] || [];
      const newTabOptions = currentTabOptions.includes(optionIndex)
        ? currentTabOptions.filter((i) => i !== optionIndex)
        : [...currentTabOptions, optionIndex];

      return {
        ...prev,
        [tabIndex]: newTabOptions,
      };
    });
  };

  return (
    <>
      {/* Mobile Filter Footer */}
      <div className="fixed bottom-0 text-sm left-0 right-0 bg-[#C28F77] text-white text-md font-medium py-4 px-4 flex justify-between items-center md:hidden z-40">
        <div className="flex items-center space-x-1">
          <span>(16)</span>
          <span>Show</span>
        </div>
        <div className="h-8 w-[2px] bg-white opacity-50 mx-2" />
        <div className="flex items-center space-x-1">
          <span>(A-Z)</span>
          <span>Alpha..</span>
        </div>
        <div className="h-8 w-[2px] bg-white opacity-50 mx-2" />
        <button
          onClick={() => setIsDrawerOpen(true)}
          className="flex items-center space-x-2  "
        >
          <FaFilter className="h-4 w-4" />
          <span>Filter</span>
        </button>
      </div>

      {/* Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 text-xs bg-white z-50 flex flex-col h-full ">
          <div className="flex  items-center p-4 border-b gap-2">
            <button onClick={() => setIsDrawerOpen(false)} className="">
              <RxCross2 imes className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-medium">Filters</h2>
          </div>

          <div className="flex flex-1  overflow-hidden">
            <div className="w-1/3 bg-[#D49A7B] text-white font-medium text-sm">
              {filters.map((filter, idx) => (
                <div
                  key={idx}
                  className={`p-4 cursor-pointer border-b border-[#d28d6d] ${
                    selectedTab === idx ? " text-black font-semibold" : ""
                  }`}
                  onClick={() => setSelectedTab(idx)}
                >
                  {filter.title}
                </div>
              ))}
            </div>

            <div className="w-2/3 p-4 text-sm overflow-y-auto">
              {filters[selectedTab]?.options?.map((option, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-3 px-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                  onClick={() => handleOptionSelect(selectedTab, i)}
                >
                  <div className="flex items-center space-x-3">
                    {/* Custom tick box */}
                    <div
                      className={`flex items-center justify-center h-5 w-5 rounded border-2 ${
                        selectedOptions[selectedTab]?.includes(i)
                          ? "border-[#C28F77] bg-[#C28F77]"
                          : "border-gray-300"
                      }`}
                    >
                      {selectedOptions[selectedTab]?.includes(i) && (
                        <svg
                          className="h-3 w-3 text-white"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      )}
                    </div>

                    <label className="text-md font-medium text-gray-800 cursor-pointer">
                      {option.label}
                    </label>
                  </div>

                  <span className="text-md font-medium text-gray-500">
                    ({option.count})
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="py-4 px-6 text-xs sm:text-sm border-t flex justify-between items-center bg-white">
            <button className="px-6 py-3  w-full bg-white  rounded-lg  shadow-xl shadow-black/14 text-[#000] font-normal">
              Clear All
            </button>
            <div className="h-8 w-[2px] bg-black opacity-50 mx-6" />

            <button
              onClick={() => setIsDrawerOpen(false)}
              className="px-6 py-3 w-full bg-[#C28F77] text-white rounded-lg shadow-xl shadow-black/14  font-medium"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default MobileFilterDrawer;

import { useState, useEffect, useRef } from "react";
import { MdSearch, MdClose } from "react-icons/md";

const SearchBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef(null);

  // Focus input when search opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Close search when pressing Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log("Searching for:", searchQuery);
      // Add your search logic here
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="focus:outline-none"
        aria-label="Open search"
      >
        <MdSearch className="cursor-pointer size-5 sm:size-5  xl:size-6 md:mt-2" />
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 "
          onClick={() => setIsOpen(false)}
        ></div>
      )}

      <div
        className={`fixed top-0 left-0 px-6 right-0 z-50 bg-transparent shadow-md transition-all duration-300 ease-out ${
          isOpen ? "translate-y-40" : "-translate-y-full"
        }`}
      >
        <div className="max-w-xl mx-auto px-6 py-3">
          <form onSubmit={handleSubmit} className="relative">
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="w-full py-2 sm:py-2 px-2 text-sm sm:text-md  sm:px-4 pr-12 text-gray-800 border bg-white border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#ce967e] focus:border-transparent"
            />
            <button
              type="submit"
              className="absolute  right-2 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-[#ce967e]"
            >
              <MdSearch className="size-6" />
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="absolute right-10 sm:right-16 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              aria-label="Close search"
            >
              <MdClose className="size-6" />
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default SearchBar;
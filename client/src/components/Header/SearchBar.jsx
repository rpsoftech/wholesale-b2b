import { useState, useEffect, useRef } from "react";
import { MdSearch, MdClose } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { fetchProductName } from "../../api/Public/publicApi";

// Define types for our suggestions
const SuggestionType = {
  PAGE: "page",
  PRODUCT: "product",
};

const SearchBar = ({ jewelleryType }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();

  const [productData, setProductData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Debounce search query - 300ms delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch product suggestions when debounced query changes
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedQuery.trim().length < 2) {
        setProductData([]);
        return;
      }

      setLoading(true);
      try {
        const response = await fetchProductName(debouncedQuery.trim());
        setProductData(response?.data?.data?.productVariant || []);
      } catch (err) {
        console.log(err.message);
        setProductData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestions();
  }, [debouncedQuery]);

  const availableSuggestions = [
    { title: "Home", path: "/", type: SuggestionType.PAGE },
    { title: "About Us", path: "/about-us", type: SuggestionType.PAGE },
    { title: "Shop all", path: "/shop-all", type: SuggestionType.PAGE },
    { title: "Blogs", path: "/blogs", type: SuggestionType.PAGE },
    { title: "Contact Us", path: "/contact-us", type: SuggestionType.PAGE },
    {
      title: "Payment Options",
      path: "/payment-options",
      type: SuggestionType.PAGE,
    },
    {
      title: "4C's of Diamond",
      path: "/diamonds-4cs",
      type: SuggestionType.PAGE,
    },
    {
      title: "Lab Grown Diamond Vs Natural Diamond",
      path: "/lab-grown-vs-natural-diamonds",
      type: SuggestionType.PAGE,
    },
    {
      title: "Ring Size Chart",
      path: "/rings-size-chart",
      type: SuggestionType.PAGE,
    },
    { title: "FAQs", path: "/faqs", type: SuggestionType.PAGE },
    {
      title: "IGI Lab Grown Diamond Grading Report",
      path: "/lab-grown-diamond-grading-report",
      type: SuggestionType.PAGE,
    },
    {
      title: "Bracelet Size Chart",
      path: "/bracelets-size-chart",
      type: SuggestionType.PAGE,
    },
    {
      title: "Necklace Size Chart",
      path: "/necklaces-size-chart",
      type: SuggestionType.PAGE,
    },
    {
      title: "Bangles Size Chart",
      path: "/bangles-size-chart",
      type: SuggestionType.PAGE,
    },
    {
      title: "Diamond Size Guide",
      path: "/diamond-size-guide",
      type: SuggestionType.PAGE,
    },
    {
      title: "Privacy Policy",
      path: "/privacy-policy",
      type: SuggestionType.PAGE,
    },
    {
      title: "Terms And Conditions",
      path: "/terms-and-conditions",
      type: SuggestionType.PAGE,
    },
    {
      title: "Exchange Return And Refund Policy",
      path: "/exchange-return-and-refund-policy",
      type: SuggestionType.PAGE,
    },
    {
      title: "Shipping Policy",
      path: "/shipping-policy",
      type: SuggestionType.PAGE,
    },
    {
      title: "Lifetime Returns and Exchange Policy",
      path: "/lifetime-returns-and-exchange-policy",
      type: SuggestionType.PAGE,
    },
    {
      title: "Diamond Color Customization Policy",
      path: "/diamond-color-customization-policy",
      type: SuggestionType.PAGE,
    },
    { title: "Profile", path: "/user/profile", type: SuggestionType.PAGE },
    {
      title: "Address Book",
      path: "/user/address-book",
      type: SuggestionType.PAGE,
    },
    {
      title: "Order History",
      path: "/user/order-history",
      type: SuggestionType.PAGE,
    },
    { title: "My Gifts", path: "/user/my-gifts", type: SuggestionType.PAGE },
  ];

  const jewelryTypeMappings = jewelleryType.reduce((acc, type) => {
    acc[type.name.toLowerCase()] = type.jewelryTypeSlug;
    return acc;
  }, {});

  // Close handler - resets all state immediately
  const handleClose = () => {
    setIsOpen(false);
    setSearchQuery("");
    setDebouncedQuery("");
    setSuggestions([]);
    setProductData([]);
  };

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      // Filter page suggestions
      const pageSuggestions = availableSuggestions
        .filter((item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .map((item) => ({ ...item, id: item.path }));

      // Filter product suggestions
      const productSuggestions = productData
        .filter((product) =>
          product.productVariantTitle
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
        )
        .map((product) => ({
          title: product.productVariantTitle,
          id: product.id,
          type: SuggestionType.PRODUCT,
          productData: product, // Keep product data for better matching
        }));

      // Combine both with pages first, then products
      const allSuggestions = [...pageSuggestions, ...productSuggestions];
      setSuggestions(allSuggestions);
    } else {
      setSuggestions([]);
    }
  }, [searchQuery, productData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();

      // First check if it's a jewelry type
      const jewelryTypeSlug = jewelryTypeMappings[query];
      if (jewelryTypeSlug) {
        navigate(
          `/shop-all?jewelryTypeSlug=${jewelryTypeSlug}&limit=12&page=1`
        );
        setIsOpen(false);
        setSearchQuery("");
        setSuggestions([]);
        return;
      }

      // Check for exact page matches
      const exactPageMatch = availableSuggestions.find(
        (item) => item.title.toLowerCase() === query
      );
      
      if (exactPageMatch) {
        navigate(exactPageMatch.path);
        setIsOpen(false);
        setSearchQuery("");
        setSuggestions([]);
        return;
      }

      // Check for product matches in our suggestions
      const productMatch = suggestions.find(
        (suggestion) => 
          suggestion.type === SuggestionType.PRODUCT && 
          suggestion.title.toLowerCase().includes(query)
      );
      
      if (productMatch) {
        navigate(
          `/shop-all?search=${encodeURIComponent(searchQuery)}&limit=12&page=1`,
          { replace: true }
        );
      } else {
        // Default to product search
        navigate(
          `/shop-all?search=${encodeURIComponent(searchQuery)}&limit=12&page=1`,
          { replace: true }
        );
      }

      setIsOpen(false);
      setSearchQuery("");
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    if (suggestion.type === SuggestionType.PAGE) {
      navigate(suggestion.path);
    } else if (suggestion.type === SuggestionType.PRODUCT) {
      navigate(
        `/shop-all?search=${encodeURIComponent(
          suggestion.title
        )}&limit=12&page=1`,
        {
          replace: true,
        }
      );
    }

    setIsOpen(false);
    setSearchQuery("");
    setSuggestions([]);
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

      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-50 "
          onClick={handleClose}
        ></div>
      )}

      <div
        className={`fixed top-0 left-0 px-6 right-0 z-50 bg-transparent  transition-all duration-300 ease-out ${
          isOpen ? "translate-y-40" : "-translate-y-full"
        }`}
      >
        <div className="max-w-xl mx-auto px-6 py-3 ">
          <form onSubmit={handleSubmit} className="relative">
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products or pages..."
              className="w-full py-2 sm:py-2 px-2 text-[13px] sm:text-md  sm:px-4 pr-12 text-gray-800 border bg-white border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#ce967e] focus:border-transparent"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute  right-2 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-[#ce967e]"
            >
              <MdSearch className="size-6" />
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="absolute right-10 sm:right-16 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              aria-label="Close search"
            >
              <MdClose className="size-6" />
            </button>
          </form>

          <div className="relative">
            {suggestions.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-none shadow-lg max-h-60 overflow-auto">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={suggestion.id || suggestion.path}
                    className={`px-2 sm:px-4 py-2 text-xs sm:text-sm hover:bg-gray-100 cursor-pointer flex items-center ${
                      suggestion.type === SuggestionType.PRODUCT
                        ? "text-[#bf592d]"
                        : "text-gray-800"
                    }`}
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion.type === SuggestionType.PRODUCT && (
                      <MdSearch className="mr-2 size-4" />
                    )}
                    {suggestion.title}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default SearchBar;
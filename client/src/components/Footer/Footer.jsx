import React, { useState } from "react";
import { FaInstagram, FaLinkedin } from "react-icons/fa6";
import { RiYoutubeFill } from "react-icons/ri";
import { MdCopyright } from "react-icons/md";
import { BiLogoFacebook } from "react-icons/bi";
import { Link } from "react-router-dom";
import { SiWhatsapp } from "react-icons/si";

/* ---------- FooterDropdown (improved accessibility) ---------- */
const FooterDropdown = ({ title, children, idSuffix }) => {
  const [isOpen, setIsOpen] = useState(false);
  const safeId = `footer-panel-${(idSuffix || title || "panel")
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")}`;

  return (
    <div className="border-1 border-[#4e4d4d] px-4">
      <button
        aria-expanded={isOpen}
        aria-controls={safeId}
        className="w-full flex justify-between items-center py-4 text-left font-medium text-md sm:text-lg focus:outline-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        {title}
        <svg
          className={`w-5 h-5 transition-transform duration-200 ${
            isOpen ? "transform rotate-180" : ""
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      <div
        id={safeId}
        role="region"
        aria-labelledby={safeId + "-label"}
        className={`overflow-hidden transition-all ease-in-out duration-300 ${
          isOpen ? "max-h-[2000px]" : "max-h-[2px]"
        }`}
      >
        <div className="pb-4">{children}</div>
      </div>
    </div>
  );
};

/* ---------- MobileFooter (keeps generateShopAllUrl logic) ---------- */
const MobileFooter = () => {
  const generateShopAllUrl = (params) => {
    const baseUrl = "/shop-all";
    const queryParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        if (value.length > 0) queryParams.set(key, value.join(","));
      } else if (value !== undefined && value !== null && value !== "") {
        queryParams.set(key, value.toString());
      }
    });

    return queryParams.toString()
      ? `${baseUrl}?${queryParams.toString()}`
      : baseUrl;
  };

  return (
    <div
      className="block md:hidden text-black bg-white"
      aria-label="Footer navigation"
    >
      <FooterDropdown title="Support Center" idSuffix="support-center">
        <nav aria-label="Support Center Links">
          <ul className="space-y-4 text-xs" role="list">
            <li>
              <Link aria-label="About Jupi Diamonds Page" to="/about-us">
                About Jupi Diamonds
              </Link>
            </li>
            <li>
              <Link aria-label="Blogs Page" to="/blogs">
                Blogs
              </Link>
            </li>
            <li>
              <Link aria-label="Contact Us Page" to="/contact-us">
                Contact Us
              </Link>
            </li>
            <li>
              <Link aria-label="Payment Options Page" to="/payment-options">
                Payment Options
              </Link>
            </li>
            <li>
              <Link aria-label="4C's of Diamond Page" to="/diamonds-4cs">
                4C's of Diamond
              </Link>
            </li>
            <li>
              <Link
                aria-label="Lab Grown Diamond Vs Natural Diamond Page"
                to="/lab-grown-vs-natural-diamonds"
              >
                Lab Grown Diamond Vs Natural Diamond
              </Link>
            </li>
            <li>
              <Link aria-label="FAQs Page" to="/faqs">
                FAQs
              </Link>
            </li>
            <li>
              <Link
                aria-label="IGI Lab Grown Diamond Grading Report Page"
                to="/lab-grown-diamond-grading-report"
              >
                IGI Lab Grown Diamond Grading Report
              </Link>
            </li>
            <li>
              <Link aria-label="Ring Size Chart Page" to="/rings-size-chart">
                Ring Size Chart
              </Link>
            </li>
            <li>
              <Link
                aria-label="Bracelet Size Chart Page"
                to="/bracelets-size-chart"
              >
                Bracelet Size Chart
              </Link>
            </li>
            <li>
              <Link
                aria-label="Necklace Size Chart Page"
                to="/necklaces-size-chart"
              >
                Necklace Size Chart
              </Link>
            </li>
            <li>
              <Link
                aria-label="Bangles Size Chart Page"
                to="/bangles-size-chart"
              >
                Bangles Size Chart
              </Link>
            </li>
            <li>
              <Link
                aria-label="Diamond Size Guide Page"
                to="/diamond-size-guide"
              >
                Diamond Size Guide
              </Link>
            </li>
          </ul>
        </nav>
      </FooterDropdown>

      <FooterDropdown title="Important Links" idSuffix="important-links">
        <nav aria-label="Important Policy Links">
          <ul className="space-y-4 text-xs" role="list">
            <li>
              <Link aria-label="Privacy Policy Page" to="/privacy-policy">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link
                aria-label="Terms and Conditions Page"
                to="/terms-and-conditions"
              >
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link
                aria-label="Exchange, Return & Refund Policy Page"
                to="/exchange-return-and-refund-policy"
              >
                Exchange, Return &amp; Refund Policy
              </Link>
            </li>
            <li>
              <Link aria-label="Shipping Policy Page" to="/shipping-policy">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link
                aria-label="Lifetime Returns and Exchange Policy Page"
                to="/lifetime-returns-and-exchange-policy"
              >
                Lifetime Returns &amp; Exchange Policy
              </Link>
            </li>
            <li>
              <Link
                aria-label="Diamond Color Customization Policy Page"
                to="/diamond-color-customization-policy"
              >
                Diamond Color Customization Policy
              </Link>
            </li>
          </ul>
        </nav>
      </FooterDropdown>

      <FooterDropdown title="Shopping" idSuffix="shopping">
        <nav aria-label="Shopping Links">
          <ul className="space-y-4 text-xs" role="list">
            <li>
              <Link aria-label="Diamond Jewelry Page" to="/shop-all">
                Diamond Jewelry
              </Link>
            </li>
            <li>
              <Link
                aria-label="Diamond Rings Page"
                to={generateShopAllUrl({ jewelryTypeSlug: "rings" })}
              >
                Diamond Rings
              </Link>
            </li>
            <li>
              <Link
                aria-label="Diamond Earrings Page"
                to={generateShopAllUrl({ jewelryTypeSlug: "earrings" })}
              >
                Diamond Earrings
              </Link>
            </li>
            <li>
              <Link
                aria-label="Diamond Necklaces Page"
                to={generateShopAllUrl({ jewelryTypeSlug: "necklaces" })}
              >
                Diamond Necklaces
              </Link>
            </li>
            <li>
              <Link
                aria-label="Bangles and Bracelets Page"
                to={generateShopAllUrl({
                  productStyleSlug: "bracelets,bangles",
                  jewelryTypeSlug: "bracelets,bangles",
                })}
              >
                Bangles &amp; Bracelets
              </Link>
            </li>
            <li>
              <Link
                aria-label="Solitaire Page"
                to={generateShopAllUrl({ productStyleSlug: "solitaire" })}
              >
                Solitaire
              </Link>
            </li>
            <li>
              <Link
                aria-label="Men’s Collections Page"
                to={generateShopAllUrl({ jewelryTypeSlug: "mens-collection" })}
              >
                Men’s Collections
              </Link>
            </li>
            <li>
              <Link
                aria-label="Gifts Page"
                to={generateShopAllUrl({ isGift: "true" })}
              >
                Gifts
              </Link>
            </li>
          </ul>
        </nav>
      </FooterDropdown>

      <FooterDropdown title="Company Information" idSuffix="company-info">
        <div>
          <p className="font-bold text-sm mb-4">Jupi Diamonds</p>

          <address
            className="not-italic text-xs mb-4"
            aria-label="Registered Office Address"
          >
            <strong className="font-medium">Registered Office:</strong>
            <ul role="list" className="list-disc list-outside ml-4 mt-1">
              <li>
                I-87, SF, South City-2, Sector-50
                <br />
                Gurugram, Haryana - 122018, India
              </li>
            </ul>
          </address>

          <address
            className="not-italic text-xs mb-4"
            aria-label="Support Office Address"
          >
            <strong className="font-medium">Support Office:</strong>
            <ul role="list" className="list-disc list-outside ml-4 mt-1">
              <li>
                18432 7 Avenue W, Bothell WA 98012,
                <br />
                United States
              </li>
            </ul>
          </address>

          <div className="text-xs">
            <p>
              <a
                href="tel:+919560658306"
                title="Call Jupi Diamonds"
                aria-label="Call Jupi Diamonds at +91 95606 58306"
                className="font-semibold hover:underline"
              >
                (+91) 95606 58306
              </a>
            </p>
            <p className="mt-2">
              <a
                href="mailto:support@jupidiamonds.com"
                title="Email Jupi Diamonds Support"
                aria-label="Email Jupi Diamonds Support at support@jupidiamonds.com"
                className="font-semibold hover:underline"
              >
                support@jupidiamonds.com
              </a>
            </p>
          </div>
        </div>
      </FooterDropdown>
    </div>
  );
};

/* ---------- Footer (main improved) ---------- */
const Footer = () => {
  const generateShopAllUrl = (params) => {
    const baseUrl = "/shop-all";
    const queryParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        if (value.length > 0) queryParams.set(key, value.join(","));
      } else if (value !== undefined && value !== null && value !== "") {
        queryParams.set(key, value.toString());
      }
    });

    return queryParams.toString()
      ? `${baseUrl}?${queryParams.toString()}`
      : baseUrl;
  };

  /* JSON-LD structured data for Organization (SEO) */
  const orgStructuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Jupi Diamonds",
    url: "https://jupidiamonds.com",
    logo: "https://jupidiamonds.com/logo.png",
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: "+91-9560658306",
        contactType: "customer support",
        availableLanguage: ["English", "Hindi"],
      },
    ],
    sameAs: [
      "https://www.facebook.com/profile.php?id=61577839056658",
      "https://www.linkedin.com/in/jupidiamonds/",
      "https://www.youtube.com/@JupiDiamonds",
      "https://www.instagram.com/jupi_diamond/",
      "https://wa.me/9560658306",
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: "I-87, SF, South City-2, Sector-50",
      addressLocality: "Gurugram",
      addressRegion: "Haryana",
      postalCode: "122018",
      addressCountry: "IN",
    },
  };

  return (
    <footer className=" bg-white">
      <div className="max-w-6xl md:max-w-5xl lg:max-w-7xl 2xl:max-w-[1600px] mx-auto px-6 sm:px-12 pt-10 pb-5 sm:pb-10">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-7 lg:gap-8">
          {/* Support Center */}
          <div className="hidden md:block" aria-label="Support Center">
            <h3 className="font-semibold text-lg mb-4">Support Center</h3>
            <nav aria-label="Support Center Links">
              <ul className="space-y-4 text-sm" role="list">
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/about-us"
                    aria-label="About Us"
                  >
                    About Jupi Diamonds
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/blogs"
                    aria-label="Blogs Page"
                  >
                    Blogs
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/contact-us"
                    aria-label="Contact Us Page"
                  >
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/payment-options"
                    aria-label="Payment Options Page"
                  >
                    Payment Options
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/diamonds-4cs"
                    aria-label="4C's of Diamond Page"
                  >
                    4C's of Diamond
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/lab-grown-vs-natural-diamonds"
                    aria-label="Lab Grown Diamond Vs Natural Diamond Page"
                  >
                    Lab Grown Diamond Vs Natural Diamond
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/faqs"
                    aria-label="Frequently Asked Questions Page"
                  >
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/lab-grown-diamond-grading-report"
                    aria-label="IGI Lab Grown Diamond Grading Report Page"
                  >
                    IGI Lab Grown Diamond Grading Report
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/rings-size-chart"
                    aria-label="Ring Size Chart Page"
                  >
                    Ring Size Chart
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/bracelets-size-chart"
                    aria-label="Bracelet Size Chart Page"
                  >
                    Bracelet Size Chart
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/necklaces-size-chart"
                    aria-label="Necklace Size Chart Page"
                  >
                    Necklace Size Chart
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/bangles-size-chart"
                    aria-label="Bangles Size Chart Page"
                  >
                    Bangles Size Chart
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/diamond-size-guide"
                    aria-label="Diamond Size Guide Page"
                  >
                    Diamond Size Guide
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {/* Important Links */}
          <div className="hidden md:block" aria-label="Important Links">
            <h3 className="font-semibold text-lg mb-4">Important Links</h3>
            <nav aria-label="Policy Links">
              <ul className="space-y-4 text-sm" role="list">
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/privacy-policy"
                    aria-label="Privacy Policy Page"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/terms-and-conditions"
                    aria-label="Terms and Conditions Page"
                  >
                    Terms &amp; Conditions
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/exchange-return-and-refund-policy"
                    aria-label="Exchange, Return and Refund Policy Page"
                  >
                    Exchange, Return &amp; Refund Policy
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/shipping-policy"
                    aria-label="Shipping Policy Page"
                  >
                    Shipping Policy
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/lifetime-returns-and-exchange-policy"
                    aria-label="Lifetime Returns and Exchange Policy Page"
                  >
                    Lifetime Returns &amp; Exchange Policy
                  </Link>
                </li>
                <li>
                  <Link
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    to="/diamond-color-customization-policy"
                    aria-label="Diamond Color Customization Policy Page"
                  >
                    Diamond Color Customization Policy
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {/* Shopping */}
          <div className="hidden md:block" aria-label="Shopping">
            <h3 className="font-semibold text-lg mb-4">Shopping</h3>
            <nav aria-label="Shopping Links">
              <ul className="space-y-4 text-sm" role="list">
                <li>
                  <Link
                    to="/shop-all"
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                    aria-label="Diamond Jewelry Page"
                  >
                    Diamond Jewelry
                  </Link>
                </li>
                <li>
                  <Link
                    to={generateShopAllUrl({ jewelryTypeSlug: "rings" })}
                    aria-label="Diamond Rings Page"
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                  >
                    Diamond Rings
                  </Link>
                </li>
                <li>
                  <Link
                    to={generateShopAllUrl({ jewelryTypeSlug: "earrings" })}
                    aria-label="Diamond Earrings Page"
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                  >
                    Diamond Earrings
                  </Link>
                </li>
                <li>
                  <Link
                    to={generateShopAllUrl({ jewelryTypeSlug: "necklaces" })}
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                  >
                    Diamond Necklaces
                  </Link>
                </li>
                <li>
                  <Link
                    to={generateShopAllUrl({
                      productStyleSlug: "bracelets,bangles",
                      jewelryTypeSlug: "bracelets,bangles",
                    })}
                    aria-label="Bangles and Bracelets Page"
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                  >
                    Bangles &amp; Bracelets
                  </Link>
                </li>
                <li>
                  <Link
                    to={generateShopAllUrl({
                      productStyleSlug:
                        "solitaire,solitaire-earrings,studs--tops,solitaire-pendant,mens-stud",
                    })}
                    aria-label="Solitaire Page"
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                  >
                    Solitaire
                  </Link>
                </li>
                <li>
                  <Link
                    to={generateShopAllUrl({
                      jewelryTypeSlug: "mens-collection",
                    })}
                    aria-label="Men’s Collections Page"
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                  >
                    Men’s Collections
                  </Link>
                </li>
                <li>
                  <Link
                    to={generateShopAllUrl({ isGift: "true" })}
                    aria-label="Gifts Page"
                    className="text-gray-800 hover:text-[#C68B73] hover:underline"
                  >
                    Gifts
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {/* Company Info */}
          <div className="hidden md:block" aria-label="Company Information">
            <h3 className="font-semibold text-lg mb-4">Company Information</h3>
            <p className="font-medium text-lg mb-4">Jupi Diamonds</p>

            <address
              className="not-italic mb-4 text-sm"
              aria-label="Registered Office"
            >
              <p className="font-medium mb-2">Registered Office:</p>
              <ul role="list" className="list-disc list-outside ml-4">
                <li>
                  I-87, SF, South City-2, Sector-50
                  <br />
                  Gurugram, Haryana - 122018, India
                </li>
              </ul>
            </address>

            <address
              className="not-italic mb-4 text-sm"
              aria-label="Support Office"
            >
              <p className="font-medium mb-2">Support Office:</p>
              <ul role="list" className="list-disc list-outside ml-4">
                <li>18432 7 Avenue W, Bothell WA 98012, United States</li>
              </ul>
            </address>

            <div className="text-sm">
              <p>
                <a
                  href="tel:+919560658306"
                  title="Call Jupi Diamonds"
                  aria-label="Call Jupi Diamonds at +91 95606 58306"
                  className="font-semibold hover:underline inline-block py-1 px-2"
                >
                  (+91) 95606 58306
                </a>
              </p>
              <p className="mt-2">
                <a
                  href="mailto:support@jupidiamonds.com"
                  title="Email Jupi Diamonds Support"
                  aria-label="Email Jupi Diamonds Support at support@jupidiamonds.com"
                  className="font-semibold hover:underline inline-block py-1 px-2"
                >
                  support@jupidiamonds.com
                </a>
              </p>
            </div>
          </div>

          {/* Mobile collapsible columns */}
          <MobileFooter />
        </div>
      </div>

      {/* Social + credits bar */}
      <div className="bg-white sm:bg-[#ce967e] py-4">
        <div className="max-w-6xl md:max-w-5xl lg:max-w-7xl 2xl:max-w-[1600px] px-6 sm:px-12 mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
          <h2 className="text-center text-black font-medium text-lg block sm:hidden mb-2">
            Follow Us On
          </h2>

          <div className="flex space-x-4 mb-2 sm:mb-0">
            {/* Use anchor for external links */}
            <a
              href="https://www.facebook.com/profile.php?id=61577839056658"
              aria-label="Visit our Facebook page"
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-blue-800 text-white hover:shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-1"
              rel="noopener noreferrer"
              target="_blank"
            >
              <BiLogoFacebook title="Facebook" size={18} />
            </a>

            <a
              href="https://www.linkedin.com/in/jupidiamonds/"
              aria-label="Visit our LinkedIn page"
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-blue-800 text-white hover:shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-1"
              rel="noopener noreferrer"
              target="_blank"
            >
              <FaLinkedin title="LinkedIn" size={18} />
            </a>

            <a
              href="https://www.youtube.com/@JupiDiamonds"
              aria-label="Visit our YouTube channel"
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-red-800 text-white hover:shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-1"
              rel="noopener noreferrer"
              target="_blank"
            >
              <RiYoutubeFill title="YouTube" size={18} />
            </a>

            <a
              href="https://www.instagram.com/jupi_diamond/"
              aria-label="Visit our Instagram profile"
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gradient-to-b from-purple-600 via-pink-600 to-yellow-500 text-white hover:shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-1"
              rel="noopener noreferrer"
              target="_blank"
            >
              <FaInstagram title="Instagram" size={18} />
            </a>

            <a
              href="https://wa.me/9560658306"
              aria-label="Contact us on WhatsApp"
              className="w-8 h-8 flex items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-green-700 text-white hover:shadow-lg transition-all duration-300 ease-in-out hover:-translate-y-1"
              rel="noopener noreferrer"
              target="_blank"
            >
              <SiWhatsapp title="WhatsApp" size={18} />
            </a>
          </div>

          <div className="text-xs sm:text-sm text-black sm:text-white text-center lg:text-right flex flex-col sm:flex-row items-center gap-1">
            <div className="flex flex-col sm:flex-row items-center gap-1">
              <span className="flex items-center gap-1">
                <MdCopyright
                  className="-mt-0.5 sm:mt-0"
                  title="Copyright"
                  size={18}
                />{" "}
                2025, Jupi Diamonds.
              </span>
              <span>All Rights Reserved.</span>
            </div>

            <span>
              Developed By{" "}
              <a
                href="https://wirewings.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Wire Wings Pvt Ltd.
              </a>
            </span>
          </div>
        </div>
      </div>

      {/* JSON-LD for Organization */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(orgStructuredData),
        }}
      />
    </footer>
  );
};

export default Footer;

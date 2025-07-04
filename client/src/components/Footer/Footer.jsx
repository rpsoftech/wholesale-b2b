import React, { useState } from "react";
import { FaXTwitter } from "react-icons/fa6";
import { RiInstagramFill, RiYoutubeFill } from "react-icons/ri";
import { TbBrandWhatsappFilled } from "react-icons/tb";
import { MdCopyright } from "react-icons/md";
import { BiLogoFacebook } from "react-icons/bi";
import { Link } from "react-router-dom";

const FooterDropdown = ({ title, children }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-1 border-[#4e4d4d] px-4">
      <button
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
        className={`overflow-hidden  transition-all duration-200 ${
          isOpen ? "max-h-96" : "max-h-0"
        }`}
      >
        <div className="pb-4">{children}</div>
      </div>
    </div>
  );
};

const MobileFooter = () => {
  return (
    <div className="block md:hidden text-black space-y-0">
      <FooterDropdown title="Support Center">
        <ul className="space-y-4  text-xs">
          <li>
            <Link to="/about-us">About Us</Link>
          </li>
          <li>
            <Link to="/contact-us">Contact Us</Link>
          </li>
          <li>
            <Link to="/payment-options">Payment Options</Link>
          </li>
          <li>
            <Link to="/diamonds-4cs">4C's of Diamond</Link>
          </li>
          <li>
            <Link to="/lab-grown-vs-natural-diamonds">
              Lab Grown Diamond Vs Natural Diamond
            </Link>
          </li>
          <li>
            <Link to="/ring-size-chart">Ring Size Chart</Link>
          </li>
          <li>
            <Link to="/faqs">FAQs</Link>
          </li>
          <li>
            <Link to="/lab-grown-diamond-grading-report">
              Sample IGI Certificate
            </Link>
          </li>
        </ul>
      </FooterDropdown>

      <FooterDropdown title="Important as">
        <ul className="space-y-4 text-xs">
          <li>
            <Link to="/privacy-policy">Privacy Policy</Link>
          </li>
          <li>
            <Link to="/terms-and-conditions">Terms And Conditions</Link>
          </li>
          <li>
            <Link to="/return-and-refund">Return And Refund</Link>
          </li>
          <li>
            <Link to="/shipping-policy">Shipping Policy</Link>
          </li>
        </ul>
      </FooterDropdown>

      <FooterDropdown title="Shopping">
        <ul className="space-y-4 text-xs">
          <li>
            <Link to="#">Diamond Jewellery</Link>
          </li>
          <li>
            <Link to="#">Diamond Rings</Link>
          </li>
          <li>
            <Link to="#">Diamond Earrings</Link>
          </li>
          <li>
            <Link to="#">Diamond Necklaces</Link>
          </li>
          <li>
            <Link to="#">Bangles And Bracelets</Link>
          </li>
          <li>
            <Link to="#">Solitaire</Link>
          </li>
          <li>
            <Link to="#">Men's Collections</Link>
          </li>
          <li>
            <Link to="#">Gifts</Link>
          </li>
        </ul>
      </FooterDropdown>

      <FooterDropdown title="Company Information">
        <div>
          <p className="font-medium mb-4 text-md">Jupi Diamonds</p>
          <p className="text-xs mb-4">
            I-87 , SF , South City-2 , Sector-50
            <br />
            Gurugram , Haryana India - 122018
          </p>
          <p className="text-xs mb-4">support@jupidiamonds.com</p>
          <p className="text-xs">(+91) - 95606 58306</p>
        </div>
      </FooterDropdown>
    </div>
  );
};

const Footer = () => {
  return (
    <>
      <footer className="bg-gray-50 text-gray-800">
        <div className="max-w-6xl md:max-w-5xl lg:max-w-7xl mx-auto px-6 sm:px-12  pt-10 pb-5 sm:pb-10 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-8">
          <div className="hidden md:block">
            <h3 className="font-semibold text-lg mb-4">Support Center</h3>
            <ul className="space-y-4 text-sm">
              <li>
                <Link to="/about-us">About Us</Link>
              </li>
              <li>
                <Link to="/contact-us">Contact Us</Link>
              </li>
              <li>
                <Link to="/payment-options">Payment Options</Link>
              </li>
              <li>
                <Link to="/diamonds-4cs">4C's of Diamond</Link>
              </li>
              <li>
                <Link to="/lab-grown-vs-natural-diamonds">
                  Lab Grown Diamond Vs Natural Diamond
                </Link>
              </li>
              <li>
                <Link to="/ring-size-chart">Ring Size Chart</Link>
              </li>
              <li>
                <Link to="/faqs">FAQs</Link>
              </li>
              <li>
                <Link to="/lab-grown-diamond-grading-report">
                  Sample IGI Certificate
                </Link>
              </li>
            </ul>
          </div>
          <div className="hidden md:block">
            <h3 className="font-semibold text-lg mb-4">Important as</h3>
            <ul className="space-y-4 text-sm">
              <li>
                <Link to="/privacy-policy">Privacy Policy</Link>
              </li>
              <li>
                <Link to="/terms-and-conditions">Terms And Conditions</Link>
              </li>
              <li>
                <Link to="/return-and-refund">Return And Refund</Link>
              </li>
              <li>
                <Link to="/shipping-policy">Shipping Policy</Link>
              </li>
            </ul>
          </div>
          <div className="hidden md:block">
            <h3 className="font-semibold text-lg mb-4">Shopping</h3>
            <ul className="space-y-4 text-sm">
              <li>
                <Link to="#">Diamond Jewellery</Link>
              </li>
              <li>
                <Link to="#">Diamond Rings</Link>
              </li>
              <li>
                <Link to="#">Diamond Earrings</Link>
              </li>
              <li>
                <Link to="#">Diamond Necklaces</Link>
              </li>
              <li>
                <Link to="#">Bangles And Bracelets</Link>
              </li>
              <li>
                <Link to="#">Solitaire</Link>
              </li>
              <li>
                <Link to="#">Men’s Collections</Link>
              </li>
              <li>
                <Link to="#">Gifts</Link>
              </li>
            </ul>
          </div>
          <div className="hidden md:block">
            <h3 className="font-medium text-lg mb-4">Company Information</h3>
            <p className="font-medium mb-4">Jupi Diamonds</p>
            <p className="text-sm mb-8">
              I-87 , SF , South City-2 , Sector-50
              <br />
              Gurugram , Haryana India - 122018
            </p>
            <p className="text-sm mb-4">support@jupidiamonds.com</p>
            <p className="text-sm">(+91) - 95606 58306</p>
          </div>

          <MobileFooter />
        </div>
        <div className="bg-white sm:bg-[#ce967e]  py-4">
          <div className="max-w-6xl md:max-w-5xl lg:max-w-7xl px-6 sm:px-12 mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
            <h4 className="text-center text-black font-medium text-lg block sm:hidden mb-2">
              Follow Us On
            </h4>
            <div className="flex space-x-4 mb-2">
              <Link
                to="#"
                className="w-8 h-8 flex items-center justify-center sm:border-none border border-black bg-white hover:bg-black hover:text-white transition-all duration-300 ease-in-out hover:-translate-y-1 rounded-full"
              >
                <BiLogoFacebook />
              </Link>
              <Link
                to="#"
                className="w-8 h-8 flex items-center justify-center sm:border-none border border-black bg-white hover:bg-black hover:text-white transition-all duration-300 ease-in-out hover:-translate-y-1 rounded-full"
              >
                <FaXTwitter />
              </Link>
              <Link
                to="#"
                className="w-8 h-8 flex items-center justify-center sm:border-none border border-black bg-white hover:bg-black hover:text-white transition-all duration-300 ease-in-out hover:-translate-y-1 rounded-full"
              >
                <RiYoutubeFill />
              </Link>
              <Link
                to="#"
                className="w-8 h-8 flex items-center justify-center sm:border-none border border-black bg-white hover:bg-black hover:text-white transition-all duration-300 ease-in-out hover:-translate-y-1 rounded-full"
              >
                <RiInstagramFill />
              </Link>
              <Link
                to="#"
                className="w-8 h-8 flex items-center justify-center sm:border-none border border-black bg-white hover:bg-black hover:text-white transition-all duration-300 ease-in-out hover:-translate-y-1 rounded-full"
              >
                <TbBrandWhatsappFilled />
              </Link>
            </div>
            <div className="text-xs sm:text-sm text-black sm:text-white text-center lg:text-right flex flex-col sm:flex-row items-center gap-1">
              <div className="flex flex-col sm:flex-row items-center gap-1">
                <span className="flex items-center gap-1"><MdCopyright className="-mt-0.5 sm:mt-0" /> 2025, Jupi Diamonds Store.</span>
                <span className="">
                 All Rights Reserved.
                </span>
              </div>

              <span className="">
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
      </footer>
    </>
  );
};

export default Footer;

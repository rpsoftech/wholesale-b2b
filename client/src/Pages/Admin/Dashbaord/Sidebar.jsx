import React, { useState, useEffect } from "react";
import { FaAngleRight } from "react-icons/fa";
import {
  FiHome,
  FiBox,
  FiShoppingCart,
  FiPackage,
  FiUsers,
  FiTag,
  FiGift,
  FiMessageCircle,
  FiSettings,
  FiBarChart2,
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";
import { IoChevronForward } from "react-icons/io5";
import { Link, useLocation } from "react-router-dom";
import { SlSettings } from "react-icons/sl";
import useAuth from "../../../Hooks/useAuth";

const menuItems = [
  { icon: <FiHome />, label: "Dashboard", link: "/admin/dashboard" },
  {
    icon: <FiBox />,
    label: "Master Panel",
    subItems: [
      {
        icon: <FiBox />,
        label: "Material Type",
        link: "/admin/master-panel/material-type",
      },
      {
        icon: <FiBox />,
        label: "Jewellery Type",
        link: "/admin/master-panel/jewellery-type",
      },
      {
        icon: <FiBox />,
        label: "Metal Master",
        link: "/admin/master-panel/metal-master",
      },
      {
        icon: <FiBox />,
        label: "Gemstone Master",
        link: "/admin/master-panel/gemstone-master",
      },
      {
        icon: <FiBox />,
        label: "Making Charge Master",
        link: "/admin/master-panel/making-charge-master",
      },

      {
        icon: <FiBox />,
        label: "Product Style",
        link: "/admin/master-panel/product-style",
      },
      {
        icon: <FiBox />,
        label: "Collections",
        link: "/admin/master-panel/collections",
      },
      {
        icon: <FiBox />,
        label: "Product Variant Size",
        link: "/admin/master-panel/product-variant-size",
      },
      {
        icon: <FiBox />,
        label: "Occasion",
        link: "/admin/master-panel/occasion",
      },
      {
        icon: <FiBox />,
        label: "Global Discount",
        link: "/admin/master-panel/global-discount",
      },
    ],
  },
  {
    icon: <FiShoppingCart />,
    label: "Products",
    subItems: [
      {
        icon: <FiBox />,
        label: "All Products",
        link: "/admin/product/all-products",
      },
      {
        icon: <FiBox />,
        label: "Draft Products",
        link: "/admin/product/draft-products",
      },
      {
        icon: <FiBox />,
        label: "Low & Out of Stock",
        link: "/admin/product/low-and-out-of-stock-products",
      },
    ],
  },
  { icon: <FiPackage />, label: "Orders", link: "/admin/orders" },
  { icon: <FiGift />, label: "Custom", link: "/admin/custom-orders" },
  {
    icon: <FiUsers />,
    label: "User Management",
    link: "/admin/user-management",
  },
  { icon: <FiTag />, label: "Coupons", link: "/admin/coupon" },
  { icon: <FiGift />, label: "Promotions", link: "/admin/promotions" },
  {
    icon: <FiMessageCircle />,
    label: "Reviews & Ratings",
    link: "/admin/reviews-and-ratings",
  },
  { icon: <FiSettings />, label: "Support", link: "/admin/support" },
  {
    icon: <SlSettings />,
    label: "CMS",
    subItems: [
      {
        icon: <FiBox />,
        label: "Banners",
        link: "/admin/cms/banners",
      },
    ],
  },
  {
    icon: <FiSettings />,
    label: "RBAC",
    subItems: [
      {
        icon: <FiBox />,
        label: "Roles",
        link: "/admin/rbac/roles",
      },
      {
        icon: <FiBox />,
        label: "Permissions",
        link: "/admin/rbac/permissions",
      },
      {
        icon: <FiBox />,
        label: "Staff",
        link: "/admin/rbac/staff",
      },
    ],
  },
  {
    icon: <FiBarChart2 />,
    label: "Report & Analytics",
    link: "/admin/analytics",
  },
];

const Sidebar = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  const [openDropdown, setOpenDropdown] = useState(null);
  const {isAdmin, user} = useAuth();
  console.log("user", user);
  console.log("isAdmin", isAdmin);
  
  
  useEffect(() => {
    const activeIndex = menuItems.findIndex(
      (item) =>
        item.subItems &&
        item.subItems.some((subItem) => currentPath === subItem.link)
    );
    if (activeIndex !== -1) {
      setOpenDropdown(activeIndex);
    }
  }, [currentPath]);

  const toggleDropdown = (index) => {
    if (openDropdown === index) {
      setOpenDropdown(null);
    } else {
      setOpenDropdown(index);
    }
  };

  const isActive = (link, subItems) => {
    if (link && currentPath === link) return true;
    if (subItems) {
      return subItems.some((item) => currentPath === item.link);
    }
    return false;
  };

  return (
    <div className="top-0 sticky">
      <div className="w-64 min-h-full bg-white px-4 py-6 ">
        <div className="flex items-center space-x-2 mb-8 ml-5">
          <img
            src="/admin/admin-logo.png"
            alt="Admin Logo"
            loading="lazy"
            className="size-8"
          />
          <span className="font-semibold text-lg">Admin Panel</span>
        </div>

        {/* Menu */}
        <ul className="space-y-1">
          {menuItems.map((item, index) => (
            <li key={index}>
              {item.subItems ? (
                <>
                  <button
                    onClick={() => toggleDropdown(index)}
                    className={`flex items-center justify-between w-full px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      isActive(item.link, item.subItems)
                        ? "bg-black text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </div>
                    <span className="text-xl transition-transform duration-500 ease-in-out">
                      {openDropdown === index ? (
                        <FiChevronUp />
                      ) : (
                        <FiChevronDown />
                      )}
                    </span>
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-500 ease-in-out ${
                      openDropdown === index ? "max-h-full" : "max-h-0"
                    }`}
                  >
                    <ul className="ml-4 mt-1 space-y-1">
                      {item.subItems.map((subItem, subIndex) => (
                        <li key={subIndex}>
                          <Link
                            to={subItem.link}
                            className={`flex items-center px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                              currentPath === subItem.link
                                ? "bg-gray-200 text-black"
                                : "text-gray-600 hover:bg-gray-100"
                            }`}
                          >
                            <div className="flex items-center space-x-2">
                              {subItem.icon}
                              <span className="truncate">{subItem.label}</span>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              ) : (
                <Link
                  to={item.link}
                  className={`flex items-center justify-between px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    currentPath === item.link
                      ? "bg-black text-white"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </div>
                  <span className="text-xl">
                    <IoChevronForward />
                  </span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;

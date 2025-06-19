import React, { useState, useEffect } from "react";
import {
  FiBox,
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
import useAuth from "../../../Hooks/useAuth";
import { HiOutlineShoppingCart } from "react-icons/hi";
import { LuPanelsRightBottom } from "react-icons/lu";

const menuItems = [
  {
    image: "/admin/dashboard.png",
    label: "Dashboard",
    link: "/admin/dashboard",
    permission: "dashboard",
  },
  {
    icon: <LuPanelsRightBottom />,
    label: "Master Panel",
    permission: "master-panel",
    subItems: [
      {
        icon: <FiBox />,
        label: "Material Type",
        link: "/admin/master-panel/material-type",
        permission: "material-type",
      },
      {
        icon: <FiBox />,
        label: "Jewellery Type",
        link: "/admin/master-panel/jewellery-type",
        permission: "jewellery-type",
      },
      {
        icon: <FiBox />,
        label: "Material Color",
        link: "/admin/master-panel/material-color",
        permission: "material-color",
      },
      {
        icon: <FiBox />,
        label: "Metal Master",
        link: "/admin/master-panel/metal-master",
        permission: "metal-master",
      },
      {
        icon: <FiBox />,
        label: "Gemstone Master",
        link: "/admin/master-panel/gemstone-master",
        permission: "gemstone-master",
      },
      {
        icon: <FiBox />,
        label: "Making Charge Master",
        link: "/admin/master-panel/making-charge-master",
        permission: "making-charge-master",
      },
      {
        icon: <FiBox />,
        label: "Product Style",
        link: "/admin/master-panel/product-style",
        permission: "product-style",
      },
      {
        icon: <FiBox />,
        label: "Collections",
        link: "/admin/master-panel/collections",
        permission: "collections",
      },
      {
        icon: <FiBox />,
        label: "Product Variant Size",
        link: "/admin/master-panel/product-variant-size",
        permission: "product-variant-size",
      },
      {
        icon: <FiBox />,
        label: "Occasion",
        link: "/admin/master-panel/occasion",
        permission: "occasion",
      },
      {
        icon: <FiBox />,
        label: "Global Discount",
        link: "/admin/master-panel/global-discount",
        permission: "global-discount",
      },
    ],
  },
  {
    image: "/admin/products.png",
    label: "Products",
    permission: "products",
    subItems: [
      {
        icon: <FiBox />,
        label: "All Products",
        link: "/admin/product/all-products",
        permission: "all-products",
      },
      {
        icon: <FiBox />,
        label: "Draft Products",
        link: "/admin/product/draft-products",
        permission: "draft-products",
      },
      {
        icon: <FiBox />,
        label: "Low & Out of Stock",
        link: "/admin/product/low-and-out-of-stock-products",
        permission: "low-stock-products",
      },
    ],
  },
  {
    icon: <HiOutlineShoppingCart />,
    label: "Orders",
    link: "/admin/orders",
    permission: "orders",
  },
  // {
  //   icon: <FiGift />,
  //   label: "Custom",
  //   link: "/admin/custom-orders",
  //   permission: "custom-orders",
  // },
  {
    icon: <FiUsers />,
    label: "Manage Customer",
    link: "/admin/manage-customer",
    permission: "manage-customer",
  },
  {
    icon: <FiTag />,
    label: "Coupons",
    link: "/admin/coupon",
    permission: "coupon",
  },
  // {
  //   icon: <FiGift />,
  //   label: "Promotions",
  //   link: "/admin/promotions",
  //   permission: "promotions",
  // },
  {
    icon: <FiMessageCircle />,
    label: "Reviews & Ratings",
    link: "/admin/reviews-and-ratings",
    permission: "reviews-and-ratings",
  },
  {
    icon: <FiSettings />,
    label: "Support",
    link: "/admin/support",
    permission: "support",
  },
  {
    image: "/admin/cms.png",
    label: "CMS",
    permission: "cms",
    subItems: [
      {
        icon: <FiBox />,
        label: "Banners",
        link: "/admin/cms/banners",
        permission: "banners",
      },
    ],
  },
  {
    image: "/admin/rbac.png",
    label: "RBAC",
    permission: "rbac",
    subItems: [
      {
        icon: <FiBox />,
        label: "Roles",
        link: "/admin/rbac/roles",
        permission: "roles",
      },
      {
        icon: <FiBox />,
        label: "Permissions",
        link: "/admin/rbac/permissions",
        permission: "permissions",
      },
      {
        icon: <FiBox />,
        label: "Staff",
        link: "/admin/rbac/staff",
        permission: "staff",
      },
    ],
  },
  {
    icon: <FiBarChart2 />,
    label: "Report & Analytics",
    link: "/admin/analytics",
    permission: "analytics",
  },
];

const Sidebar = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  const [openDropdown, setOpenDropdown] = useState(null);
  const { isAdmin } = useAuth();

  const getUserObject = () => {
    return typeof isAdmin === "object" ? isAdmin : null;
  };

  const user = getUserObject();

  const isUserAdmin = !user?.role || user?.role === "admin";
  // console.log("isUserAdmin in sidebar=", isUserAdmin);

  const userPermissions =
    user?.permissions?.filter((p) => p?.name).map((p) => p.name) || [];
  // console.log("userPermissions in sidebar=", userPermissions);

  const getPanelName = () => {
    if (!user?.role) return "Admin Panel";
    if (user.role === "admin") return "Admin Panel";
    if (user.role === "staff") return "Staff Panel";
    return `${user.role.charAt(0).toUpperCase() + user.role.slice(1)} Panel`;
  };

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

  const hasPermission = (permission) => {
    if (permission === "dashboard") return true;
    if (isUserAdmin) return true;
    return userPermissions.includes(permission);
  };

  const filteredMenuItems = menuItems.filter((item) => {
    if (isUserAdmin) return true;

    if (item.subItems) {
      const hasValidSubItems = item.subItems.some((subItem) =>
        hasPermission(subItem.permission)
      );
      return hasValidSubItems;
    }

    return item.permission ? hasPermission(item.permission) : true;
  });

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
          <span className="font-semibold text-lg">{getPanelName()}</span>
        </div>

        <ul className="space-y-1">
          {filteredMenuItems.map((item, index) => {
            const filteredSubItems = item.subItems
              ? item.subItems.filter((subItem) =>
                  hasPermission(subItem.permission)
                )
              : null;

            if (item.subItems && filteredSubItems.length === 0) {
              return null;
            }

            return (
              <li key={index}>
                {filteredSubItems ? (
                  <>
                    <button
                      onClick={() => toggleDropdown(index)}
                      className={`flex items-center justify-between w-full px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                        isActive(item.link, filteredSubItems)
                          ? "bg-black text-white"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.label}
                            loading="lazy"
                            className="w-4 h-4"
                          />
                        ) : (
                          item.icon
                        )}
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
                        {filteredSubItems.map((subItem, subIndex) => (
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
                                {subItem.image ? (
                                  <img
                                    src={subItem.image}
                                    alt={subItem.label}
                                    loading="lazy"
                                    className="w-4 h-4"
                                  />
                                ) : (
                                  subItem.icon
                                )}
                                <span className="truncate">
                                  {subItem.label}
                                </span>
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
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.label}
                          loading="lazy"
                          className="w-4 h-4"
                        />
                      ) : (
                        item.icon
                      )}
                      <span className="truncate">{item.label}</span>
                    </div>
                    <span className="text-xl">
                      <IoChevronForward />
                    </span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default Sidebar;

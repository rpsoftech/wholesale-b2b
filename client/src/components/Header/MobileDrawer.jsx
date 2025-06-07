import { useState, useEffect } from "react";
import { HiOutlineMenuAlt1, HiX } from "react-icons/hi";
import { IoIosArrowDown, IoIosArrowForward } from "react-icons/io";
import { Link } from "react-router-dom";

const MobileDrawer = ({ navItems, megaMenuData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isOpen && !event.target.closest(".drawer-container")) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const toggleDropdown = (index) => {
    setActiveDropdown(activeDropdown === index ? null : index);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden focus:outline-none"
      >
        <HiOutlineMenuAlt1 className="cursor-pointer size-5 sm:size-6 " />
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden"></div>
      )}

      <div
        className={`drawer-container fixed top-0 left-0 h-full w-80 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex justify-end p-4">
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-600 hover:text-black focus:outline-none"
          >
            <HiX className="size-6" />
          </button>
        </div>

        <nav className="p-4 overflow-y-auto h-[calc(100%-60px)]">
          <ul className="space-y-2">
            {navItems.map((item, index) => {
              const megaMenu = megaMenuData[item.title];

              if (!megaMenu) {
                return (
                  <li key={index}>
                    <Link
                      to={
                        item.path ||
                        `/${item.title.toLowerCase().replace(/\s+/g, "-")}`
                      }
                      className="block py-3 px-4 text-gray-800 hover:bg-gray-100 rounded-md transition"
                      onClick={() => setIsOpen(false)}
                    >
                      {item.title}
                    </Link>
                  </li>
                );
              }

              return (
                <li key={index} className="relative">
                  <button
                    onClick={() => toggleDropdown(index)}
                    className="w-full flex justify-between items-center py-3 px-4 text-gray-800 hover:bg-gray-100 rounded-md transition"
                  >
                    <span>{item.title}</span>
                    {activeDropdown === index ? (
                      <IoIosArrowDown className="transform rotate-180 transition-transform" />
                    ) : (
                      <IoIosArrowForward />
                    )}
                  </button>

                  {activeDropdown === index && (
                    <div className="pl-4 mt-1 space-y-2">
                      {megaMenu.categories.map((category, catIndex) => (
                        <div key={catIndex} className="mb-4">
                          <h3 className="font-medium text-gray-900 mb-2">
                            <Link
                              to={category.links[0].path.replace(
                                /\/[^/]+$/,
                                ""
                              )}
                              className="block py-2 hover:bg-gray-100 px-2 rounded"
                              onClick={() => setIsOpen(false)}
                            >
                              {category.title}
                            </Link>
                          </h3>
                          <ul className="space-y-1 pl-2">
                            {category.links.map((link, linkIndex) => (
                              <li key={linkIndex}>
                                <Link
                                  to={link.path}
                                  className="block py-2 px-2 text-gray-600 hover:bg-gray-100 rounded"
                                  onClick={() => setIsOpen(false)}
                                >
                                  {link.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}

                      <div className="grid grid-cols-2 gap-2 mt-4 px-2">
                        {megaMenu.images.map((image, imgIndex) => (
                          <Link
                            to={image.path}
                            key={imgIndex}
                            onClick={() => setIsOpen(false)}
                          >
                            <img
                              src={image.src}
                              alt={image.alt}
                              loading="lazy"
                              className="w-full h-[140px]"
                            />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </>
  );
};

export default MobileDrawer;

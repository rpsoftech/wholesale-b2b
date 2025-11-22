import React, { useEffect } from "react";
import { FaCode } from "react-icons/fa";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { FaExpand, FaCompress } from "react-icons/fa";

const WindowHeader = () => {
  const [isFullScreen, setIsFullScreen] = React.useState(false);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(
          `Error attempting to enable full-screen mode: ${err.message}`
        );
      });
      setIsFullScreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullScreen(false);
      }
    }
  };

  useEffect(() => {
    const handleFullScreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullScreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullScreenChange);
    };
  }, []);

  return (
    <div className="flex items-center h-7 bg-white shadow-sm px-4 z-50">
      <div className="flex items-center px-2">
        <div className="flex space-x-1.5">
          <span className="w-2.5 h-2.5 md:w-1.5 md:h-1.5 xl:w-2.5 xl:h-2.5 rounded-full bg-red-500"></span>
          <span className="w-2.5 h-2.5 md:w-1.5 md:h-1.5 xl:w-2.5 xl:h-2.5 rounded-full bg-yellow-400"></span>
          <span className="w-2.5 h-2.5 md:w-1.5 md:h-1.5 xl:w-2.5 xl:h-2.5 rounded-full bg-green-500"></span>
        </div>
      </div>

      <div className="ml-4 flex space-x-2 text-gray-400">
        <HiChevronLeft className="cursor-pointer hover:text-black" />
        <HiChevronRight className="cursor-pointer hover:text-black" />
      </div>

      <div className="ml-auto flex items-center">
        <button
          onClick={toggleFullScreen}
          className="p-1 text-gray-400 hover:text-black transition-colors duration-200 focus:outline-none"
          title={isFullScreen ? "Exit Full Screen" : "Enter Full Screen"}
        >
          {isFullScreen ? <FaCompress size={14} /> : <FaExpand size={14} />}
        </button>
      </div>
    </div>
  );
};

export default WindowHeader;

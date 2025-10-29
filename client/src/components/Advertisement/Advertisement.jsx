import React, { useEffect, useState } from "react";

import { getAnnouncementPublicBanners } from "../../api/Public/publicApi";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent } from "../ui/dialog";

const Advertisement = () => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const navigate = useNavigate();
  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await getAnnouncementPublicBanners({});
      const bannerData = response?.data?.data;

      if (bannerData && bannerData?.isActive) {
        setData(bannerData);
      } else {
        setData(null);
      }
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

//   useEffect(() => {
//     // Only open dialog if there's active banner data
//     if (data && data.isActive) {
//       const lastShownDate = localStorage.getItem("adLastShown");
//       const today = new Date().toDateString();

//       if (!lastShownDate || lastShownDate !== today) {
//         const timer = setTimeout(() => {
//           setOpen(true);
//           localStorage.setItem("adLastShown", today);
//         }, 3000);

//         return () => clearTimeout(timer);
//       }
//     }
//   }, [data]);

useEffect(() => {
  if (data && data.isActive) {
    const timer = setTimeout(() => {
      setOpen(true);
    }, 3000); 

    return () => clearTimeout(timer);
  }
}, [data]);

  const handleBannerClick = () => {
    if (data?.redirectUrl) {
      navigate(data.redirectUrl);
    }
  };

  const handleClose = () => {
    setOpen(false);
  };

  if (!data || !data.isActive) {
    return null;
  }

  return (
    <div>
      <div className={`${open ? 'block' : 'hidden'} fixed inset-0 bg-black/60 backdrop-blur-sm z-40`} />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="lg:min-w-[800px] p-0 overflow-hidden bg-transparent border-none shadow-none">
          <div className="relative w-full h-full flex items-center justify-center z-50">
            <Button
              variant="secondary"
              size="icon"
              className="absolute top-6  sm:top-7 right-6 sm:right-7 z-50 bg-white/90 hover:bg-white text-gray-800 rounded-full w-6 sm:w-10 h-6 sm:h-10  "
              onClick={handleClose}
            >
              <X className="h-5 w-5" />
            </Button>

            <div
              className={`relative w-full h-full flex items-center justify-center p-4 ${
                data.redirectUrl ? "cursor-pointer" : ""
              }`}
              onClick={handleBannerClick}
            >
              {/* Desktop Image - Larger on all breakpoints */}
              <img
                src={data.imageDesktopUrl}
                alt="Announcement Banner"
                className="hidden sm:block w-auto h-auto max-h-[90vh] object-contain rounded-xl shadow-2xl"
              />

              {/* Mobile Image */}
              <img
                src={data.imageMobileUrl || data.imageDesktopUrl}
                alt="Announcement Banner"
                className="block sm:hidden w-auto  h-auto max-h-[85vh] object-contain rounded-sm shadow-2xl"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Advertisement;

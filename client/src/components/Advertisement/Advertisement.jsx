import React, { useEffect, useState } from "react";

import { getAnnouncementPublicBanners } from "../../api/Public/publicApi";
import { X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "../ui/dialog";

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
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [data]);

  const handleClose = () => {
    setOpen(false);
  };

  if (!data || !data.isActive) {
    return null;
  }

  return (
    <div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogPortal>
          <DialogOverlay className="bg-black/60 backdrop-blur-sm" />
          <DialogContent
            className={`lg:min-w-[800px] ${
              data.title || data.content
                ? "p-4 sm:p-6 bg-white border shadow-lg"
                : "p-0 border-none bg-transparent"
            } xl:min-w-[800px]    md:max-h-[80vh] xl:max-h-[96vh] overflow-y-auto`}
          >
            {data.title || data.content ? (
              <DialogHeader>
                <DialogTitle>{data.title || ""}</DialogTitle>
                <DialogDescription className={"text-xs sm:text-base"}>
                  {data.content || ""}
                </DialogDescription>
              </DialogHeader>
            ) : null}

            <div className="relative ">
              <Link
                to={data.redirectUrl || "#"}
                className={`relative w-full h-full flex items-center justify-center  ${
                  data.redirectUrl ? "cursor-pointer" : ""
                }`}
              >
                <img
                  src={data.imageDesktopUrl}
                  alt="Announcement Banner"
                  loading="lazy"
                  className="hidden sm:block w-auto h-auto xl:max-h-[80vh] object-contain rounded-xl shadow-2xl"
                />

                <img
                  src={data.imageMobileUrl || data.imageDesktopUrl}
                  alt="Announcement Banner"
                  loading="lazy"
                  className="block sm:hidden w-auto h-auto max-h-[85vh] object-contain rounded-sm shadow-2xl"
                />
              </Link>
            </div>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </div>
  );
};

export default Advertisement;

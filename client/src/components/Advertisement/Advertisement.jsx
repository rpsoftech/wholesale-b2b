import React, { useEffect, useState } from "react";

import { getAnnouncementPublicBanners } from "../../api/Public/publicApi";
import { X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import {
  Dialog,
  DialogContent,
  DialogCustomContent,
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
      }, 7000); //7seconds delay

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
          <DialogCustomContent
            className={`lg:min-w-[800px] ${
              data.title || data.content
                ? "p-4 sm:p-6 bg-white border shadow-lg"
                : "p-0 border-none bg-transparent"
            } xl:min-w-[800px]    md:max-h-[80vh] xl:max-h-[96vh] overflow-y-auto`}
          >
            <VisuallyHidden asChild>
              <DialogTitle>{data.title || "Announcement"}</DialogTitle>
            </VisuallyHidden>
            <VisuallyHidden asChild>
              <DialogDescription>Dialog content</DialogDescription>
            </VisuallyHidden>
            {(data.title || data.content) && (
              <DialogHeader className={"!text-left"}>
                {data.title && <DialogTitle>{data.title}</DialogTitle>}

                {data.content ? (
                  <DialogDescription className="text-xs sm:text-base">
                    {data.content}
                  </DialogDescription>
                ) : (
                  <DialogDescription className="sr-only">
                    Dialog content
                  </DialogDescription>
                )}
              </DialogHeader>
            )}

            <Link
              to={data.redirectUrl || "#"}
              className={`relative w-full h-full flex items-center justify-center  ${
                data.redirectUrl ? "cursor-pointer" : ""
              }`}
              aria-label="Announcement Banner Link"
            >
              <img
                src={data.imageDesktopUrl}
                alt="Announcement Banner"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="hidden sm:block w-auto h-auto xl:max-h-[70vh] aspect-video object-cover rounded-xl shadow-2xl"
              />

              <img
                src={data.imageMobileUrl || data.imageDesktopUrl}
                alt="Announcement Banner"
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="block sm:hidden w-full h-full max-h-[70vh] aspec-[9/16] object-cover rounded-sm shadow-2xl"
              />
            </Link>
          </DialogCustomContent>
        </DialogPortal>
      </Dialog>
    </div>
  );
};

export default Advertisement;

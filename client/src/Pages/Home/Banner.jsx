import React from "react";

const Banner = React.memo(() => {
  return (
    <div className="w-full overflow-hidden">
      <img
        src="/home/Banner.webp"
        alt="Bracelet Home Banner"
        className="w-full h-[200px] md:h-auto object-cover hidden md:block"
      />

      <img
        src="/home/BannerMobile.jpg"
        alt="Bracelet Home Banner"
        className="w-full h-full md:h-auto object-cover block md:hidden"
      />
    </div>
  );
});

export default Banner;

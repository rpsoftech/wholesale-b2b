import React from "react";

const AboutBanner = () => {
  return (
    <div>
      <section className="text-center py-10 ">
        <h2 className="text-2xl md:text-2xl font-medium mb-2">About Us</h2>
        <p className="text-sm md:text-base font-medium text-gray-700 mb-0">
          Unveiling Love’s Brilliance: Elevating Unforgettable Moments With Our
          Finest Diamonds
        </p>
        <div className=" py-6">
          <img
            src="/home/AbBanner.jpg"
            alt="Diamonds"
            className="mx-auto h-[220px] sm:h-[500px] object-cover w-full max-w-full   shadow-md"
          />
        </div>
        {/* Paragraph */}
        <p className="text-sm md:text-lg font-medium text-gray-800  leading-relaxed max-w-5xl mx-auto px-4">
          Welcome To Jupi Diamonds Jewelry, Where Timeless Sophistication
          Intertwines With Exceptional Craftsmanship. We Transcend The Role Of A
          Mere Jewelry Company; We Are Artisans Of Memories, Crafting Pieces
          That Honor Life’s Most Cherished Moments.
        </p>
      </section>
    </div>
  );
};

export default AboutBanner;

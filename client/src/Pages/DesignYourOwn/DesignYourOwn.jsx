import React from "react";
import CustomizationForm from "./CustomizationForm";

const DesignYourOwn = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Main heading with responsive text size */}
      <h2 className="text-sm sm:text-lg xl:text-xl font-light leading-relaxed text-gray-800 mb-6 text-left">
        Jewellery is more than adornment—it’s a reflection of your journey. Let
        us help you create a piece that’s truly unforgettable. Our bespoke
        service allows you to tailor every element, from selecting the perfect
        metal and refining the setting to inscribing a personal message. We’ll
        bring your vision to life with precision and care.
      </h2>

      {/* Call to action paragraph */}
      <p className="text-sm sm:text-xl text-gray-700 mb-8 text-center font-medium">
        Let's create something uniquely yours! Start by filling out the form
        below -
      </p>

      {/* Form container */}
      <div className="w-full">
        <CustomizationForm />
      </div>

      {/* Legal disclaimer */}
      <h5 className="text-xs  text-gray-500 mt-8 text-center text-balance sm:text-pretty leading-normal max-w-2xl mx-auto">
        By registering, you consent to receive promotional communications via
        the contact details provided. Please review our Privacy Policy, Terms
        and Conditions, Exchange Return and Refund Policy for further
        information.
      </h5>
    </div>
  );
};

export default DesignYourOwn;

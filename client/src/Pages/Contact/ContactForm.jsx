import React from "react";
import { BsArrowRight } from "react-icons/bs";
import ButtonLoading from "../../components/Loaders/ButtonLoading";

export default function ContactForm() {
  return (
    <div className="p-4 sm:p-10 bg-white ">
      <h2 className="text-xl sm:text-3xl text-start font-normal mb-3 sm:mb-6">
        Let's Connect With Us
      </h2>
      <div className="bg-[#cc9378] p-4 sm:p-8 marcellus">
        <form className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Your Name"
              className="p-4 w-full bg-gray-100 outline-none"
            />
            <input
              type="text"
              placeholder="Last Name"
              className="p-4 w-full bg-gray-100 outline-none"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Your Phone Number"
              className="p-4 w-full bg-gray-100 outline-none"
            />
            <input
              type="email"
              placeholder="Your Email Id"
              className="p-4 w-full bg-gray-100 outline-none"
            />
          </div>
          <textarea
            rows="5"
            placeholder="Message Here"
            className="p-4 w-full bg-gray-100 outline-none"
          />
          <div className="flex flex-wrap gap-5 items-center justify-between">
            <label className="flex items-center text-sm text-white cursor-pointer">
              <input
                type="checkbox"
                className="mr-2 focus:outline-none rounded-none"
              />
              I Agree To Terms & Condition
            </label>
            <button
              type="submit"
              className="animated-button  bg-black text-white px-6 py-2 flex items-center gap-2 cursor-pointer"
            >
              Let's Talk
              <span className="text-lg text-black bg-white rounded-full py-2 px-2">
                <BsArrowRight />
              </span>
              {/* <ButtonLoading /> */}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

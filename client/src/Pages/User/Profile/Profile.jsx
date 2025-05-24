import React from "react";

export default function Profile() {
  return (
    <div className="max-w-4xl tracking-wider ">
      <h2 className="text-lg font-medium mb-6">My Profile</h2>
      <form className="grid grid-cols-1 md:grid-cols-2 gap-6 ">
        <div>
          <label className="block text-sm text-gray-400 mb-1">First Name</label>
          <input
            type="text"
            placeholder="First Name"
            className="w-full border border-gray-800 px-3 py-2 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">
            Last Name
          </label>
          <input
            type="text"
            placeholder="Last Name"
            className="w-full border border-gray-800 px-3 py-2 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">
            Primary Number
          </label>
          <input
            type="text"
            placeholder="Primary Number"
            className="w-full border border-gray-800 px-3 py-2 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">
            Alternate Number
          </label>
          <input
            type="text"
            placeholder="Alternate Number"
            className="w-full border border-gray-800 px-3 py-2 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Email-ID</label>
          <input
            type="email"
            placeholder="Email-ID"
            className="w-full border border-gray-800 px-3 py-2 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">
            Date of Birth
          </label>
          <input
            type="text"
            placeholder="Date of Birth"
            className="w-full border border-gray-800 px-3 py-2 outline-none"
          />
        </div>

        <div className="col-span-1 md:col-span-2">
          <button
            type="button"
            className="button-brown font-medium tracking-wide  text-white w-full md:w-[48.5%] py-2 mt-4"
          >
            Edit
          </button>
        </div>
      </form>
    </div>
  );
}

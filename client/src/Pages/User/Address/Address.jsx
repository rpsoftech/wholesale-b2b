import React from 'react';

const AddressCard = ({ name, address, mobile, tag, isDefault }) => {
  return (
    <div className="bg-white shadow-md border  p-4 mb-6">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-medium">{name}</p>
          <p className="mt-1 text-sm whitespace-pre-line">{address}</p>
          <p className="mt-2 font-medium">Mobile: {mobile}</p>
        </div>
        <span className="bg-gray-100 text-xs text-gray-600 px-3 py-1 -full mt-1">
          {tag}
        </span>
      </div>

      {isDefault && (
        <div className="flex border-t mt-4 pt-3 text-sm text-[#c98d73] font-medium">
          <button className="w-1/2 text-center">EDIT</button>
          <span className="w-px bg-gray-300 mx-1" />
          <button className="w-1/2 text-center">REMOVE</button>
        </div>
      )}
    </div>
  );
};

export default function Address() {
  return (
    <div className="max-w-4xl ">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Address Book</h2>
        <button className="bg-[#c98d73] text-white px-4 py-2 text-sm ">
          + Add New Address
        </button>
      </div>

      <div>
        <h3 className="text-sm text-gray-500 font-semibold mb-2">Default Address</h3>
        <AddressCard
          name="Aman Singh"
          address={`C-4 Maa Sharda Apartment Shankar nagar, pahadi gate, Delhi\nKannaut Place\nDelhi, 110010\nNew Delhi`}
          mobile="9876543210"
          tag="HOME"
          isDefault={true}
        />
      </div>

      <div>
        <h3 className="text-sm text-gray-500 font-semibold mb-2">Other Addresses</h3>
        <AddressCard
          name="Aman Singh"
          address={`C-4 Maa Sharda Apartment Shankar nagar, pahadi gate, Delhi\nKannaut Place\nDelhi, 110010\nNew Delhi`}
          mobile="9876543210"
          tag="OFFICE"
          isDefault={false}
        />
      </div>
    </div>
  );
}

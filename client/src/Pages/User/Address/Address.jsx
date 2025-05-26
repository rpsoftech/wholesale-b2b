import { useState } from "react";
import { createUserAddress } from "../../../api/User/AddressApi";
import AddressModal from "./AddressModal";

export default function Address() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [addresses, setAddresses] = useState([
    {
      id: '1',
      name: "Aman Singh",
      address: `C-4 Maa Sharda Apartment Shankar nagar, pahadi gate, Delhi\nKannaut Place\nDelhi, 110010\nNew Delhi`,
      mobile: "9876543210",
      tag: "HOME",
      isDefault: true
    },
    {
      id: '2',
      name: "Aman Singh",
      address: `C-4 Maa Sharda Apartment Shankar nagar, pahadi gate, Delhi\nKannaut Place\nDelhi, 110010\nNew Delhi`,
      mobile: "9876543210",
      tag: "OFFICE",
      isDefault: false
    }
  ]);

  const handleSaveAddress = async (newAddress) => {
    try {
      // Convert the form data to the expected API format
      const payload = {
        houseNo: newAddress.houseNo,
        landMark: newAddress.landMark,
        street: newAddress.street,
        city: newAddress.city,
        state: newAddress.state,
        country: newAddress.country,
        postalCode: newAddress.postalCode,
        isBilling: newAddress.isBilling
      };
      
      const response = await createUserAddress(payload);
      
      // For demo purposes, we'll add it to the local state
      // In a real app, you would refresh the list from the server
      const newAddressCard = {
        id: Date.now().toString(),
        name: "New User", // You would get this from user profile
        address: `${payload.houseNo}, ${payload.street}, ${payload.city}, ${payload.postalCode}`,
        mobile: "9876543210", // You would get this from user profile
        tag: payload.isBilling ? "BILLING" : "HOME",
        isDefault: false
      };
      
      setAddresses([...addresses, newAddressCard]);
    } catch (error) {
      console.error('Error saving address:', error);
      throw error;
    }
  };

  return (
    <div className="max-w-4xl">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium">Address Book</h2>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#c98d73] text-white px-4 py-2 text-sm"
        >
          + Add New Address
        </button>
      </div>

      {/* <div>
        <h3 className="text-sm text-gray-500 font-semibold mb-2">Default Address</h3>
        {addresses.filter(a => a.isDefault).map(address => (
          <AddressCard key={address.id} {...address} />
        ))}
      </div>

      <div>
        <h3 className="text-sm text-gray-500 font-semibold mb-2">Other Addresses</h3>
        {addresses.filter(a => !a.isDefault).map(address => (
          <AddressCard key={address.id} {...address} />
        ))}
      </div> */}

      <AddressModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveAddress}
      />
    </div>
  );
}
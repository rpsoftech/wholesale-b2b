import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  getUserAddressById,
  updateUserAddress,
} from "../../../api/User/AddressApi";
import ButtonLoading from "../../../components/Loaders/ButtonLoading";
import { Skeleton } from "../../../components/ui/skeleton";

export default function EditAddressModal({
  isOpen,
  onClose,
  addressId,
  onUpdateSuccess,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const [formData, setFormData] = useState({
    houseNo: "",
    landMark: "",
    street: "",
    city: "",
    state: "",
    country: "",
    postalCode: "",
    isBilling: false,
  });

  useEffect(() => {
    if (isOpen && addressId) {
      fetchAddressData();
    }
  }, [isOpen, addressId]);

  const fetchAddressData = async () => {
    setIsFetching(true);
    try {
      const response = await getUserAddressById(addressId);
      console.log("Fetched address data:", response.data);

      setFormData(response.data.data);
    } catch (error) {
      console.error("Error fetching address:", error);
      toast.error("Failed to load address data");
    } finally {
      setIsFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await updateUserAddress(addressId, formData);
      toast.success("Address updated successfully");
      onUpdateSuccess?.();
      onClose();
    } catch (error) {
      console.error("Error updating address:", error);
      toast.error("Error updating address");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded w-full max-w-2xl">
        <div className="flex justify-between items-center p-6 pb-0">
          <h3 className="text-lg font-medium">Edit Address</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            &times;
          </button>
        </div>
        {isFetching ? (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-3">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-3">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-3">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-3">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-3">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-10 w-full" />
              </div>
               <div className="space-y-3">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-3">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-10 w-full" />
              </div>
              <div className="space-y-3">
                <Skeleton className="h-4 w-[200px]" />
                <Skeleton className="h-10 w-full" />
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} autoComplete="off" className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    House No./Building
                  </label>
                  <input
                    type="text"
                    name="houseNo"
                    value={formData.houseNo}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border text-sm border-gray-300 focus:outline-none focus:ring-1 focus:ring-[#c98d73]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Landmark
                  </label>
                  <input
                    type="text"
                    name="landMark"
                    value={formData.landMark}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-[#c98d73]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Street
                  </label>
                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-[#c98d73]"
                    required
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-[#c98d73]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-[#c98d73]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-[#c98d73]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Postal Code
                  </label>
                  <input
                    type="tel"
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:ring-1 focus:ring-[#c98d73]"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center">
              <input
                type="checkbox"
                name="isBilling"
                id="isBilling"
                checked={formData.isBilling}
                onChange={handleChange}
                className="h-4 w-4 text-[#c98d73] focus:ring-[#c98d73] border-gray-300 rounded"
              />
              <label
                htmlFor="isBilling"
                className="ml-2 block text-sm cp text-gray-700"
              >
                Use as billing address
              </label>
            </div>

            <div className="mt-8 flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 cp border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-[#c98d73] cp text-white text-sm font-medium hover:bg-[#b57d63]"
              >
                {isLoading ? <ButtonLoading /> : "Update Address"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

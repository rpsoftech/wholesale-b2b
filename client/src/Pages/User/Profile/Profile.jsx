import React, { useState, useEffect } from "react";
import {
  getUserProfile,
  updateUserProfile,
} from "../../../api/User/ProfileApi";
import { toast } from "sonner";
import useAuth from "../../../Hooks/useAuth";
import ButtonLoading from "../../../components/Loaders/ButtonLoading";
import { Skeleton } from "../../../components/ui/skeleton";

export default function Profile() {
  const initialFormState = {
    firstName: "",
    lastName: "",
    phone: "",
    alternatePhone: "",
    email: "",
    dob: "",
    gender: "",
    bio: "",
  };

  const [formData, setFormData] = useState(initialFormState);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        const response = await getUserProfile();
        const customerData = response.data;

        const formattedData = {
          firstName: customerData.firstName || "",
          lastName: customerData.lastName || "",
          phone: customerData.phone || "",
          alternatePhone: customerData.alternatePhone || "",
          email: customerData.email || "",
          dob: customerData.dob ? formatDate(customerData.dob) : "",
          gender: customerData.gender || "",
          bio: customerData.bio || "",
        };

        setFormData(formattedData);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch profile");
        toast.error("Failed to load profile data");
      } 
      finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toISOString().split("T")[0];
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setIsLoading(true);
      const response = await updateUserProfile(formData);
      toast.success(response.data.message || "Profile updated successfully");
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update profile";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl tracking-wider">
        <h2 className="text-lg font-medium mb-6">My Profile</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
          <div className="col-span-1 md:col-span-2">
            <Skeleton className="h-4 w-24 mb-2" />
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="col-span-1 md:col-span-2 mt-4">
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl tracking-wider">
      <h2 className="text-lg font-medium mb-6">My Profile</h2>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        <div>
          <label className="block text-sm text-gray-400 mb-1">First Name</label>
          <input
            type="text"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            className="w-full border border-gray-800 px-3 py-2 outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Last Name</label>
          <input
            type="text"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            className="w-full border border-gray-800 px-3 py-2 outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Phone</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full border border-gray-800 px-3 py-2 outline-none"
            required
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">
            Alternate Phone
          </label>
          <input
            type="tel"
            name="alternatePhone"
            value={formData.alternatePhone}
            onChange={handleChange}
            className="w-full border border-gray-800 px-3 py-2 outline-none"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            className="w-full border border-gray-800 px-3 py-2 outline-none bg-gray-100"
            readOnly
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">
            Date of Birth
          </label>
          <input
            type="date"
            name="dob"
            value={formData.dob}
            onChange={handleChange}
            className="w-full border border-gray-800 px-3 py-2 outline-none"
            max={new Date().toISOString().split("T")[0]}
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Gender</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="w-full border border-gray-800 px-3 py-2 outline-none"
          >
            <option value="">Select Gender</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
            <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
          </select>
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm text-gray-400 mb-1">Bio</label>
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            className="w-full border border-gray-800 px-3 py-2 outline-none"
            rows={3}
            maxLength={200}
          />
        </div>

        <div className="col-span-1 md:col-span-2">
          <button
            type="submit"
            className="button-brown font-medium tracking-wide text-white w-full py-2 mt-4"
            disabled={isLoading}
          >
            {isLoading ? <ButtonLoading /> : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import {
  getUserProfile,
  updateUserProfile,
} from "../../../api/User/ProfileApi";
import { toast } from "sonner";
import useAuth from "../../../Hooks/useAuth";
import ButtonLoading from "../../../components/Loaders/ButtonLoading";
import { Skeleton } from "../../../components/ui/skeleton";
import * as yup from "yup";
import countryData from "country-telephone-data";
import Select from "react-select";
import ReactCountryFlag from "react-country-flag";
import ProfileImageUploader from "./ProfileImageUploader";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const allCountries = countryData.allCountries;

  // Create a map to handle duplicate country codes
  const countryOptions = allCountries.map((country) => ({
    label: (
      <div className="flex items-center gap-2">
        <ReactCountryFlag
          countryCode={country.iso2}
          svg
          loading="lazy"
          style={{ width: "1.5em", height: "1.5em" }}
        />
        <span>+{country.dialCode}</span>
      </div>
    ),
    value: `+${country.dialCode}`,
    name: country.name,
    iso2: country.iso2,
    dialCode: country.dialCode,
    // Create a unique identifier for each country
    uniqueValue: `${country.iso2}_+${country.dialCode}`,
  }));

  // Group countries by dial code to handle duplicates
  const getCountryByCodeAndName = (countryCode, countryName = null) => {
    if (countryName) {
      // Try to find exact match by code and name
      const exactMatch = countryOptions.find(
        (country) => 
          country.value === countryCode && 
          country.name.toLowerCase() === countryName.toLowerCase()
      );
      if (exactMatch) return exactMatch;
    }
    
    // Fallback: find by code only
    return countryOptions.find((country) => country.value === countryCode);
  };

  const initialFormState = {
    firstName: "",
    lastName: "",
    phone: "",
    countryCode: "+91",
    countryName: "India", // Add country name to track specific country
    alternatePhone: "",
    email: "",
    dob: "",
    gender: "",
    bio: "",
    designation: "",
    companyName: "",
  };

  // Validation schema with optional fields
  const profileSchema = yup.object().shape({
    firstName: yup.string().optional(),
    lastName: yup.string().optional(),
    companyName: yup.string().optional(),
    designation: yup.string().optional(),
    phone: yup
      .string()
      .optional()
      .matches(/^[0-9]+$/, "Phone number must contain only digits")
      .min(10, "Phone number must be at least 10 digits")
      .max(15, "Phone number can't be longer than 15 digits"),
    alternatePhone: yup.string().nullable(),
    email: yup.string().email("Invalid email").optional(),
    dob: yup
      .date()
      .optional()
      .max(new Date(), "Date of birth cannot be in the future"),
    gender: yup.string().optional(),
    bio: yup.string().optional().max(200, "Bio cannot exceed 200 characters"),
  });

  const [formData, setFormData] = useState(initialFormState);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState({});
  const [profileImage, setProfileImage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsProfileLoading(true);
        const response = await getUserProfile();
        const customerData = response.data;
        

        const formattedData = {
          firstName: customerData.firstName || "",
          lastName: customerData.lastName || "",
          designation: customerData.designation || "",
          companyName: customerData.companyName || "",
          phone: customerData.phone || "",
          countryCode: customerData.countryCode || "+91",
          countryName: customerData.countryName || "India", // Add country name
          alternatePhone: customerData.alternatePhone || "",
          email: customerData.email || "",
          dob: customerData.dob ? formatDate(customerData.dob) : "",
          gender: customerData.gender || "",
          bio: customerData.bio || "",
        };

        setFormData(formattedData);
        setProfileImage(customerData.profileImage || null);
      } catch (err) {
        console.log(err.response?.data?.message || "Failed to fetch profile");
        toast.error("Failed to load profile data");
        window.location.href = "/login";
      } finally {
        setIsProfileLoading(false);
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

  const handleCountryChange = (selectedOption) => {
    setFormData({
      ...formData,
      countryCode: selectedOption.value,
      countryName: selectedOption.name, // Store the country name
    });
  };

  const getCurrentCountryOption = () => {
    return getCountryByCodeAndName(formData.countryCode, formData.countryName);
  };

  const validateForm = async () => {
    try {
      await profileSchema.validate(formData, { abortEarly: false });
      setErrors({});
      return true;
    } catch (err) {
      const validationErrors = {};
      err.inner.forEach((error) => {
        validationErrors[error.path] = error.message;
      });
      setErrors(validationErrors);
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isEditing) {
      setIsEditing(true);
      return;
    }

    const isValid = await validateForm();
    if (!isValid) return;

    try {
      setIsLoading(true);

      // Create FormData for file upload
      const dataToSend = new FormData();

      // Append all regular form data
      for (const key in formData) {
        if (formData[key] !== undefined && formData[key] !== null) {
          dataToSend.append(key, formData[key]);
        }
      }

      // Append the image file if it exists
      if (profileImage instanceof File) {
        dataToSend.append("files", profileImage);
      } else if (profileImage === null) {
        // This handles the case when image is removed
        dataToSend.append("removeProfileImage", "true");
      }

      const response = await updateUserProfile(dataToSend);
      toast.success(response.data.message || "Profile updated successfully");
      setIsEditing(false);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || "Failed to update profile";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    const fetchAndResetProfile = async () => {
      try {
        setIsProfileLoading(true);
        const response = await getUserProfile();
        const customerData = response.data;

        const formattedData = {
          firstName: customerData.firstName || "",
          lastName: customerData.lastName || "",
          designation: customerData.designation || "",
          companyName: customerData.companyName || "",
          phone: customerData.phone || "",
          countryCode: customerData.countryCode || "+91",
          countryName: customerData.countryName || "India",
          alternatePhone: customerData.alternatePhone || "",
          email: customerData.email || "",
          dob: customerData.dob ? formatDate(customerData.dob) : "",
          gender: customerData.gender || "",
          bio: customerData.bio || "",
        };

        setFormData(formattedData);
        setProfileImage(customerData.profileImage || null);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch profile");
        toast.error("Failed to load profile data");
      } finally {
        setIsProfileLoading(false);
        setIsEditing(false);
      }
    };

    fetchAndResetProfile();
  };

  if (isProfileLoading) {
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
    <div className="max-w-4xl tracking-wider text-xs sm:text-sm">
      <div className="flex justify-between items-center mb-4 sm:mb-6">
        <h2 className="text-lg font-medium">My Profile</h2>
        {!isEditing && (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-xs sm:text-sm text-white cp  button-brown px-4 py-2  transition duration-200"
          >
            Edit Profile
          </button>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-6"
      >
        <div className="w-full   flex flex-col items-center">
          <ProfileImageUploader
            initialImage={profileImage}
            onImageChange={setProfileImage}
            isEditing={isEditing}
          />
        </div>
        <div className="grid grid-cols-1  gap-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">
              First Name
            </label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              placeholder="Enter your first name"
              onChange={handleChange}
              className="w-full border border-gray-800 px-3 py-2 outline-none"
              disabled={!isEditing}
            />
            {errors.firstName && (
              <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">
              Last Name
            </label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              placeholder="Enter your last name"
              onChange={handleChange}
              className="w-full border border-gray-800 px-3 py-2 outline-none"
              disabled={!isEditing}
            />
            {errors.lastName && (
              <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Phone</label>
          <div className="flex gap-1">
            <div className="min-w-[120px] lg:min-w-[125px] xl:min-w-[125px] ">
              <Select
                options={countryOptions}
                value={getCurrentCountryOption()}
                onChange={handleCountryChange}
                formatOptionLabel={(option) => option.label}
                styles={{
                  control: (base) => ({
                    ...base,
                    border: "1px solid #d1d5db",
                    borderRadius: "0.25rem 0 0 0.25rem",
                    boxShadow: "none",
                    "&:hover": {
                      borderColor: "#d1d5db",
                    },
                  }),
                }}
                isDisabled={!isEditing}
              />
            </div>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
              className="w-full border border-gray-800 px-3 py-2 outline-none"
              disabled={!isEditing}
            />
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
            )}
          </div>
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
            placeholder="Enter your alternate phone number"
            className="w-full border border-gray-800 px-3 py-2 outline-none"
            disabled={!isEditing}
          />
          {errors.alternatePhone && (
            <p className="text-red-500 text-xs mt-1">{errors.alternatePhone}</p>
          )}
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
            placeholder="Select your date of birth"
            className="w-full border border-gray-800 px-3 py-2 outline-none"
            max={new Date().toISOString().split("T")[0]}
            disabled={!isEditing}
          />
          {errors.dob && (
            <p className="text-red-500 text-xs mt-1">{errors.dob}</p>
          )}
        </div>

          <div>
            <label className="block text-sm text-gray-400 mb-1">
             Designation
            </label>
            <input
              type="text"
              name="designation"
              value={formData.designation}
              placeholder="Enter your designation"
              onChange={handleChange}
              className="w-full border border-gray-800 px-3 py-2 outline-none"
              disabled={!isEditing}
            />
            {errors.designation && (
              <p className="text-red-500 text-xs mt-1">{errors.designation}</p>
            )}
          </div>

           <div>
            <label className="block text-sm text-gray-400 mb-1">
             Company Name
            </label>
            <input
              type="text"
              name="companyName"
              value={formData.companyName}
              placeholder="Enter your company name"
              onChange={handleChange}
              className="w-full border border-gray-800 px-3 py-2 outline-none"
              disabled={!isEditing}
            />
            {errors.companyName && (
              <p className="text-red-500 text-xs mt-1">{errors.companyName}</p>
            )}
          </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Gender</label>
          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="w-full border border-gray-800 px-3 py-2 outline-none"
            disabled={!isEditing}
          >
            <option value="">Select Gender</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
          {errors.gender && (
            <p className="text-red-500 text-xs mt-1">{errors.gender}</p>
          )}
        </div>

        <div className="col-span-1 md:col-span-2">
          <label className="block text-sm text-gray-400 mb-1">Bio</label>
          <textarea
            name="bio"
            value={formData.bio}
            onChange={handleChange}
            placeholder="Tell us about yourself"
            className="w-full border border-gray-800 px-3 py-2 outline-none"
            rows={3}
            maxLength={200}
            disabled={!isEditing}
          />
          <div className="text-xs text-gray-500 mt-1">
            {formData.bio.length}/200 characters
          </div>
          {errors.bio && (
            <p className="text-red-500 text-xs mt-1">{errors.bio}</p>
          )}
        </div>

        {isEditing && (
          <div className="col-span-1 md:col-span-2 flex gap-4">
            <button
              type="submit"
              className="button-brown font-medium tracking-wide text-white w-full py-2 mt-4"
              disabled={isLoading}
            >
              {isLoading ? <ButtonLoading /> : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="border-2 border-gray-800 text-black cp font-medium tracking-wide w-full py-2 mt-4"
              disabled={isLoading}
            >
              Cancel
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
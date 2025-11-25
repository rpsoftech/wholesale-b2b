import React, { useState } from "react";
import ReactPhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { submitCustomizationRequest } from "../../api/Public/publicApi";
import { toast } from "sonner";

const CustomizationForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    customJewelry: "",
    jewelryType: "",
    specifics: "",
    ringSize: "",
    diamondShape: "",
    diamondCaratWeight: "",
    metalType: "",
    metalColor: "",
    budget: "",
    designSpecifics: "",
    nameOfProduct: "",
    designChanges: "",
    files: [],
    estimatedTime: "",
    expectations: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreviews, setImagePreviews] = useState([]);

  const handlePhoneChange = (value, country) => {
    setFormData({
      ...formData,
      phone: value,
    });
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === "file" && files) {
      const newFiles = Array.from(files);
      setFormData((prev) => ({
        ...prev,
        [name]: [...prev.files, ...newFiles],
      }));

      // Create previews for new files
      const newPreviews = newFiles.map((file) => ({
        url: URL.createObjectURL(file),
        name: file.name,
        type: file.type,
      }));
      setImagePreviews((prev) => [...prev, ...newPreviews]);
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: "",
      });
    }
  };

  const handleRadioChange = (e) => {
    const { value } = e.target;
    setFormData({
      ...formData,
      isProductRelated: value === "yes",
    });
  };

  const removeImage = (index) => {
    const updatedFiles = [...formData.files];
    const updatedPreviews = [...imagePreviews];

    // Revoke object URL to prevent memory leaks
    URL.revokeObjectURL(updatedPreviews[index].url);

    updatedFiles.splice(index, 1);
    updatedPreviews.splice(index, 1);

    setFormData((prev) => ({
      ...prev,
      files: updatedFiles,
    }));
    setImagePreviews(updatedPreviews);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.customJewelry.trim()) {
      newErrors.customJewelry = "Please tell us about your custom jewelry";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fill all required fields correctly.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = new FormData();

      // Append all form fields to FormData
      Object.keys(formData).forEach((key) => {
        if (key === "files" && formData.files.length > 0) {
          formData.files.forEach((file) => {
            payload.append("files", file);
          });
        } else if (key !== "files") {
          const value = formData[key];
          if (value !== null && value !== undefined) {
            payload.append(key, value.toString());
          }
        }
      });

      const response = await submitCustomizationRequest(payload);


      setFormData({
        name: "",
        phone: "",
        email: "",
        customJewelry: "",
        jewelryType: "",
        specifics: "",
        ringSize: "",
        diamondShape: "",
        diamondCaratWeight: "",
        metalType: "",
        metalColor: "",
        budget: "",
        designSpecifics: "",
        nameOfProduct: "",
        designChanges: "",
        files: [],
        estimatedTime: "",
        expectations: "",
      });

      // Clear image previews
      imagePreviews.forEach((preview) => URL.revokeObjectURL(preview.url));
      setImagePreviews([]);

      // Reset file inputs
      const fileInputs = document.querySelectorAll('input[type="file"]');
      fileInputs.forEach((input) => (input.value = ""));

      // Show success toast
      toast.success(
        "🎉 Customization request submitted successfully! We will get back to you soon."
      );
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(
        "❌ There was an error submitting the form. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto bg-white sm:px-8 ">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-xl sm:text-2xl font-semibold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
          Custom Jewelry Design
        </h2>
        <p className="text-gray-600 mt-2 text-sm sm:text-base">
          Create your dream piece with our expert craftsmanship
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-8">
          {/* Personal Information Card */}
          <div className="bg-gradient-to-br from-gray-50 to-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xl font-medium text-gray-900 mb-6 flex items-center">
              <svg
                className="w-5 h-5 text-[#C68B73] mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              Personal Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 text-sm xl:text-base rounded-lg border focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200 ${
                    errors.name
                      ? "border-red-500 ring-2 ring-red-200"
                      : "border-gray-300"
                  }`}
                  placeholder="Enter your full name"
                />
                {errors.name && (
                  <p className="text-red-500 text-sm mt-2 flex items-center">
                    <svg
                      className="w-4 h-4 mr-1"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Phone Number *
                </label>
                <ReactPhoneInput
                  country={"in"}
                  value={formData.phone}
                  onChange={handlePhoneChange}
                  inputProps={{
                    name: "phone",
                    required: true,
                    className: `w-full px-11 py-2 text-sm xl:text-base !rounded-lg border focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200 ${
                      errors.phone
                        ? "border-red-500 ring-2 ring-red-200"
                        : "border-gray-300"
                    }`,
                  }}
                  containerClass={`${
                    errors.phone ? "border-red-500 rounded-lg" : ""
                  }`}
                  buttonClass={`${
                    errors.phone ? "border-red-500" : "border-gray-300"
                  }`}
                  inputClass="w-full rounded-lg"
                  countryCodeEditable={false}
                  enableSearch={true}
                />
                {errors.phone && (
                  <p className="text-red-500 text-sm mt-2 flex items-center">
                    <svg
                      className="w-4 h-4 mr-1"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email Address *
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-2 text-sm xl:text-base rounded-lg border focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200 ${
                  errors.email
                    ? "border-red-500 ring-2 ring-red-200"
                    : "border-gray-300"
                }`}
                placeholder="your.email@example.com"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-2 flex items-center">
                  <svg
                    className="w-4 h-4 mr-1"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          {/* Jewelry Details Card */}
          <div className="bg-gradient-to-br from-gray-50 to-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xl font-medium text-gray-900 mb-6 flex items-center">
              <svg
                className="w-5 h-5 text-purple-500 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"
                />
              </svg>
              Jewelry Details
            </h3>

            <div className="mb-6">
              <label
                htmlFor="customJewelry"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Tell us about your custom jewelry *
              </label>
              <textarea
                id="customJewelry"
                name="customJewelry"
                value={formData.customJewelry}
                onChange={handleChange}
                rows={4}
                className={`w-full px-4 py-2 text-sm xl:text-base rounded-lg border focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200 ${
                  errors.customJewelry
                    ? "border-red-500 ring-2 ring-red-200"
                    : "border-gray-300"
                }`}
                placeholder="Describe your dream jewelry piece... What inspires you? Any specific requirements or special meaning?"
              />
              {errors.customJewelry && (
                <p className="text-red-500 text-sm mt-2 flex items-center">
                  <svg
                    className="w-4 h-4 mr-1"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {errors.customJewelry}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="jewelryType"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Jewelry Type
                </label>
                <select
                  id="jewelryType"
                  name="jewelryType"
                  value={formData.jewelryType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                >
                  <option value="">Select Jewelry Type</option>
                  <option value="Ring">Ring</option>
                  <option value="Earring">Earring</option>
                  <option value="Necklace">Necklace</option>
                  <option value="Bracelet">Bracelet</option>
                  <option value="Pendant">Pendant</option>
                  <option value="Set(Includes Earring & Necklace)">
                    Set (Earring & Necklace)
                  </option>
                  <option value="Others">Others</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="specifics"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Specific Details
                </label>
                <input
                  type="text"
                  id="specifics"
                  name="specifics"
                  value={formData.specifics}
                  onChange={handleChange}
                  className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                  placeholder="e.g., Brooch pin, ear cuffs, etc."
                />
              </div>
            </div>

            {formData.jewelryType === "Ring" && (
              <div className="mt-6">
                <label
                  htmlFor="ringSize"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Ring Size
                </label>
                <input
                  type="text"
                  id="ringSize"
                  name="ringSize"
                  value={formData.ringSize}
                  onChange={handleChange}
                  className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                  placeholder="Enter your ring size (e.g., US 7, EU 55)"
                />
              </div>
            )}
          </div>

          {/* Diamond & Metal Specifications Card */}
          <div className="bg-gradient-to-br from-gray-50 to-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xl font-medium text-gray-900 mb-6 flex items-center">
              <svg
                className="w-5 h-5 text-yellow-500 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4"
                />
              </svg>
              Specifications
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="diamondShape"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Diamond Shape
                </label>
                <select
                  id="diamondShape"
                  name="diamondShape"
                  value={formData.diamondShape}
                  onChange={handleChange}
                  className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                >
                  <option value="">Select Diamond Shape</option>
                  <option value="Round Brilliant">Round Brilliant</option>
                  <option value="Princess">Princess</option>
                  <option value="Oval">Oval</option>
                  <option value="Ascher">Ascher</option>
                  <option value="Cushion">Cushion</option>
                  <option value="Emerald">Emerald</option>
                  <option value="Heart">Heart</option>
                  <option value="Marquise">Marquise</option>
                  <option value="Pear">Pear</option>
                  <option value="Radiant">Radiant</option>
                  <option value="Trillion Cut">Trillion Cut</option>
                  <option value="Need suggestion from us">
                    Need suggestion from us
                  </option>
                  <option value="Not applicable">Not applicable</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="diamondCaratWeight"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Diamond Carat Weight
                </label>
                <select
                  id="diamondCaratWeight"
                  name="diamondCaratWeight"
                  value={formData.diamondCaratWeight}
                  onChange={handleChange}
                  className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                >
                  <option value="">Select Carat Weight</option>
                  <option value="0.5 ct">0.5 ct</option>
                  <option value="0.75 ct">0.75 ct</option>
                  <option value="1.0 ct">1.0 ct</option>
                  <option value="1.25 ct">1.25 ct</option>
                  <option value="1.5 ct">1.5 ct</option>
                  <option value="2.0 ct">2.0 ct</option>
                  <option value="2.5 ct">2.5 ct</option>
                  <option value="3.0 ct">3.0 ct</option>
                  <option value="3.5 ct">3.5 ct</option>
                  <option value="4.0 ct">4.0 ct</option>
                  <option value="4.5 ct">4.5 ct</option>
                  <option value="5.0 ct+">5.0 ct+</option>
                  <option value="Need suggestion from us">
                    Need suggestion from us
                  </option>
                  <option value="Not applicable">Not applicable</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div>
                <label
                  htmlFor="metalType"
                  className="block text-sm font-medium  text-gray-700 mb-2"
                >
                  Metal Type
                </label>
                <input
                  type="text"
                  id="metalType"
                  name="metalType"
                  value={formData.metalType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                  placeholder="e.g., 14K Gold, 18K Gold, 925 Silver"
                />
              </div>

              <div>
                <label
                  htmlFor="metalColor"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Metal Color
                </label>
                <input
                  type="text"
                  id="metalColor"
                  name="metalColor"
                  value={formData.metalColor}
                  onChange={handleChange}
                  className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                  placeholder="e.g., Yellow Gold, White Gold, Rose Gold"
                />
              </div>
            </div>

            <div className="mt-6">
              <label
                htmlFor="budget"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                What's your budget ?
              </label>
              <input
                type="number"
                id="budget"
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                placeholder="Enter your budget"
                min="0"
              />
            </div>
          </div>

          {/* Design Specifics Card */}
          <div className="bg-gradient-to-br from-gray-50 to-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xl font-medium text-gray-900 mb-6 flex items-center">
              <svg
                className="w-5 h-5 text-green-500 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              Design Details
            </h3>

            <div>
              <label
                htmlFor="designSpecifics"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Additional Design Specifics
              </label>
              <textarea
                id="designSpecifics"
                name="designSpecifics"
                value={formData.designSpecifics}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                placeholder="Engravings, initials, or other special requirements..."
              />
            </div>
          </div>

          {/* Image Upload Section */}
          <div className="bg-gradient-to-br from-gray-50 to-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xl font-medium text-gray-900 mb-6 flex items-center">
              <svg
                className="w-5 h-5 text-red-500 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              Reference Images
            </h3>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Do you have reference images?
              </label>
              <div className="flex flex-col sm:flex-row space-x-6 space-y-2 text-sm xl:text-base">
                <label className="inline-flex items-center">
                  <input
                    type="radio"
                    name="productRelated"
                    value="yes"
                    checked={formData.isProductRelated === true}
                    onChange={handleRadioChange}
                    className="text-blue-600 focus:ring-[#C68B73]"
                  />
                  <span className="ml-2 text-gray-700">
                    Yes, from your website
                  </span>
                </label>
                <label className="inline-flex items-center">
                  <input
                    type="radio"
                    name="productRelated"
                    value="no"
                    checked={formData.isProductRelated === false}
                    onChange={handleRadioChange}
                    className="text-blue-600 focus:ring-[#C68B73]"
                  />
                  <span className="ml-2 text-gray-700">
                    No, I'll upload my own
                  </span>
                </label>
              </div>
            </div>

            {formData.isProductRelated === true && (
              <div className="space-y-6">
                <div>
                  <label
                    htmlFor="nameOfProduct"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Product Name from Our Website
                  </label>
                  <input
                    type="text"
                    id="nameOfProduct"
                    name="nameOfProduct"
                    value={formData.nameOfProduct}
                    onChange={handleChange}
                    className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                    placeholder="Enter the product name"
                  />
                </div>

                <div>
                  <label
                    htmlFor="designChanges"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Desired Changes to This Design
                  </label>
                  <textarea
                    id="designChanges"
                    name="designChanges"
                    value={formData.designChanges}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                    placeholder="Describe what changes you want in this design..."
                  />
                </div>
              </div>
            )}

            {/* File Upload with Preview */}
            <div className="mt-6">
              <label
                htmlFor="files"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Upload Reference Images
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 text-center hover:border-blue-400 transition-colors duration-200">
                <input
                  type="file"
                  id="files"
                  name="files"
                  onChange={handleChange}
                  className="hidden"
                  accept="image/*"
                  multiple
                />
                <label htmlFor="files" className="cursor-pointer text-sm xl:text-base">
                  <svg
                    className="w-12 h-12 text-gray-400 mx-auto mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <p className="text-gray-600 mb-2">Click to upload images</p>
                  <p className="text-sm text-gray-500">
                    PNG, JPG, GIF up to 10MB each
                  </p>
                </label>
              </div>

              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">
                    Image Previews ({imagePreviews.length})
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview.url}
                          alt={`Preview ${index + 1}`}
                          className="w-full h-32 xl:h-40 object-contain bg-gray-200 rounded-lg border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Timeline & Expectations Card */}
          <div className="bg-gradient-to-br from-gray-50 to-white p-4 sm:p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xl font-medium text-gray-900 mb-6 flex items-center">
              <svg
                className="w-5 h-5 text-indigo-500 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Timeline & Expectations
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label
                  htmlFor="estimatedTime"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Estimated Timeline
                </label>
                <input
                  type="text"
                  id="estimatedTime"
                  name="estimatedTime"
                  value={formData.estimatedTime}
                  onChange={handleChange}
                  className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                  placeholder="e.g., 2 weeks, 1 month, etc."
                />
              </div>

              <div>
                <label
                  htmlFor="expectations"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Expectations & Concerns
                </label>
                <textarea
                  id="expectations"
                  name="expectations"
                  value={formData.expectations}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2 text-sm xl:text-base rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C68B73] focus:border-transparent transition-all duration-200"
                  placeholder="Your expectations, concerns, or questions..."
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="text-center">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-12 py-2 text-sm xl:text-base bg-gradient-to-r from-gray-900 to-black text-white rounded-sm hover:from-gray-800 hover:to-gray-900 focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 transition-all duration-200 transform hover:scale-105 focus:scale-105 ${
                isSubmitting ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processing Your Request...
                </div>
              ) : (
                "Submit "
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CustomizationForm;

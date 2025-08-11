import React, { useState, useRef } from "react";
import { FiUpload, FiX, FiUser } from "react-icons/fi";
import { toast } from "sonner";

import { FaUserLarge } from "react-icons/fa6";

const ProfileImageUploader = ({
  initialImage = null,
  onImageChange,
  isEditing,
}) => {
  const [previewImage, setPreviewImage] = useState(initialImage);
  const [isUploading, setIsUploading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate image
    if (!file.type.match("image.*")) {
      toast.error("Please select an image file (JPEG, PNG)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      // 5MB limit
      toast.error("Image size must be less than 5MB");
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadstart = () => setIsUploading(true);
    reader.onloadend = () => {
      setIsUploading(false);
      const result = reader.result;
      setPreviewImage(result);
      onImageChange(file); // Pass the file object to parent
    };
    reader.onerror = () => {
      setIsUploading(false);
      toast.error("Error reading image file");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = (e) => {
    e.stopPropagation();
    setPreviewImage(null);
    onImageChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleClick = () => {
    if (isEditing && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className="relative group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div
          className={`w-36 sm:w-40 h-36 sm:h-40 rounded-full overflow-hidden border-2 ${
            previewImage ? "border-gray-300" : "border-dashed border-gray-400"
          } relative transition-all duration-300 cursor-pointer ${
            isEditing ? "hover:border-primary-500" : ""
          }`}
          onClick={handleClick}
        >
          {previewImage ? (
            <img
              src={previewImage}
              alt="Profile preview"
              loading="lazy"
              className="w-full h-full object-fill"
            />
          ) : (
            <div className="w-full h-full bg-gray-50 flex flex-col items-center justify-center gap-2">
              <FaUserLarge className="text-gray text-4xl" />
              {isEditing && (
                <span className="text-gray text-sm">Upload photo</span>
              )}
            </div>
          )}

          {isUploading && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-transparent border-t-white border-l-white"></div>
            </div>
          )}

          {isEditing && previewImage && isHovered && (
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <div className="bg-white p-2 rounded-full text-primary-600">
                <FiUpload size={20} />
              </div>
            </div>
          )}
        </div>

        {isEditing && previewImage && (
          <button
            type="button"
            onClick={handleRemoveImage}
            className={`absolute -top-2 -right-2 bg-white rounded-full p-2 shadow-lg cursor-pointer border border-gray-200 hover:bg-red-50 transition-all ${
              isHovered ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
            title="Remove image"
          >
            <FiX className="text-red-500 hover:text-red-600" />
          </button>
        )}
      </div>

      <input
        id="profile-image-upload"
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={handleImageChange}
        className="hidden"
        disabled={!isEditing}
      />

      {isEditing && (
        <div className="text-center">
          <p className="text-xs sm:text-sm text-gray-600">
            Click to upload or drag and drop
          </p>
          <p className="text-[10px] sm:text-xs text-gray-400 mt-1">
            SVG, PNG, JPG (max. 5MB)
          </p>
        </div>
      )}
    </div>
  );
};

export default ProfileImageUploader;

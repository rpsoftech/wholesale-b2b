import { useState } from "react";
import { toast } from "sonner";
import { checkServiceAvailability } from "../api/Public/publicApi";

export const usePincodeValidation = () => {
  const [isCheckingPincode, setIsCheckingPincode] = useState(false);
  const [pincodeError, setPincodeError] = useState("");

  const validatePincode = async (pincode) => {
    if (!pincode) {
      setPincodeError("");
      return false;
    }

    setIsCheckingPincode(true);
    setPincodeError("");

    try {
      const response = await checkServiceAvailability(pincode);

      if (response?.data?.success === true || response?.data?.success === "true") {
        setPincodeError("");
        toast.success(response?.data?.message || "Pincode is serviceable");
        return true;
      } else {
        const errorMsg =
          response.message || "Sorry, we don't deliver to this pincode area";
        setPincodeError(errorMsg);
        return false;
      }
    } catch (error) {
      setPincodeError("Failed to verify pincode. Please try again.");
      return false;
    } finally {
      setIsCheckingPincode(false);
    }
  };

  const handlePostalCodeChange = async (value, setFormData) => {
    setFormData((prev) => ({
      ...prev,
      postalCode: value,
    }));

    if (value.length === 6) {
      await validatePincode(value);
    } else {
      setPincodeError("");
    }
  };

  const validatePincodeBeforeSubmit = async (postalCode) => {
    if (postalCode) {
      const isServiceable = await validatePincode(postalCode);

      if (!isServiceable || pincodeError) {
        toast.error(pincodeError);
        return false;
      }
    }
    return true;
  };

  return {
    isCheckingPincode,
    pincodeError,
    setPincodeError,
    validatePincode,
    handlePostalCodeChange,
    validatePincodeBeforeSubmit,
  };
};
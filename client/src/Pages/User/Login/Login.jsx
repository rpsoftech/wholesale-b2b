import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { resendOtp, userLogin, verifyOtp } from "../../../api/User/AuthApi";
import ButtonLoading from "../../../components/Loaders/ButtonLoading";
import { AuthContext } from "../../../Context/Auth";
import useAuth from "../../../Hooks/useAuth";
import { FaArrowLeft, FaEye, FaEyeSlash } from "react-icons/fa6";
import {
  addItemToCart,
  fetchCartByCustomer,
} from "../../../api/Public/publicApi";
import { useCart } from "../../../Context/CartContext";

export default function Login() {
  const { setUser } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    otp: "",
  });
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);
   const [otpDigits, setOtpDigits] = useState(Array(6).fill(""));
  const otpInputRefs = useRef([]);

  const navigate = useNavigate();
  const location = useLocation();
  const { setCartData, setCartCount } = useCart();

  // Get the previous path from state or default to home
  const from =
    (location.state && location.state.from && location.state.from.pathname) ||
    "/";

  // Countdown timer for OTP resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Function to migrate guest cart to user cart
  const migrateGuestCart = async () => {
    if (typeof window === "undefined") return false;

    const guestCart = JSON.parse(
      localStorage.getItem("guestCart") || { items: [] }
    );

    if (!guestCart?.items || guestCart.items.length === 0) {
      return true;
    }

    try {
      // Process each item with proper error handling
      const migrationResults = await Promise.allSettled(
        guestCart.items.map(async (item) => {
          const payload = {
            productVariantId: item.productVariantId,
            quantity: item.quantity.toString(),
            optionType: item.optionType,
            optionId: item.optionId,
          };

          try {
            const response = await addItemToCart(payload);

            // Check if response status is 200 (success)
            if (response.status === 200) {
              return { success: true, data: response.data };
            } else {
              throw new Error(`Failed to add item: ${response.status.message}`);
            }
          } catch (error) {
            console.error(
              `Failed to migrate item ${item.productVariantId}:`,
              error
            );
            throw error;
          }
        })
      );

      const successfulMigrations = migrationResults.filter(
        (result) => result.status === "fulfilled"
      );

      const failedMigrations = migrationResults.filter(
        (result) => result.status === "rejected"
      );

      if (failedMigrations.length > 0) {
        console.log("Failed migrations:", failedMigrations);
        // toast.error(
        //   `${failedMigrations.length} of ${guestCart.items.length} items couldn't be migrated`
        // );
      }

      if (successfulMigrations.length > 0) {
        console.log(
          `${successfulMigrations.length} items migrated successfully`
        );
        // Only update cart if at least some items were successful
        try {
          const response = await fetchCartByCustomer();
          setCartData(response.data.data);
          setCartCount(response.data.data?.cartSummery?.cartItemsCount || 0);
        } catch (error) {
          console.error("Failed to fetch updated cart:", error);
        }
      }

      return failedMigrations.length === 0;
    } catch (error) {
      console.error("Unexpected error during guest cart migration:", error);
      toast.error("An unexpected error occurred during cart migration");
      return false;
    } finally {
      // Clear guest cart regardless of success/failure
      localStorage.removeItem("guestCart");
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  // Handle OTP digit input
  const handleOtpChange = (index, value) => {
    // Only allow numbers
    if (!/^\d*$/.test(value)) return;
    
    const newOtpDigits = [...otpDigits];
    newOtpDigits[index] = value;
    setOtpDigits(newOtpDigits);
    
    // Update the formData.otp with the complete OTP
    const otpValue = newOtpDigits.join('');
    setFormData(prev => ({ ...prev, otp: otpValue }));
    
    // Auto-focus next input if value is entered
    if (value && index < 5) {
      otpInputRefs.current[index + 1].focus();
    }
  };

  // Handle backspace in OTP inputs
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      // Move to previous input on backspace if current is empty
      otpInputRefs.current[index - 1].focus();
    }
  };

  // Handle paste event for OTP
  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    const pastedDigits = pastedData.slice(0, 6).split('');
    
    if (/^\d+$/.test(pastedData)) {
      const newOtpDigits = [...otpDigits];
      
      pastedDigits.forEach((digit, i) => {
        if (i < 6) {
          newOtpDigits[i] = digit;
        }
      });
      
      setOtpDigits(newOtpDigits);
      setFormData(prev => ({ ...prev, otp: newOtpDigits.join('') }));
      
      // Focus the next empty input or the last one
      const nextEmptyIndex = newOtpDigits.findIndex(digit => digit === '');
      if (nextEmptyIndex !== -1 && nextEmptyIndex < 6) {
        otpInputRefs.current[nextEmptyIndex].focus();
      } else {
        otpInputRefs.current[5].focus();
      }
    }
  };

  const handleResendOtp = async () => {
    setResendLoading(true);
    try {
      const response = await resendOtp({ email: formData.email });
      setCountdown(60); // 60 seconds countdown
      setOtpDigits(Array(6).fill(""));
      setFormData(prev => ({ ...prev, otp: "" }));
      otpInputRefs.current[0].focus();
      toast.success("OTP resent successfully");
    } catch (error) {
      console.error("Resend OTP error:", error);
      if (error.response && error.response.data) {
        toast.error(
          error.response.data.message ||
            "Failed to resend OTP. Please try again."
        );
      } else {
        toast.error("Failed to resend OTP. Please try again.");
      }
    } finally {
      setResendLoading(false);
    }
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email) {
      toast.error("Email or phone number is required");
      return;
    }

    if (!formData.password) {
      toast.error("Password is required");
      return;
    }

    if (otpSent && !formData.otp) {
      toast.error("OTP is required");
      return;
    }

    setLoading(true);

    try {
      let response;

      if (otpSent) {
        // Verify OTP
        response = await verifyOtp({
          email: formData.email,
          otp: formData.otp,
        });
        console.log("OTP verification response:", response);
      } else {
        // Initial login request
        response = await userLogin(formData);
        console.log("Login response:", response);

        // Handle 206 status (OTP required)
        if (response.status === 206 && response.data.requiresOtp) {
          setOtpSent(true);
          setCountdown(60);
          toast.success("OTP sent to your email");
          setLoading(false);
          return;
        }
      }

      if (response.status === 200) {
        toast.success("Login successful!", {
          description: "You are now being redirected...",
        });

        let userData;
        if (otpSent) {
          userData = response.data.data;
        } else {
          userData = response.data.data.data;
        }
        setUser(userData);

        const isBuyNow = location.state?.from?.isBuyNow;
        const productData = location.state?.productData;

        if (isBuyNow && productData) {
          // Add the buy now item to the user's cart
          const payload = {
            productVariantId: productData.productVariantId,
            quantity: productData.quantity.toString(),
            optionType: productData.optionType,
            optionId: productData.optionId,
          };

          await addItemToCart(payload);

          const response = await fetchCartByCustomer();
          setCartData(response.data.data);
          setCartCount(response.data.data?.cartSummery?.cartItemsCount || 0);

          // Clear any existing guest cart
          localStorage.removeItem("guestCart");

          // Redirect to checkout
          navigate("/checkout", { replace: true });
        } else {
          const migrationSuccess = await migrateGuestCart();
          if (migrationSuccess) {
            localStorage.removeItem("guestCart");
          }
          setTimeout(() => {
            if (from === "/checkout") {
              navigate("/checkout", { replace: true });
            } else {
              navigate(from, { replace: true });
            }
          }, 2000);
        }
      } else if (response.status === 401) {
        toast.error("Invalid email or password. Please try again.");
      } else {
        toast.error(response.data.message || "Login failed. Please try again.");
      }
    } catch (err) {
      console.log("Login error:", err);

      if (
        err.response &&
        err.response.status === 206 &&
        err.response.data.requiresOtp
      ) {
        setOtpSent(true);
        setCountdown(60);
        toast.success("OTP sent to your email");
        setLoading(false);
        return;
      }

      if (err.response && err.response.data) {
        toast.error(
          err.response.data.message || "Login failed. Please try again."
        );
      } else {
        toast.error("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const goBackToLogin = () => {
    setOtpSent(false);
    setFormData((prev) => ({ ...prev, otp: "" }));
    setOtpDigits(Array(6).fill(""));
  };

  return (
    <div className="relative 2xl:container mx-auto">
      <Link to="/" className="absolute top-6 md:top-6 left-4 md:left-6 z-10">
        <img
          src="/jupi_logos.webp"
          loading="lazy"
          alt="Jupi Logo"
          className="h-8 sm:h-10"
        />
      </Link>

      <div className="min-h-screen text-xs xl:text-sm flex flex-col lg:flex-row justify-center lg:justify-between gap-10">
        <div className="w-full lg:w-1/2 bg-white flex flex-col justify-center px-6 sm:px-10 md:px-20 py-20 lg:py-0">
          <div className=" mx-auto w-full">
            {" "}
            {otpSent && (
              <button
                onClick={goBackToLogin}
                className="flex items-center text-gray-600 mb-4 hover:text-brown"
              >
                <FaArrowLeft className="mr-2" />
                Back to Login
              </button>
            )}
            <h1 className="text-2xl font-medium mb-6">
              {" "}
              {otpSent ? "Verify OTP" : "Login"}
            </h1>
            <form className="space-y-4 sm:space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block  font-medium text-gray-700 mb-1">
                  Email Address or Phone
                </label>
                <input
                  type="text"
                  name="email"
                  placeholder="Email or Phone Number"
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#ce967e]"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={otpSent}
                />
              </div>

              {!otpSent && (
                <>
                  <div>
                    <label className="block font-medium text-gray-700 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Enter your password"
                        className="w-full px-4 py-2 border border-gray-300 rounded pr-10 focus:outline-none focus:ring-1 focus:ring-[#ce967e]"
                        value={formData.password}
                        onChange={handleChange}
                      />
                      <span
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 cursor-pointer"
                        onClick={togglePasswordVisibility}
                      >
                        {showPassword ? (
                          <FaEyeSlash className="size-4 md:size-5" />
                        ) : (
                          <FaEye className="size-4 md:size-5" />
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end text-gray-600 items-center">
                    <Link to="/forgot-password" className="hover:underline">
                      Forgot Password?
                    </Link>
                  </div>
                </>
              )}

               {otpSent && (
                <div>
                  <label className="block font-medium text-gray-700 mb-1">
                    Enter 6-digit OTP
                  </label>
                  <div className="flex space-x-2 justify-between mb-2">
                    {Array.from({ length: 6 }).map((_, index) => (
                      <input
                        key={index}
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={1}
                        className="w-10 h-10 text-center border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-[#ce967e]"
                        value={otpDigits[index]}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        onPaste={handleOtpPaste}
                        ref={(el) => (otpInputRefs.current[index] = el)}
                      />
                    ))}
                  </div>
                  <div className="text-sm text-gray-600 mt-2">
                    OTP sent to your email. Valid for 10 minutes.
                  </div>
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={countdown > 0 || resendLoading}
                    className="text-brown hover:underline text-sm mt-2 disabled:opacity-50"
                  >
                    {resendLoading
                      ? "Sending..."
                      : countdown > 0
                      ? `Resend in ${countdown}s`
                      : "Resend OTP"}
                  </button>
                </div>
              )}

              <button
                type="submit"
                className={`${
                  loading ? "cursor-not-allowed" : "cp"
                } w-full bg-brown text-white font-medium py-2 rounded shadow transition disabled:opacity-70`}
                disabled={loading}
              >
                {loading ? <ButtonLoading /> : otpSent ? "Verify OTP" : "Login"}
              </button>

              {!otpSent && (
                <div className="text-center text-gray-600 mt-2">
                  Don't have an account?{" "}
                  <Link
                    to="/signup"
                    className="text-brown hover:underline font-medium"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="hidden lg:flex md:w-[350px] lg:w-[300px] xl:w-[450px] 2xl:w-[500px] bg-brown items-center relative">
          <div className="w-[110%] h-[85%] overflow-hidden rounded-lg absolute sm:-left-30 md:-left-40 lg:w-[140%] lg:-left-50 xl:w-[110%] xl:-left-50 2xl:w-[110%] 2xl:-left-60">
            <img
              src="/home/LoginBanner.webp"
              alt="Jewelry"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect } from 'react';
import { gsap } from 'https://cdn.skypack.dev/gsap';
import { Link } from 'react-router-dom';

const Success = () => {
  useEffect(() => {
    gsap.fromTo(
      '.success-container',
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }
    );
    gsap.fromTo(
      '.success-icon',
      { scale: 0 },
      { scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.3)', delay: 0.5 }
    );
    gsap.fromTo(
      '.success-text',
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, delay: 0.7, stagger: 0.2 }
    );
  }, []);

  return (
    <div className="min-h-[80vh] bg-gradient-to-b from-gray-100 to-white flex items-center justify-center px-8 py-4 p-0 sm:p-4">
      <div className="success-container max-w-md w-full bg-white rounded-2xl shadow-2xl p-4 sm:p-8 text-center ">
        <div className="success-icon w-16 sm:w-20 h-16 sm:h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
          <svg className="w-8 sm:w-12 h-8 sm:h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="success-text text-xl md:text-xl lg:text-xl xl:text-3xl font-bold text-gray-800 mb-4">Payment Successful!</h1>
        <p className="success-text text-xs md:text-sm lg:text-sm xl:text-base text-gray-600 mb-4 sm:mb-6">
          Thank you for your purchase at Jupi Diamonds. Your order has been confirmed and will be processed soon.
        </p>
        <p className="success-text text-xs md:text-sm lg:text-sm xl:text-base text-gray-600 mb-6  sm:mb-8">
          We've sent a confirmation email with your order details.
        </p>
        <Link
          to="/shop-all"
          className="success-text inline-block text-xs md:text-sm lg:text-sm xl:text-sm bg-brown text-white font-semibold py-2 sm:py-3 px-6 rounded-sm  transition-colors duration-300"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default Success;
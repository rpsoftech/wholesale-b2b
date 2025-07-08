import React, { useEffect } from 'react';
// import { gsap } from 'https://cdn.skypack.dev/gsap';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';

const Failed = () => {
  useEffect(() => {
    gsap.fromTo(
      '.failed-container',
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }
    );
    gsap.fromTo(
      '.failed-icon',
      { scale: 0 },
      { scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.3)', delay: 0.5 }
    );
    gsap.fromTo(
      '.failed-text',
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.8, delay: 0.7, stagger: 0.2 }
    );
  }, []);

  return (
    <div className="min-h-[80vh] bg-gradient-to-b from-gray-100 to-white flex items-center justify-center p-4">
      <div className="failed-container max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 text-center">
        <div className="failed-icon w-16 sm:w-20 h-16 sm:h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
          <svg className="w-8 sm:w-12 h-8 sm:h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h1 className="failed-text text-xl md:text-xl lg:text-xl xl:text-3xl font-bold text-gray-800 mb-4">Payment Failed</h1>
        <p className="failed-text  text-xs md:text-sm lg:text-sm xl:text-base text-gray-600 mb-4 sm:mb-6">
          We're sorry, but there was an issue processing your payment for Jupi Diamonds.
        </p>
        <p className="failed-text text-xs md:text-sm lg:text-sm xl:text-base text-gray-600 mb-6 sm:mb-8">
          Please try again or contact our support team for assistance.
        </p>
        <div className="space-x-4">
          <Link
            to="/checkout"
            className="failed-text inline-block text-xs md:text-sm lg:text-sm xl:text-sm bg-brown text-white font-semibold py-2 sm:py-3 px-6 rounded-sm hover:bg-brown transition-colors duration-300"
          >
            Try Again
          </Link>
          <Link
            to="/contact-us"
            className="failed-text inline-block text-xs md:text-sm lg:text-sm xl:text-sm bg-gray-200 text-gray-800 font-semibold py-2 sm:py-3 px-6 rounded-sm hover:bg-gray-300 transition-colors duration-300"
          >
            Contact Support
          </Link>
        </div>
      </div>
    </div>
  );
};


export default Failed
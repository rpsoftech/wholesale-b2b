import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { Helmet } from 'react-helmet';

const AdminNotFound = () => {
  const navigate = useNavigate();
  const pageRef = useRef();
  const buttonRef = useRef();
  const textRef = useRef();
  const digitRefs = [useRef(), useRef(), useRef()];

  useEffect(() => {
    // Page entrance animation
    const tl = gsap.timeline();
    tl.from(pageRef.current, {
      opacity: 0,
      duration: 0.6,
      ease: 'power2.out'
    })
    .from(digitRefs.map(ref => ref.current), {
      y: 40,
      opacity: 0,
      stagger: 0.1,
      duration: 0.5,
      ease: 'back.out(1.7)'
    }, 0.2)
    .from(textRef.current.children, {
      y: 20,
      opacity: 0,
      stagger: 0.1,
      duration: 0.4,
      ease: 'power2.out'
    }, 0.4);

    // Button hover animation
    const button = buttonRef.current;
    const hoverTl = gsap.timeline({ paused: true });

    hoverTl.to(button, {
      scale: 1.05,
      backgroundColor: "#333333",
      duration: 0.2,
      ease: 'power2.out'
    });

    button.addEventListener('mouseenter', () => hoverTl.play());
    button.addEventListener('mouseleave', () => hoverTl.reverse());

    return () => {
      button.removeEventListener('mouseenter', () => hoverTl.play());
      button.removeEventListener('mouseleave', () => hoverTl.reverse());
    };
  }, []);

  const handleGoBack = () => {
    // Button click animation
    gsap.to(buttonRef.current, {
      scale: 0.95,
      duration: 0.1,
      yoyo: true,
      repeat: 1,
      onComplete: () => {
        // Exit animation before navigating back
        gsap.to(pageRef.current, {
          opacity: 0,
          y: -20,
          duration: 0.3,
          onComplete: () => navigate(-1)
        });
      }
    });
  };

  return (
    <div 
      ref={pageRef}
      className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#F1F7FA] to-[#5da4c3] p-4"
    >
      <Helmet>
        <title>Admin Page Not Found</title>
      </Helmet>
      
      <div className="text-center max-w-md mx-auto">
        <div className="mb-5 sm:mb-10">
          <div className="flex justify-center items-end mb-6">
            <span ref={digitRefs[0]} className="text-6xl lg:text-8xl xl:text-9xl font-bold text-gray-600 leading-none">4</span>
            <span ref={digitRefs[1]} className="text-6xl lg:text-8xl xl:text-9xl font-bold text-gray-700 leading-none">0</span>
            <span ref={digitRefs[2]} className="text-6xl lg:text-8xl xl:text-9xl font-bold text-gray-600 leading-none">4</span>
          </div>
          
          <div ref={textRef} className="space-y-3">
            <h2 className="text-2xl lg:text-xl xl:text-3xl font-bold text-black mb-2">Admin Page Not Found</h2>
            <div className="h-px bg-gradient-to-r from-transparent via-gray-600 to-transparent w-3/4 mx-auto"></div>
            <p className="text-gray-600 text-sm lg:text-sm xl:text-md">
              The requested admin page doesn't exist or requires special permissions.
            </p>
          </div>
        </div>
        
        <button
          ref={buttonRef}
          onClick={handleGoBack}
          className="px-8 py-3.5 cp bg-gray-800 text-xs sm:text-sm lg:text-xs xl:text-sm text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-gray-900 font-medium tracking-wide"
        >
          Return to Dashboard
        </button>
        
        <div className="mt-6 sm:mt-12 text-gray-500 text-xs sm:text-sm">
          <p>Need help? Contact your system administrator.</p>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div 
            key={i}
            className="absolute border border-gray-800 rounded-full"
            style={{
              width: `${Math.random() * 200 + 100}px`,
              height: `${Math.random() * 200 + 100}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              opacity: 0.15
            }}
          ></div>
        ))}
      </div>
    </div>
  );
};

export default AdminNotFound;
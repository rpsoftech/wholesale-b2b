import { useEffect, useRef, useState } from "react";
import { IoStarSharp } from "react-icons/io5";

const testimonials = [
  {
    name: "Pranika",
    title: "Fashion Designer, India",
    image: "/home/Test1.png",
    quote:
      "There are many websites which sells same things as they do but where these people have the upper hand is the quality of product and service they provide.",
  },
  {
    name: "Pranika",
    title: "Fashion Designer, India",
    image: "/home/Test2.png",
    quote:
      "There are many websites which sells same things as they do but where these people have the upper hand is the quality of product and service they provide.",
  },
  {
    name: "Pranika",
    title: "Fashion Designer, India",
    image: "/home/Test3.png",
    quote:
      "There are many websites which sells same things as they do but where these people have the upper hand is the quality of product and service they provide.",
  },
];

export default function TestimonialCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const carouselRef = useRef();
  const itemRef = useRef();
  const [transitionEnabled, setTransitionEnabled] = useState(true);

  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);

  const infiniteTestimonials = [...testimonials, ...testimonials, ...testimonials];
  const totalItems = infiniteTestimonials.length;
  const actualItems = testimonials.length;

  const getItemWidth = () => {
    if (itemRef.current) {
      return window.innerWidth < 640 
        ? window.innerWidth * 0.8 // 80% of screen width on mobile
        : itemRef.current.offsetWidth + 24; // 24px is your gap-6 (1.5rem)
    }
    return window.innerWidth < 640 ? 300 : 360 + 24; // default widths
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (!isPaused) {
        setCurrentIndex(prev => {
          const newIndex = prev + 1;
          if (newIndex >= totalItems - actualItems) {
            setTimeout(() => {
              setTransitionEnabled(false);
              setCurrentIndex(actualItems);
            }, 700);
          }
          return newIndex;
        });
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isPaused, actualItems, totalItems]);

  useEffect(() => {
    if (!transitionEnabled) {
      setTimeout(() => setTransitionEnabled(true), 50);
    }
  }, [transitionEnabled]);

  const getTransformValue = () => {
    const itemWidth = getItemWidth();
    return `translateX(-${currentIndex * itemWidth}px)`;
  };

  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX);
    setIsPaused(true);
  };

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 50) {
      // swipe left
      setCurrentIndex(prev => {
        const newIndex = prev + 1;
        if (newIndex >= totalItems - actualItems) {
          setTimeout(() => {
            setTransitionEnabled(false);
            setCurrentIndex(actualItems);
          }, 700);
        }
        return newIndex;
      });
    }

    if (touchStart - touchEnd < -50) {
      // swipe right
      setCurrentIndex(prev => {
        const newIndex = prev - 1;
        if (newIndex <= 0) {
          setTimeout(() => {
            setTransitionEnabled(false);
            setCurrentIndex(actualItems);
          }, 700);
        }
        return newIndex;
      });
    }
    
    setTimeout(() => setIsPaused(false), 3000);
  };

  return (
    <div className="bg-[#f9f5f3] py-6 sm:py-12">
      <h2 className="text-2xl sm:text-3xl font-normal text-black text-center mb-10">
        What Our Client Says
      </h2>
      <div 
        className="overflow-hidden px-4 sm:px-6 lg:px-20"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex gap-6 transition-transform duration-700 ease-in-out"
          ref={carouselRef}
          style={{
            transform: getTransformValue(),
            width: `${totalItems * getItemWidth()}px`,
            transition: transitionEnabled ? 'transform 700ms ease-in-out' : 'none',
          }}
        >
          {infiniteTestimonials.map((testimonial, index) => (
            <div
              key={index}
              ref={index === 0 ? itemRef : null}
              className="bg-white shadow-md rounded p-6 w-[80vw] sm:w-[360px] md:w-[440px] flex-shrink-0 relative"
            >
              <div className="flex text-[#c27b61] mb-4">
                {Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <IoStarSharp key={i} className="w-5 h-5 fill-current" />
                  ))}
              </div>

              <p className="text-lg font-normal mb-4">
                Truly amazing services and quality
              </p>
              <div className="max-w-xs">
                <p className="text-[#868686] text-sm mb-6">
                  {testimonial.quote}
                </p>
              </div>
              <div className="flex items-center gap-3 mt-auto">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="w-14 h-14 rounded-full object-fill"
                />
                <div>
                  <p className="font-normal text-lg text-black">
                    {testimonial.name}
                  </p>
                  <p className="text-gray-400 text-sm">{testimonial.title}</p>
                </div>
              </div>

              <div className="absolute top-4 right-4">
                <img
                  src="/home/Quote.png"
                  alt="Quote Icon"
                  className="size-12"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
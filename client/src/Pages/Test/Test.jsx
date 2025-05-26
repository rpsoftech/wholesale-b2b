import React from "react";
import { Skeleton } from "../../components/ui/skeleton";
import { motion } from "framer-motion";


const Test = () => {
  return (
    <>
      {" "}
      <div className=" mx-auto  p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="flex justify-center items-center min-h-[500px] "
        >
          <div className="dot-spinner">
            <div className="dot-spinner__dot"></div>
            <div className="dot-spinner__dot"></div>
            <div className="dot-spinner__dot"></div>
            <div className="dot-spinner__dot"></div>
            <div className="dot-spinner__dot"></div>
            <div className="dot-spinner__dot"></div>
            <div className="dot-spinner__dot"></div>
            <div className="dot-spinner__dot"></div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default Test;

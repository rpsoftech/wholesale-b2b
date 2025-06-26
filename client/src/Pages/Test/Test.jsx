import React from "react";
import { Skeleton } from "../../components/ui/skeleton";
import { motion } from "framer-motion";

const Test = () => {
  return (
    <>
      <div className="relative w-full h-[600px] bg-gray-400 overflow-hidden">
        <Skeleton className="absolute inset-0 w-full h-full" />

        <div className="relative z-10 flex flex-col justify-center h-full px-8 max-w-7xl mx-auto text-left space-y-6">
          <div className="space-y-2">
            <Skeleton className="h-10 w-3/4 md:w-1/2 rounded" />
            <Skeleton className="h-10 w-2/3 md:w-1/3 rounded" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-4 w-3/4 md:w-2/3" />
            <Skeleton className="h-4 w-2/3 md:w-1/2" />
            <Skeleton className="h-4 w-1/2 md:w-1/3" />
          </div>

          <Skeleton className="h-10 w-40 rounded-full mt-4" />
        </div>
      </div>
    </>
  );
};

export default Test;

import React from "react";
import { Skeleton } from "../../components/ui/skeleton";
import { motion } from "framer-motion";

const Test = () => {
  return (
    <>
      {" "}
      <>
                   <div className="cardBG rounded-3xl shadow-md p-5 w-full relative">
                     <div className="absolute top-3 right-3 flex gap-2">
                       <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                       <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                     </div>
                     <Skeleton className="h-6 w-1/3 mb-2" />
                     {/* <div className="mb-3">
                       <Skeleton className="h-4 w-full" />
                       <Skeleton className="h-4 w-3/4 mt-1" />
                     </div> */}
                     <div>
                       <Skeleton className="h-4 w-1/4 mb-1" />
                       <div className="flex flex-wrap gap-2">
                         <Skeleton className="h-6 w-20 rounded-full" />
                         <Skeleton className="h-6 w-20 rounded-full" />
                         <Skeleton className="h-6 w-20 rounded-full" />
                       </div>
                     </div>
                   </div>
     
                   <div className="cardBG rounded-3xl shadow-md p-5 w-full relative">
                     <div className="absolute top-3 right-3 flex gap-2">
                       <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                       <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                     </div>
                     <Skeleton className="h-6 w-1/3 mb-2" />
                     {/* <div className="mb-3">
                       <Skeleton className="h-4 w-full" />
                       <Skeleton className="h-4 w-4/5 mt-1" />
                     </div> */}
                     <div>
                       <Skeleton className="h-4 w-1/4 mb-1" />
                       <div className="flex flex-wrap gap-2">
                         <Skeleton className="h-6 w-24 rounded-full" />
                         <Skeleton className="h-6 w-24 rounded-full" />
                       </div>
                     </div>
                   </div>
     
                   <div className="cardBG rounded-3xl shadow-md p-5 w-full relative">
                     <div className="absolute top-3 right-3 flex gap-2">
                       <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                       <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                     </div>
                     <Skeleton className="h-7 w-1/3 mb-2" />
                     {/* <div className="mb-3">
                       <Skeleton className="h-4 w-full" />
                       <Skeleton className="h-4 w-2/3 mt-1" />
                     </div> */}
                     <div>
                       <Skeleton className="h-4 w-1/4 mb-1" />
                       <div className="flex flex-wrap gap-2">
                         <Skeleton className="h-6 w-24 rounded-full" />
                       </div>
                     </div>
                   </div>
                 </>
    </>
  );
};

export default Test;

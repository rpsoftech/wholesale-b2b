import React from "react";
import { Skeleton } from "../../components/ui/skeleton";

const Test = () => {
  return (
    <>
      {" "}
      <div className="bg-black shadow-md border p-4 mb-6">
        <div className="flex justify-between items-start">
          <div className="w-full">
            <Skeleton className="h-4 w-40 mb-2" />
            <Skeleton className="h-4 w-48 mb-2" />
            <Skeleton className="h-4 w-52 mb-2" />
            <Skeleton className="h-4 w-52 mt-2" />
            <Skeleton className="h-4 w-56 mt-4" />
          </div>
          <Skeleton className="h-6 w-16 rounded" />
        </div>

        <div className="flex border-t mt-4 pt-3 text-sm">
          <Skeleton className="h-9 w-1/2" />
          <Skeleton className="h-9 w-px mx-1" />
          <Skeleton className="h-9 w-1/2" />
        </div>
      </div>
    </>
  );
};

export default Test;

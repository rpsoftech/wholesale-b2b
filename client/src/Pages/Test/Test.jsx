import React from "react";
import { Skeleton } from "../../components/ui/skeleton";
import { motion } from "framer-motion";
import Success from "../../components/common/Succes/Success";
import Failed from "../../components/common/Failed/Failed";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

const Test = () => {
  return (
    <>
      <div className="mx-auto py-4 xl:p-4 border-b border-orange-100">
        <h2 className="text-lg font-semibold mb-4">Ratings & Reviews</h2>

        {[...Array(2)].map((_, i) => (
          <div key={i} className="bg-white rounded border-b border-brown mb-4">
            <div className="flex justify-between p-4 bg-[#F1EEEE] items-center mb-2">
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-full" />
                <Skeleton className="h-4 w-[120px]" />
              </div>
              <div className="space-y-1">
                <Skeleton className="h-3 w-[80px]" />
                <Skeleton className="h-3 w-[60px]" />
              </div>
            </div>

            <div className="p-4 flex flex-col xl:flex-row justify-between items-start gap-4">
              <div className="max-w-4xl w-full space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="w-4 h-4 rounded-full" />
                    ))}
                  </div>
                  <Skeleton className="h-4 w-[150px]" />
                </div>

                <div className="space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </div>
              </div>

              <div className="w-full xl:w-auto">
                <Skeleton className="h-4 w-[120px] mb-2" />
                <div className="flex flex-wrap gap-2">
                  {[...Array(2)].map((_, i) => (
                    <Skeleton key={i} className="w-20 h-20 rounded" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default Test;

import React from "react";
import { Skeleton } from "../../components/ui/skeleton";
import { motion } from "framer-motion";
import Success from "../../components/common/Succes/Success";
import Failed from "../../components/common/Failed/Failed";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";

const Test = () => {
  return (
    <>
      <div >
        <div className="container mx-auto py-8 text-center max-w-7xl">
          <Card className={"shadow-none border-none"}>
            <CardHeader>
              <CardTitle className="text-3xl font-bold">
                <Skeleton className="h-9 w-[300px]" />
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-8">
              {/* Introduction Section */}
              <section className="space-y-4">
                <Skeleton className="h-6 w-full max-w-[500px]" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full max-w-[400px]" />
                </div>
              </section>

              {/* Privacy Policy Section */}
              <section className="space-y-4">
                <h2 className="text-2xl font-semibold">
                  <Skeleton className="h-7 w-[200px]" />
                </h2>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full max-w-[600px]" />
                  <Skeleton className="h-4 w-full max-w-[550px]" />
                </div>
              </section>

              {/* Use Of This Site Section */}
              <section className="space-y-4">
                <h2 className="text-2xl font-semibold">
                  <Skeleton className="h-7 w-[200px]" />
                </h2>
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full max-w-[650px]" />
                  <div className="pl-4 space-y-2">
                    <Skeleton className="h-4 w-full max-w-[500px]" />
                    <Skeleton className="h-4 w-full max-w-[550px]" />
                    <Skeleton className="h-4 w-full max-w-[450px]" />
                    <Skeleton className="h-4 w-full max-w-[600px]" />
                    <Skeleton className="h-4 w-full max-w-[400px]" />
                    <Skeleton className="h-4 w-full max-w-[500px]" />
                  </div>
                  <Skeleton className="h-4 w-full max-w-[600px]" />
                  <Skeleton className="h-4 w-full max-w-[550px]" />
                </div>
              </section>

              {/* Account Section */}
              <section className="space-y-4">
                <h2 className="text-2xl font-semibold">
                  <Skeleton className="h-7 w-[120px]" />
                </h2>
                <div className="space-y-3">
                  <Skeleton className="h-4 w-full max-w-[700px]" />
                  <Skeleton className="h-4 w-full max-w-[650px]" />
                  <Skeleton className="h-4 w-full max-w-[600px]" />
                  <Skeleton className="h-4 w-full max-w-[550px]" />
                  <Skeleton className="h-4 w-full max-w-[500px]" />
                </div>
              </section>

              {/* User Content Section */}
              <section className="space-y-4">
                <h2 className="text-2xl font-semibold">
                  <Skeleton className="h-7 w-[150px]" />
                </h2>
                <div className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </section>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default Test;

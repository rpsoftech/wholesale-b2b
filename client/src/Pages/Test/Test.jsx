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
     {/* <Success/> */}
     <Failed />
    </>
  );
};

export default Test;

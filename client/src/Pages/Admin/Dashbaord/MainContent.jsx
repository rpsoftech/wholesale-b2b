import React from "react";
import DashboardStats from "./DashboardStats";
import OrderStatusCards from "./OrderStatusCards";
import RecentOrdersTable from "./RecentOrdersTable";
import ProductInsights from "./ProductInsights";
import RecentCustomerOrderRequest from "./RecentCustomerOrderRequest";
import LowStockProduct from "./LowStockProduct";
import SalesReport from "./SalesReport";

const MainContent = () => {
  return (
    <>
      <DashboardStats />
      <OrderStatusCards />
      <RecentOrdersTable />
      <ProductInsights />
      <RecentCustomerOrderRequest />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-10 mt-8 mb-6">
        <SalesReport />
        <LowStockProduct />
      </div>
    </>
  );
};

export default MainContent;

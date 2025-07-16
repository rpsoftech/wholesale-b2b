import React, { useEffect, useState } from "react";
import DashboardStats from "./DashboardStats";
import OrderStatusCards from "./OrderStatusCards";
import RecentOrdersTable from "./RecentOrdersTable";
import ProductInsights from "./ProductInsights";
import LowStockProduct from "./LowStockProduct";
import SalesReport from "./SalesReport";
import { fetchDashboardCount } from "../../../api/Admin/DashboardApi";
import useFiltration from "../../../Hooks/useFilteration";

const MainContent = () => {
  const {
    clearFilters,
    filters,
    handleFilterChangeHook,
    handlePaginationChange,
    debouncedSearch,
  } = useFiltration();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetchDashboardCount({
        search: debouncedSearch,
      });
      setData(response.data.data);

      console.log("response", response.data.data);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [debouncedSearch]);

  return (
    <>
      <DashboardStats
        earnings={data?.earning}
        orders={data?.totalOrderItems}
        customers={data?.customer}
        product={data?.product}
        loading={loading}
      />
      <OrderStatusCards
        loading={loading}
        pendingOrder={data?.pendingOrder}
        refundedOrder={data?.refundedOrder}
        completedOrder={data?.completedOrder}
        cancelledOrder={data?.cancelledOrder}
        confirmOrder={data?.confirmOrder}
        shippedOrder={data?.shippedOrder}
      />
      <RecentOrdersTable loading={loading} data={data?.recentOrder} />
      {/* <ProductInsights /> */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-10 mt-8 mb-6">
        <SalesReport sales={data?.monthlySalesReport} />
        <LowStockProduct lowStock={data?.lowStock} />
      </div>
    </>
  );
};

export default MainContent;

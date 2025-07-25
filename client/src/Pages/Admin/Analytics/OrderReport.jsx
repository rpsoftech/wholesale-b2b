import { useState } from "react";
import { Button } from "../../../components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { useEffect } from "react";
import DataLoading from "../../../components/Loaders/DataLoading";
import { toast } from "sonner";
import PaginationComponent from "../../../components/PaginationComponent/PaginationComponent";
import useFiltration from "../../../Hooks/useFilteration";
import { fetchOrderReport } from "../../../api/Admin/ReportApi";

const OrderStatusEnum = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "RETURN_REQUESTED",
  "RETURN_APPROVED",
  "RETURNED",
  "REFUNDED",
];

const OrderReport = () => {
  const {
    clearFilters,
    filters,
    handleFilterChangeHook,
    handlePaginationChange,
    debouncedSearch,
  } = useFiltration({
    status: "PENDING",
  });
  const [order, setOrder] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({});

  const handleStatusChange = (status) => {
    handleFilterChangeHook({
      target: {
        name: "status",
        value: status,
      },
    });
  };
  useEffect(() => {
    if (!filters.status) {
      handleFilterChangeHook({
        target: {
          name: "status",
          value: "PENDING",
        },
      });
    }
  }, []);
  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const response = await fetchOrderReport({
        page: filters.page || 1,
        limit: 10,
        status: filters.status,
      });
      setOrder(response?.data.data.items);
      setPagination(response?.data.data.pagination);
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(filters.page);
  }, [filters.page, filters.limit, filters.status]);

  const handlePageChange = (page) => {
    handlePaginationChange(page);
    fetchData(page);
  };

  const clearStatusFilter = () => {
    handleFilterChangeHook("status", "");
  };

  return (
    <div className="w-full ">
      <h2 className="text-lg sm:text-2xl font-semibold mb-4">
        Report & Analytics
      </h2>
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h4 className="text-lg font-semibold">Order Report</h4>
      </div>

      {/* Status Tabs */}
      <div className="mb-4 overflow-x-auto scrollbarWidthThinAdmin">
        <div className="flex space-x-2 pb-2">
          {OrderStatusEnum.map((status) => (
            <Button
              key={status}
              onClick={() => handleStatusChange(status)}
              className={`${
                filters.status === status ? "bg-Lime" : "bg-white "
              } whitespace-nowrap rounded-full  text-[13px] font-semibold text-black hover:bg-lime-200 `}
            >
              {status.split("_").join(" ")}
            </Button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border">
        <div className="relative mb-4">
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  "S.No.",
                  "Product",
                  "Jewellery Type",
                  "Price ",
                  "Quantity",
                  "Total Amount",
                  "Status", // Added Status column
                ].map((header) => (
                  <TableHead
                    key={header}
                    className="whitespace-nowrap text-center"
                  >
                    {header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-20 text-center">
                    <DataLoading />
                  </TableCell>
                </TableRow>
              ) : order?.length > 0 ? (
                order.map((item, index) => (
                  <TableRow key={item.id} className="text-center">
                    <TableCell className="min-w-[100px] truncate">
                      {(pagination.currentPage - 1) * pagination.skip +
                        index +
                        1}
                      .
                    </TableCell>

                    <TableCell className="min-w-[120px] text-left">
                      {item.productName || "N/A"}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.jewelryType || "N/A"}
                    </TableCell>

                    <TableCell>₹{item.priceAtPurchase}</TableCell>
                    <TableCell className="min-w-[120px]">
                      {item.quantity || 0}
                    </TableCell>

                    <TableCell className="min-w-[140px]">
                      ₹{item.total || 0}
                    </TableCell>

                    <TableCell className="min-w-[140px]">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          item.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-800"
                            : item.status === "CONFIRMED"
                            ? "bg-blue-100 text-blue-800"
                            : item.status === "SHIPPED"
                            ? "bg-purple-100 text-purple-800"
                            : item.status === "DELIVERED"
                            ? "bg-green-100 text-green-800"
                            : item.status === "CANCELLED"
                            ? "bg-red-100 text-red-800"
                            : item.status.includes("RETURN")
                            ? "bg-orange-100 text-orange-800"
                            : item.status === "REFUNDED"
                            ? "bg-gray-100 text-gray-800"
                            : ""
                        }`}
                      >
                        {item.status.split("_").join(" ")}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    <div className="flex justify-center items-center">
                      <span className="text-gray-500">No Data Available</span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="p-2 md:p-4 border-t">
          <PaginationComponent
            currentPage={Number(pagination.currentPage) || 1}
            totalPages={pagination.totalPages || 1}
            totalCount={pagination.totalCount || 0}
            onPageChange={handlePageChange}
          />
        </div>
      </div>
    </div>
  );
};

export default OrderReport;

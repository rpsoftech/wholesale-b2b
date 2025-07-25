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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { FiTrash2, FiEye, FiSearch, FiX } from "react-icons/fi";
import { FaStar } from "react-icons/fa6";
import { useEffect } from "react";
import DataLoading from "../../../components/Loaders/DataLoading";
import {
  approveReview,
  deleteReview,
  getAllReviews,
} from "../../../api/Admin/ReviewApi";
import { toast } from "sonner";
import { Switch } from "../../../components/ui/switch";
import { Badge } from "../../../components/ui/badge";
import { format } from "date-fns";
import { LucideImage } from "lucide-react";
import PaginationComponent from "../../../components/PaginationComponent/PaginationComponent";
import useFiltration from "../../../Hooks/useFilteration";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { fetchSalesReport } from "../../../api/Admin/ReportApi";

const SalesReport = () => {
  const {
    clearFilters,
    filters,
    handleFilterChangeHook,
    handlePaginationChange,
    debouncedSearch,
  } = useFiltration();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [pagination, setPagination] = useState({});

  const currentPage = pagination.page;
  const totalPages = Math.ceil(pagination.totalCount / pagination.limit);
  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const response = await fetchSalesReport({
        page: filters.page || 1,
        limit: 10,
       
      });
      setReviews(response);
      console.log("Sales Report Data:", response.data.data);
      
      setPagination(response.data.data.pagination);
    } catch (err) {
      console.log(err.message);
      toast.error("Failed to fetch reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(filters.page);
  }, [ filters.page, filters.limit]);

 

  const handlePageChange = (page) => {
    handlePaginationChange(page);
    fetchData(page);
  };

  return (
    <div className="w-full ">
      <h2 className="text-lg sm:text-2xl font-semibold mb-4">Report & Analytics</h2>
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h4 className="text-lg  font-semibold">Sales Report</h4>

        
      </div>

      <div className="rounded-xl border">
        <div className="relative mb-4">
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  "Image",
                  "Product",
                  "Rating",
                  "Customer",
                  "Verified",
                  // "Helpfull Count",
                  "Status",
                  "Date",
                  "Actions",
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
                  <TableCell colSpan={9} className="h-20 text-center">
                    <DataLoading />
                  </TableCell>
                </TableRow>
              ) : reviews?.length > 0 ? (
                reviews.map((item) => (
                  <TableRow key={item.id} className="text-center">
                    <TableCell className="min-w-[100px] truncate">
                      <div className="flex items-center    justify-center gap-2">
                        {item.images?.[0] ? (
                          <>
                            <div className="relative">
                              <img
                                src={item.images[0]}
                                alt="Review image"
                                loading="lazy"
                                className="size-14 rounded bg-gray-200 object-contain "
                              />
                              <span className="absolute bottom-0 right-0 bg-black text-white text-xs rounded px-1">
                                +{item.images.length - 1}
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className="size-14 rounded bg-gray-200 flex border border-dotted justify-center items-center">
                            <LucideImage className="size-5 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="min-w-[120px] text-left">
                      {item.productVariant?.productVariantTitle || "N/A"}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      <span className="border-2 flex items-center justify-center gap-4 border-gray-200 rounded-full px-0 py-1 text-sm text-center bg-white">
                        {item.rating || "N/A"} <FaStar />
                      </span>
                    </TableCell>
                    <TableCell className="min-w-[120px]">
                      {item.customer?.firstName
                        ? `${item.customer.firstName} ${
                            item.customer.lastName || ""
                          }`
                        : "N/A"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={item.isVerifiedBuyer ? "default" : "outline"}
                      >
                        {item.isVerifiedBuyer ? "Verified" : "Guest"}
                      </Badge>
                    </TableCell>
                    {/* <TableCell>{item.helpfulCount || 0}</TableCell> */}
                   
                    <TableCell className="min-w-[140px]">
                      {new Date(item.createdAt).toLocaleDateString("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-2">
                       
                        <Button
                          variant="edit"
                          size="sm"
                          onClick={() => handleDeleteClick(item.id)}
                          className="hover:bg-gray-100"
                        >
                          <FiTrash2 className="text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={9} className="h-24 text-center">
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
            currentPage={Number(pagination.page) || 1}
            totalPages={pagination.totalPages || 1}
            totalCount={pagination.totalCount || 0}
            onPageChange={handlePageChange}
          />
        </div>
      </div>

    
    </div>
  );
};

export default SalesReport;

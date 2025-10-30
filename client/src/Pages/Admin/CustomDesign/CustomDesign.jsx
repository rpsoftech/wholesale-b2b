import { useEffect, useState } from "react";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import Zoom from "react-medium-image-zoom";
import "react-medium-image-zoom/dist/styles.css";

import DataLoading from "../../../components/Loaders/DataLoading";
import { FiSearch, FiTrash2, FiX, FiEye } from "react-icons/fi";
import { toast } from "sonner";
import {
  deleteCustomDesign,
  getAllCustomDesigns,
  getCustomDesignById,
  updateCustomDesignStatus,
} from "../../../api/Admin/CustomDesignApi";
import useFiltration from "../../../Hooks/useFilteration";
import PaginationComponent from "../../../components/PaginationComponent/PaginationComponent";

const CustomDesign = () => {
  const {
    clearFilters,
    filters,
    handleFilterChangeHook,
    handlePaginationChange,
    debouncedSearch,
  } = useFiltration();

  const [loading, setLoading] = useState(false);
  const [customDesigns, setCustomDesigns] = useState([]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [designToDelete, setDesignToDelete] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedDesign, setSelectedDesign] = useState(null);
  const [pagination, setPagination] = useState({});

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await getAllCustomDesigns({
        page: filters.page || 1,
        limit: 10,
        search: debouncedSearch,
        status: filters.status || "",
      });

      setCustomDesigns(response.data.data.result || []);
      setPagination(response.data.data.pagination || {});
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [debouncedSearch, filters.page, filters.limit, filters.status]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await updateCustomDesignStatus(id, {
        status: newStatus,
      });
      if (response.status === 200) {
        toast.success("Status updated successfully !!");
        setCustomDesigns(
          customDesigns.map((item) =>
            item.id === id ? { ...item, status: newStatus } : item
          )
        );
      } else {
        toast.error(response.data.message || "Failed to update status");
      }
    } catch (error) {
      console.error("Status update error:", error);
      toast.error(error.response?.data?.message || "Failed to update status");
    }
  };

  const handleDeleteClick = (id) => {
    setDesignToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (designToDelete) {
      await handleDelete(designToDelete);
      setDeleteConfirmOpen(false);
      setDesignToDelete(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await deleteCustomDesign(id);
      if (response.status === 200) {
        toast.success("Custom design deleted successfully");
        fetchData();
      } else {
        toast.error(response.data.message || "Failed to delete custom design");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(
        error.response?.data?.message || "Failed to delete custom design"
      );
    }
  };

  const handleViewDetails = async (id) => {
    try {
      const response = await getCustomDesignById(id);
      if (response.status === 200) {
        setSelectedDesign(response.data.data);
        setDetailModalOpen(true);
      }
    } catch (error) {
      console.error("Fetch design details error:", error);
      toast.error("Failed to fetch design details");
    }
  };

  function ExpandableCell({ content, maxLength = 60 }) {
    const [expanded, setExpanded] = useState(false);

    const toggleExpand = () => {
      setExpanded(!expanded);
    };

    if (!content)
      return <TableCell className="min-w-[200px] text-left">-</TableCell>;

    const contentString = String(content);

    if (contentString.length <= maxLength || expanded) {
      return (
        <TableCell className="min-w-[200px] text-left">
          {contentString}
          {contentString.length > maxLength && (
            <button
              onClick={toggleExpand}
              className="text-blue-500 hover:text-blue-700 ml-2 text-sm"
            >
              Show Less
            </button>
          )}
        </TableCell>
      );
    }

    const truncatedContent = contentString.substring(0, maxLength) + "...";
    return (
      <TableCell className="min-w-[200px] text-left">
        {truncatedContent}
        <button
          onClick={toggleExpand}
          className="text-blue-500 hover:text-blue-700 ml-2 text-sm"
        >
          Show More
        </button>
      </TableCell>
    );
  }

  const handlePageChange = (page) => {
    handlePaginationChange(page, filters.pageSize);
  };

  const statusColors = {
    PENDING: "bg-yellow-100 text-yellow-800",
    REVIEWED: "bg-blue-100 text-blue-800",
    IN_PROGRESS: "bg-orange-100 text-orange-800",
    COMPLETED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
  };

  return (
    <div className="w-full">
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold">Custom Design Requests</h2>
       <div className="flex gap-2">
         <div className="w-auto  bg-white rounded-full">
          <Select
            onValueChange={(value) => {
              handleFilterChangeHook({
                target: {
                  name: "status",
                  value: value === "all" ? "" : value,
                },
              });
            }}
            value={filters.status || "all"}
          >
            <SelectTrigger className="w-full px-4 rounded-full font-medium">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="all">All Status </SelectItem>

              <SelectItem value="PENDING">Pending</SelectItem>

              <SelectItem value="REVIEWED">Reviewed</SelectItem>

              <SelectItem value="IN_PROGRESS">In Progress</SelectItem>

              <SelectItem value="COMPLETED">Completed</SelectItem>

              <SelectItem value="REJECTED">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="relative flex items-center w-full sm:max-w-[250px]">
          <div className="absolute left-3 text-gray-400">
            <FiSearch className="w-5 h-5" />
          </div>
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChangeHook}
            placeholder="Search ..."
            autoComplete="off"
            className="w-full py-2 pl-10 text-sm pr-10 text-gray-700 bg-white shadow-md rounded-full focus:outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500"
          />
          {filters.search && (
            <button
              onClick={clearFilters}
              className="absolute right-3 text-gray-400 hover:text-gray-600"
            >
              <FiX className="w-5 h-5" />
            </button>
          )}
        </div>
       </div>
      </div>

      <div className="rounded-xl border">
        <div className="relative mb-4">
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  "Name",
                  //   "Email",
                  //   "Phone",
                  "Jewelry Type",
                  "Budget",
                  "Design Specifics",
                  "Status",
                  "Created At",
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
              ) : customDesigns?.length > 0 ? (
                customDesigns.map((design) => (
                  <TableRow key={design.id} className="text-center">
                    <TableCell className="min-w-[120px] pl-6 text-left truncate">
                      <div className="flex flex-col">
                        <span className="font-semibold text-black">
                          {" "}
                          {design.name || "-"}
                        </span>
                        <span> {design.email || ""}</span>
                        <span> +{design.phone || ""}</span>
                      </div>
                    </TableCell>

                    <TableCell className="min-w-[120px]">
                      {design.jewelryType || "-"}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {design.budget ? `${design.budget}` : "-"}
                    </TableCell>
                    <ExpandableCell content={design.designSpecifics} />
                    <TableCell className="min-w-[80px]">
                      <Select
                        value={design.status}
                        onValueChange={(value) =>
                          handleStatusChange(design.id, value)
                        }
                      >
                        <SelectTrigger className="w-[140px] text-xs cp">
                          <SelectValue placeholder="Select status">
                            <span
                              className={`px-2 py-1 rounded-full text-xs ${
                                statusColors[design.status]
                              }`}
                            >
                              {design.status}
                            </span>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem className="!text-xs" value="PENDING">
                            PENDING
                          </SelectItem>
                          <SelectItem className="!text-xs" value="REVIEWED">
                            REVIEWED
                          </SelectItem>
                          <SelectItem className="!text-xs" value="IN_PROGRESS">
                            IN_PROGRESS
                          </SelectItem>
                          <SelectItem className="!text-xs" value="COMPLETED">
                            COMPLETED
                          </SelectItem>
                          <SelectItem className="!text-xs" value="REJECTED">
                            REJECTED
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="min-w-[120px]">
                      {new Date(design.createdAt).toLocaleDateString("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-[10px] md:text-sm px-2 rounded-sm hover:shadow-xl"
                          onClick={() => handleViewDetails(design.id)}
                        >
                          <FiEye />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="text-[10px] md:text-sm px-2 rounded-sm hover:shadow-xl"
                          onClick={() => handleDeleteClick(design.id)}
                        >
                          <FiTrash2 />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={9} className="h-24 text-center">
                    <div className="flex justify-center items-center">
                      <span className="text-gray-500">
                        No Custom Designs Available
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="p-2 md:p-4 border-t">
          <PaginationComponent
            currentPage={Number(pagination.currentPage || filters.page)}
            totalPages={Number(pagination.totalPages)}
            onPageChange={handlePageChange}
            pageSize={Number(filters.pageSize)}
          />
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this custom design request? This
              action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              className={"cp"}
              onClick={confirmDelete}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Design Details Dialog */}
      {/* Design Details Dialog */}
      <Dialog open={detailModalOpen} onOpenChange={setDetailModalOpen}>
        <DialogContent className="lg:min-w-3xl xl:min-w-4xl max-h-[90vh] overflow-y-auto scrollbarWidthThinAdmin p-0 bg-white">
          <DialogHeader className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <DialogTitle className="text-xl font-semibold text-gray-900">
              Custom Design Request Details
            </DialogTitle>
          </DialogHeader>

          {selectedDesign && (
            <div className="p-4 space-y-4 text-sm">
              {/* Header Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-100 rounded-lg border border-gray-200">
                <div className="text-center md:text-left">
                  <p className="text-sm font-medium text-gray-600">Status</p>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mt-1 ${
                      selectedDesign.status === "PENDING"
                        ? "bg-yellow-100 text-yellow-800"
                        : selectedDesign.status === "REVIEWED"
                        ? "bg-blue-100 text-blue-800"
                        : selectedDesign.status === "IN_PROGRESS"
                        ? "bg-orange-100 text-orange-800"
                        : selectedDesign.status === "COMPLETED"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {selectedDesign.status?.replace("_", " ")}
                  </span>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-sm font-medium text-gray-600">Budget</p>
                  <p className="text-lg font-semibold text-gray-900 mt-1">
                    {selectedDesign.budget
                      ? `${selectedDesign.budget}`
                      : "Not specified"}
                  </p>
                </div>
                <div className="text-center md:text-left">
                  <p className="text-sm font-medium text-gray-600">Submitted</p>
                  <p className="text-sm text-gray-900 mt-1">
                    {new Date(selectedDesign.createdAt).toLocaleDateString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                  </p>
                </div>
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column */}
                <div className="space-y-8">
                  {/* Personal Information */}
                  <div className="border border-gray-200 rounded-lg">
                    <div className="px-4 py-3 bg-gray-100 border-b border-gray-200">
                      <h3 className="font-semibold text-gray-900">
                        Personal Information
                      </h3>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Name
                          </label>
                          <p className="text-gray-900">
                            {selectedDesign.name || "Not provided"}
                          </p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                          </label>
                          <p className="text-gray-900">
                            {selectedDesign.email || "Not provided"}
                          </p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Phone
                          </label>
                          <p className="text-gray-900">
                            {selectedDesign.phone || "Not provided"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Jewelry Details */}
                  <div className="border border-gray-200 rounded-lg">
                    <div className="px-4 py-3 bg-gray-100 border-b border-gray-200">
                      <h3 className="font-semibold text-gray-900">
                        Jewelry Details
                      </h3>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Jewelry Type
                          </label>
                          <p className="text-gray-900">
                            {selectedDesign.jewelryType || "Not specified"}
                          </p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Custom Jewelry
                          </label>
                          <p className="text-gray-900">
                            {selectedDesign.customJewelry || "Not specified"}
                          </p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Ring Size
                          </label>
                          <p className="text-gray-900">
                            {selectedDesign.ringSize || "Not specified"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Budget & Timeline */}
                  <div className="border border-gray-200 rounded-lg">
                    <div className="px-4 py-3 bg-gray-100 border-b border-gray-200">
                      <h3 className="font-semibold text-gray-900">
                        Budget & Timeline
                      </h3>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Budget
                          </label>
                          <p className="text-lg font-semibold text-gray-900">
                            {selectedDesign.budget
                              ? `${selectedDesign.budget}`
                              : "Not specified"}
                          </p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Estimated Time
                          </label>
                          <p className="text-gray-900">
                            {selectedDesign.estimatedTime || "Not specified"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                  {/* Specifications */}
                  <div className="border border-gray-200 rounded-lg">
                    <div className="px-4 py-3 bg-gray-100 border-b border-gray-200">
                      <h3 className="font-semibold text-gray-900">
                        Specifications
                      </h3>
                    </div>
                    <div className="p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Diamond Specifications */}
                        <div className="space-y-4">
                          <h4 className="font-medium text-gray-900 text-sm uppercase tracking-wide">
                            Diamond
                          </h4>
                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">
                              Shape
                            </label>
                            <p className="text-gray-900">
                              {selectedDesign.diamondShape || "-"}
                            </p>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">
                              Carat Weight
                            </label>
                            <p className="text-gray-900">
                              {selectedDesign.diamondCaratWeight || "-"}
                            </p>
                          </div>
                        </div>

                        {/* Metal Specifications */}
                        <div className="space-y-4">
                          <h4 className="font-medium text-gray-900 text-sm uppercase tracking-wide">
                            Metal
                          </h4>
                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">
                              Type
                            </label>
                            <p className="text-gray-900">
                              {selectedDesign.metalType || "-"}
                            </p>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">
                              Color
                            </label>
                            <p className="text-gray-900">
                              {selectedDesign.metalColor || "-"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Design Specifics */}
                  <div className="border border-gray-200 rounded-lg">
                    <div className="px-4 py-3 bg-gray-100 border-b border-gray-200">
                      <h3 className="font-semibold text-gray-900">
                        Design Specifics
                      </h3>
                    </div>
                    <div className="p-4 space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Specific Requirements
                        </label>
                        <div className="bg-gray-50 rounded-lg p-3 min-h-[60px]">
                          <p className="text-gray-900 whitespace-pre-wrap text-sm">
                            {selectedDesign.specifics ||
                              "No specific requirements provided"}
                          </p>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Design Details
                        </label>
                        <div className="bg-gray-50 rounded-lg p-3 min-h-[60px]">
                          <p className="text-gray-900 whitespace-pre-wrap text-sm">
                            {selectedDesign.designSpecifics ||
                              "No design details provided"}
                          </p>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Expectations
                        </label>
                        <div className="bg-gray-50 rounded-lg p-3 min-h-[60px]">
                          <p className="text-gray-900 whitespace-pre-wrap text-sm">
                            {selectedDesign.expectations ||
                              "No expectations provided"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Product Reference */}
                  {selectedDesign.isProductRelated && (
                    <div className="border border-gray-200 rounded-lg">
                      <div className="px-4 py-3 bg-gray-100 border-b border-gray-200">
                        <h3 className="font-semibold text-gray-900">
                          Product Reference
                        </h3>
                      </div>
                      <div className="p-4 space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Product Name
                          </label>
                          <p className="text-gray-900">
                            {selectedDesign.nameOfProduct || "Not specified"}
                          </p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Design Changes
                          </label>
                          <div className="bg-gray-50 rounded-lg p-3 min-h-[60px]">
                            <p className="text-gray-900 whitespace-pre-wrap text-sm">
                              {selectedDesign.designChanges ||
                                "No design changes specified"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* File Attachments */}
              {selectedDesign.fileUrls &&
                selectedDesign.fileUrls.length > 0 && (
                  <div className="border border-gray-200 rounded-lg">
                    <div className="px-4 py-3 bg-gray-100 border-b border-gray-200">
                      <h3 className="font-semibold text-gray-900">
                        Attached Files ({selectedDesign.fileUrls.length})
                      </h3>
                    </div>
                    <div className="p-4">
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {selectedDesign.fileUrls.map((url, index) => (
                          <Zoom key={index} className="group relative">
                            <div className="aspect-square rounded-lg border border-gray-200 overflow-hidden bg-gray-100 hover:border-gray-300 transition-colors">
                              <img
                                src={url}
                                alt={`Design reference ${index + 1}`}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            </div>
                          </Zoom>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CustomDesign;

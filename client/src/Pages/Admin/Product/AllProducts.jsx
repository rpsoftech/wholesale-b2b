import { useCallback, useRef, useState } from "react";
import { Button } from "../../../components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { FiSearch, FiTrash2, FiX } from "react-icons/fi";
import { Switch } from "../../../components/ui/switch";
import {
  bulkUploadProductsFromExcel,
  deleteProductVariant,
  getProductSize,
  getProductStyle,
  getProductVariant,
  getProductVariantById,
} from "../../../api/Admin/ProductApi";
import { useEffect } from "react";
import DataLoading from "../../../components/Loaders/DataLoading";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/dialog";
import { BsFillCloudArrowUpFill } from "react-icons/bs";
import { toast } from "sonner";
import ButtonLoading from "../../../components/Loaders/ButtonLoading";
import PaginationComponent from "../../../components/PaginationComponent/PaginationComponent";
import useFiltration from "../../../Hooks/useFilteration";
import ProductDetailsDialog from "./ProductDetailsDialog";
import ProductVariantFilters from "../../../components/ProductVariantFilters/ProductVariantFilters";


const AllProducts = () => {
  const {
    clearFilters,
    filters,
    handleFilterChangeHook,
    handlePaginationChange,
    debouncedSearch,
  } = useFiltration();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [product, setProduct] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef();

  const [pagination, setPagination] = useState({});
  // State for product details dialog
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const currentPage = pagination.page;
  const totalPages = Math.ceil(pagination.totalCount / pagination.limit);
  const totalCount = pagination.totalCount;
  const page = pagination.page;

  const handleFileClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const validTypes = [
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/csv",
      ];

      if (!validTypes.includes(file.type)) {
        toast.error("Please upload a valid Excel file (.xls, .xlsx, .csv)");
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleBulkUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }
    setIsUploading(true);

    try {
      const response = await bulkUploadProductsFromExcel(selectedFile);

      if (response.data.success) {
        toast.success(
          response.data.message || "Products uploaded successfully!"
        );
        fetchProductData();
        setSelectedFile(null);
        setIsDialogOpen(false);
      } else {
        toast.error(response.data.message || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error.response?.data?.message || "Failed to upload products");
    } finally {
      setIsUploading(false);
    }
  };

  const fetchProductData = async (page = 1) => {
    setLoading(true);
    try {
      const response = await getProductVariant({
        page,
        search: debouncedSearch,
        minWeight: filters.minWeight,
        maxWeight: filters.maxWeight,
        metalVariantId: filters.metalVariantId,
        gemstoneVariantId: filters.gemstoneVariantId,
        sortBy: filters.sortBy || "createdAt",
        sortOrder: filters.sortOrder || "desc",
        isActive: filters.isActive,
        isFeatured: filters.isFeatured,
        isNewArrival: filters.isNewArrival,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        occasionId: filters.occasionId,
        productStyleId: filters.productStyleId,
        collectionId: filters.collectionId,
        jewelryTypeId: filters.jewelryTypeId,
        startDate: filters.startDate,
        endDate: filters.endDate,
        globalDiscountId: filters.globalDiscountId,
        globalMakingChargesId: filters.globalMakingChargesId,
        karigarId: filters.karigarId,
        productSizeId: filters.productSizeId,
        makingChargeWeightRangeId: filters.makingChargeWeightRangeId,
        makingChargeCategorySetId: filters.makingChargeCategorySetId,
      });
      setProduct(response.data.data.productVariant);
      setPagination(response.data.data.pagination);
    } catch (err) {
      console.log(err.message);
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductData(filters.page);
  }, [
    debouncedSearch,
    filters.page,
    filters.minWeight,
    filters.maxWeight,
    filters.metalVariantId,
    filters.gemstoneVariantId,
    filters.sortBy,
    filters.sortOrder,
    filters.isActive,
    filters.isFeatured,
    filters.isNewArrival,
    filters.minPrice,
    filters.maxPrice,
    filters.occasionId,
    filters.productStyleId,
    filters.collectionId,
    filters.jewelryTypeId,
    filters.startDate,
    filters.endDate,
    filters.globalDiscountId,
    filters.globalMakingChargesId,
    filters.karigarId,
    filters.productSizeId,
    filters.makingChargeWeightRangeId,
    filters.makingChargeCategorySetId,
  ]);

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const handleDeleteClick = (id) => {
    setProductToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (productToDelete) {
      await handleDeleteProductVariant(productToDelete);
      setDeleteConfirmOpen(false);
      setProductToDelete(null);
    }
  };

  const handleDeleteProductVariant = async (id) => {
    try {
      const response = await deleteProductVariant(id);
      if (response.data.success) {
        toast.success("Product variant deleted successfully");
        fetchProductData(currentPage);
      } else {
        toast.error(
          response.data.message || "Failed to delete product variant"
        );
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(
        error.response?.data?.message || "Failed to delete product variant"
      );
    }
  };

  const handleProductClick = async (productId) => {
    setDetailsLoading(true);
    try {
      const response = await getProductVariantById(productId);
      setSelectedProduct(response.data.data);
      setDetailsDialogOpen(true);
    } catch (error) {
      toast.error("Failed to fetch product details");
      console.error("Error fetching product details:", error);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handlePageChange = (page) => {
    handlePaginationChange(page);
    fetchProductData(page);
  };



  return (
    <div className=" w-full ">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-4">Products</h2>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-md font-semibold ">All Products</p>{" "}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="edit"
                  className="rounded-full px-8"
                  onClick={() => setIsDialogOpen(true)}
                >
                  Bulk Upload
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Bulk Upload Products</DialogTitle>
                  <DialogDescription>
                    Upload an Excel file with product data. Ensure the format
                    matches the required structure.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col items-start p-6">
                  <div
                    onClick={handleFileClick}
                    className={`mx-auto border-4 border-dashed rounded-xl flex flex-col items-center justify-center w-full max-w-md h-64 cursor-pointer transition ${
                      selectedFile
                        ? "border-green-500 bg-green-50"
                        : "border-black bg-lightBlue hover:bg-gray-50"
                    }`}
                  >
                    {selectedFile ? (
                      <div className="text-center p-4">
                        <p className="text-lg font-medium text-black">
                          {selectedFile.name}
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    ) : (
                      <>
                        <BsFillCloudArrowUpFill className="h-16 w-16 text-gray-700" />
                        <p className="mt-4 text-lg font-medium text-black">
                          Browse Files to upload
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                          Supports .xls, .xlsx, .csv
                        </p>
                      </>
                    )}
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      onChange={handleFileChange}
                      accept=".xls,.xlsx,.csv, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSelectedFile(null);
                      document.getElementById("closeDialog").click();
                    }}
                    id="closeDialog"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleBulkUpload}
                    disabled={!selectedFile || isUploading}
                  >
                    {isUploading ? <ButtonLoading /> : "Upload Products"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <div className="relative flex items-center w-full max-w-md mx-auto">
              <div className="absolute left-3 text-gray-400">
                <FiSearch className="w-5 h-5" />
              </div>
              <input
                type="text"
                name="search"
                value={filters.search}
                onChange={handleFilterChangeHook}
                placeholder="Search..."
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

            <ProductVariantFilters
              filters={filters}
              handleFilterChangeHook={handleFilterChangeHook}              
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border ">
        <div className="relative mb-4  ">
          <Table className="">
            <TableHeader>
              <TableRow>
                {[
                  "Product",
                  "Image",
                  "Description",
                  // "Product Name",
                  "Stock",
                  // "Category",
                  // "Collection",
                  // "Rating",
                  "Price",
                  // "Orders",
                  "Discount",
                  "Status",
                  "Featured",
                  "On Sale",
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
                  <TableCell colSpan={12} className="h-20 text-center">
                    <DataLoading />
                  </TableCell>
                </TableRow>
              ) : product?.length > 0 ? (
                product.map((item) => (
                  <TableRow key={item.id} className="text-center">
                    <TableCell className="min-w-[100px] text-left px-4">
                      <span
                        onClick={() => handleProductClick(item.id)}
                        className="text-lime-600 cp hover:text-lime-800 hover:underline font-medium"
                      >
                        {item.productVariantTitle}
                      </span>
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      <img
                        src={item.products?.productImage}
                        alt={item.products?.name}
                        className="size-12 rounded"
                      />
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.products?.description}
                    </TableCell>
                    {/* <TableCell className="min-w-[80px]">
                      {item.products?.name}
                    </TableCell> */}
                    <TableCell className="min-w-[80px]">{item.stock}</TableCell>
                    {/* <TableCell className="min-w-[80px]">
                      {item.products?.metaKeywords.map((keyword, index) => (
                        <span
                          key={index}
                          className="inline-block bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-xs mr-1 mb-1" 
                        >
                          {keyword}
                        </span>
                      ))}
                    </TableCell> */}
                    {/* <TableCell className="min-w-[80px]">
                    {item.collection}
                  </TableCell> */}
                    {/* <TableCell className="min-w-[80px]">
                      {item.rating}
                    </TableCell> */}
                    <TableCell className="min-w-[80px]">
                      ₹ {item.sellingPrice}
                    </TableCell>
                    {/* <TableCell className="min-w-[80px]">{item.orders}</TableCell> */}
                    <TableCell className="min-w-[80px]">
                      {item.MakingChargeWeightRange?.discountValue}

                      {item.MakingChargeWeightRange?.discountType ===
                      "PERCENTAGE"
                        ? "%"
                        : ""}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      <Switch checked={item.isActive} />
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      <Switch checked={item.isFeatured} />
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      <Switch checked={item.isNewArrival} />
                    </TableCell>

                    <TableCell className="min-w-[80px] text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="edit"
                          size="sm"
                          className="text-[10px] md:text-sm px-6"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="edit"
                          size="sm"
                          className="text-[10px] md:text-sm px-2 rounded-sm hover:shadow-xl"
                          onClick={() => handleDeleteClick(item.id)}
                        >
                          <FiTrash2 />
                        </Button>
                      </div>
                      <Dialog
                        open={deleteConfirmOpen}
                        onOpenChange={setDeleteConfirmOpen}
                      >
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Confirm Deletion</DialogTitle>
                            <DialogDescription>
                              Are you sure you want to delete this product
                              variant? This action cannot be undone.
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
                              onClick={confirmDelete}
                            >
                              Delete
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={12} className="h-24 text-center">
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

          <ProductDetailsDialog
            product={selectedProduct}
            open={detailsDialogOpen}
            onOpenChange={setDetailsDialogOpen}
          />
        </div>
      </div>
    </div>
  );
};

export default AllProducts;

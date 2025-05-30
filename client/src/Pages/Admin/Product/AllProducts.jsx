import { useRef, useState } from "react";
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
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../../../components/ui/pagination";
import { Switch } from "../../../components/ui/switch";
import {
  bulkUploadProductsFromExcel,
  getProduct,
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

const sampleData = Array.from({ length: 10 }, (_, i) => ({
  products: "AFC Jewel",
  image: "/home/Related.png",
  description: "Lab Jewel...",
  variants: "White",
  stock: "12",
  category: "Round Cut",
  collection: "Cut Collection",
  rating: "4.5 Star",
  price: "₹35000",
  // orders: "2",
  // discount: "5-10%",
  status: "true",
  featured: "true",
  sale: "true",
}));

const AllProducts = () => {
  const [data, setData] = useState(sampleData);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;
  const totalPages = Math.ceil(data.length / rowsPerPage);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [product, setProduct] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef();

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

  const fetchProductData = async () => {
    setLoading(true);
    try {
      const response = await getProduct();
      setProduct(response.data.data);
    } catch (err) {
      console.log(err.message);
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductData();
  }, []);

  const handleEdit = (index) => {
    alert(`Edit item ${index + 1}`);
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const paginatedData = data.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      const half = Math.floor(maxVisiblePages / 2);
      let start = currentPage - half;
      let end = currentPage + half;

      if (start < 1) {
        start = 1;
        end = maxVisiblePages;
      } else if (end > totalPages) {
        end = totalPages;
        start = totalPages - maxVisiblePages + 1;
      }

      if (start > 1) {
        pages.push(1);
        if (start > 2) {
          pages.push("...");
        }
      }

      for (let i = start; i <= end; i++) {
        if (i > 0 && i <= totalPages) {
          pages.push(i);
        }
      }

      if (end < totalPages) {
        if (end < totalPages - 1) {
          pages.push("...");
        }
        pages.push(totalPages);
      }
    }

    return pages;
  };

  return (
    <div className=" w-full ">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-4">Products</h2>
        <div className="flex flex-row items-center justify-between gap-4">
          <p className="text-md font-semibold ">All Products</p>{" "}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="edit" className="rounded-full px-8" onClick={() => setIsDialogOpen(true)}>
                Bulk Upload
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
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
                  "Varients",
                  "Stock",
                  "Category",
                  // "Collection",
                  "Rating",
                  "Price",
                  // "Orders",
                  // "Discount",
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
                    <TableCell className="min-w-[100px]">{item.name}</TableCell>
                    <TableCell className="min-w-[80px]">
                      <img
                        src={item.productImage}
                        alt={item.name}
                        className="size-12 rounded"
                      />
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.description}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.productVariant[0].productVariantTitle}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.productVariant[0].stock}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.category}
                    </TableCell>
                    {/* <TableCell className="min-w-[80px]">
                    {item.collection}
                  </TableCell> */}
                    <TableCell className="min-w-[80px]">
                      {item.rating}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.productVariant[0].finalPrice}
                    </TableCell>
                    {/* <TableCell className="min-w-[80px]">{item.orders}</TableCell>
                  <TableCell className="min-w-[80px]">
                    {item.discount}
                  </TableCell> */}
                    <TableCell className="min-w-[80px]">
                      <Switch checked={item.status} />
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      <Switch checked={item.featured} />
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      <Switch checked={item.sale} />
                    </TableCell>

                    <TableCell className="min-w-[80px] flex items-center pt-6 justify-center gap-2">
                      <Button
                        variant="edit"
                        size="sm"
                        className="text-[10px] md:text-sm px-6"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="text-[10px] md:text-sm px-2 rounded-sm hover:shadow-md"
                      >
                        Delete
                      </Button>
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
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="text-xs md:text-sm"
                />
              </PaginationItem>

              {getPageNumbers().map((page, index) =>
                page === "..." ? (
                  <PaginationItem key={`ellipsis-${index}`}>
                    <PaginationEllipsis className="text-xs md:text-sm" />
                  </PaginationItem>
                ) : (
                  <PaginationItem key={page}>
                    <PaginationLink
                      isActive={page === currentPage}
                      onClick={() => handlePageChange(page)}
                      className="text-xs md:text-sm"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                )
              )}

              <PaginationItem>
                <PaginationNext
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="text-xs md:text-sm"
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>
    </div>
  );
};

export default AllProducts;

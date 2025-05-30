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
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../../../components/ui/pagination";
import { Switch } from "../../../components/ui/switch";
import { getProduct } from "../../../api/Admin/ProductApi";
import { useEffect } from "react";
import DataLoading from "../../../components/Loaders/DataLoading";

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
  const [product, setProduct] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await getProduct();
        setProduct(response.data.data);
      } catch (err) {
        console.log(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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
          <p className="text-md font-semibold ">All Products</p>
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
                      <img src={item.productImage} alt={item.name} className="size-12 rounded"/>
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.description}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.productVariant[0].productVariantTitle}
                    </TableCell>
                    <TableCell className="min-w-[80px]">{item.productVariant[0].stock}</TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.category}
                    </TableCell>
                    {/* <TableCell className="min-w-[80px]">
                    {item.collection}
                  </TableCell> */}
                    <TableCell className="min-w-[80px]">
                      {item.rating}
                    </TableCell>
                    <TableCell className="min-w-[80px]">{item.productVariant[0].finalPrice}</TableCell>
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

                    <TableCell className="min-w-[80px] flex items-center justify-center gap-2">
                      <Button
                        variant="edit"
                        size="sm"
                        className="text-xs md:text-sm px-6"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="text-xs md:text-sm px-2 rounded-sm hover:shadow-md"
                      >
                        Delete
                      </Button>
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

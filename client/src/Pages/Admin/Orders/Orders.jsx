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

const sampleData = Array.from({ length: 50 }, (_, i) => ({
  id: "#2371",
  created: "Afc Jewel",
  items: "A1 Gold Ring",
  paymentStatus: "Fully Paid",
  paymentMethod: "Credit Card",
  price: "35,000",
  orderStatus: "In Transit",
}));

const Orders = () => {
  const [data, setData] = useState(sampleData);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;
  const totalPages = Math.ceil(data.length / rowsPerPage);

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

  const [allOpen, setAllOpen] = useState(false);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("All");
  const [selectedRange, setSelectedRange] = useState("Data Range");

  // These would typically come from your data/state management
  const filterOptions = ["All", "Option 1", "Option 2", "Option 3"];
  const rangeOptions = [
    "Last 7 days",
    "Last 30 days",
    "Last quarter",
    "Custom range",
  ];

  const handleFilterSelect = (option) => {
    setSelectedFilter(option);
    setAllOpen(false);
    // Here you would typically trigger your filter logic
    console.log("Filtering by:", option);
  };

  const handleRangeSelect = (range) => {
    setSelectedRange(range);
    setRangeOpen(false);
    // Here you would typically trigger your date range filter logic
    console.log("Filtering by range:", range);
  };
  return (
    <div className=" w-full ">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-4">Orders</h2>
        <div className="flex flex-row items-center justify-between gap-4">
          <div
            className="relative"
            onMouseEnter={() => setAllOpen(true)}
            onMouseLeave={() => setAllOpen(false)}
          >
            <button className="text-sm font-semibold cp flex items-center gap-2 px-10 py-1.5 bg-white  rounded-full shadow-md   ">
              {selectedFilter}
              <svg
                className={`w-4 h-4 transition-transform duration-300 ease-in-out ${
                  allOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {allOpen && (
              <div className="absolute left-0 mt-1 w-40 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                <div className="py-1">
                  {filterOptions.map((option) => (
                    <button
                      key={option}
                      onClick={() => handleFilterSelect(option)}
                      className={`block w-full cp text-left text-black px-4 py-2 text-sm ${
                        selectedFilter === option
                          ? "bg-lime-50 text-lime-600 font-semibold"
                          : "text-black hover:bg-gray-100"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div
            className="relative"
            onMouseEnter={() => setRangeOpen(true)}
            onMouseLeave={() => setRangeOpen(false)}
          >
            <button className="text-sm font-semibold cp flex items-center gap-2 px-10 py-1.5 bg-white  rounded-full shadow-md">
              {selectedRange}
              <svg
                className={`w-4 h-4 transition-transform ${
                  rangeOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {rangeOpen && (
              <div className="absolute right-0 mt-1 w-40 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                <div className="py-1">
                  {rangeOptions.map((range) => (
                    <button
                      key={range}
                      onClick={() => handleRangeSelect(range)}
                      className={`block w-full cp text-left text-black px-4 py-2 text-sm ${
                        selectedRange === range
                          ? "bg-lime-50 text-lime-600"
                          : "text-black hover:bg-gray-100"
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border ">
        <div className="relative mb-4">
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  "Id",
                  "Created At",
                  "Items",
                  "Payment Status",
                  "Payment Method",
                  "Price",
                  "Order Status",
                  "Action",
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
              {paginatedData.map((item, index) => (
                <TableRow key={index} className="text-center">
                  <TableCell className="min-w-[100px]">{item.id}</TableCell>
                  <TableCell className="min-w-[100px]">
                    {item.created}
                  </TableCell>
                  <TableCell className="min-w-[80px]">
                    {item.items}
                  </TableCell>
                  <TableCell className="min-w-[80px]">{item.paymentStatus}</TableCell>
                  <TableCell className="min-w-[120px]">{item.paymentMethod}</TableCell>
                  <TableCell className="min-w-[100px]">
                    ₹{item.price}
                  </TableCell>
                  <TableCell className="min-w-[100px]">
                    <Button
                      variant="status"
                      size="sm"
                      className="text-xs md:text-sm px-6"
                    >
                      {item.orderStatus}
                    </Button>
                  </TableCell>

                  <TableCell className="min-w-[80px]">
                    <Button
                      variant="edit"
                      size="sm"
                      className="text-xs md:text-sm px-6"
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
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

export default Orders;

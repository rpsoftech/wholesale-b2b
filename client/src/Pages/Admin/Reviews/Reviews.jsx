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

import { FiTrash2 } from "react-icons/fi";
import { FaStar } from "react-icons/fa6";

const sampleData = Array.from({ length: 50 }, (_, i) => ({
  id: "#2371",
  products: "Anct Ring Diamond Round ...",
  customer: "Book is good but...",
  customerName: "Aman Singh",
  ratings: "4.5",
  reports: "0",
  date: "07/06/2025",
}));

const Reviews = () => {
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

  return (
    <div className=" w-full ">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-4">Reviews & Ratings</h2>
      </div>

      <div className="rounded-xl border ">
        <div className="relative mb-4">
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  "Id",
                  "Products",
                  "Customer Review",
                  "Ratings",
                  "Reports",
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
              {paginatedData.map((item, index) => (
                <TableRow key={index} className="text-center">
                  <TableCell className="">{item.id}</TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-2">
                      <img
                        src=""
                        alt={item.products}
                        loading="lazy"
                        className="size-8 rounded bg-gray-200"
                      />

                      {item.products}
                    </div>
                  </TableCell>
                  <TableCell className="flex flex-col text-center items-center">
                    {item.customer}
                    <span className="font-medium text-xs">
                      By {item.customerName}
                    </span>
                  </TableCell>
                  <TableCell className=" ">
                    <span className="border-2 flex items-center justify-center gap-4 border-gray-200 rounded-full px-0 py-1 text-sm text-center bg-white">
                      {" "}
                      {item.ratings} <FaStar />
                    </span>
                  </TableCell>
                  <TableCell className="min-w-[120px]">
                    {item.reports}
                  </TableCell>
                  <TableCell className="min-w-[120px]">{item.date}</TableCell>

                  <TableCell className=" flex items-center justify-center gap-2">
                    <Button
                      variant="edit"
                      size="sm"
                      className="text-[10px] md:text-sm px-6 rounded-sm hover:shadow-md"
                    >
                      <FiTrash2 />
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

export default Reviews;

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/dialog";

const sampleData = Array.from({ length: 50 }, (_, i) => ({
  id: "#2371",
  name: "Aman Singh",
  number: "+91 9876543210",
  email: "user@gmail.com",
  type: "Retailer",
  kyc: "No KYC",
  startKyc: "Start KYC",
  purity: "18kt",
  status: "true",
}));

const UserManagement = () => {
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
    console.log("Filtering by range:", range);
  };

  return (
    <div className=" w-full ">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-4">User Management</h2>
      </div>

      <div className="rounded-xl border ">
        <div className="relative mb-4">
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  "Id",
                  "Name",
                  "Number",
                  "Email",
                  "Type Retailer/Customer",
                  "Retailer KYC Status",
                  "Status",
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
                  <TableCell className="">{item.name}</TableCell>
                  <TableCell className="">{item.number}</TableCell>
                  <TableCell className="">{item.email}</TableCell>
                  <TableCell className="min-w-[120px]">{item.type}</TableCell>
                  <TableCell className=" flex flex-col items-center justify-center">
                    {item.kyc}
                    <span className="text-xs text-[#FFAB9A]">
                      {" "}
                      {item.startKyc}
                    </span>
                  </TableCell>
                  <TableCell className="">
                    <Switch checked={item.status} />
                  </TableCell>
                  <TableCell className=" flex items-center justify-center gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          className="text-[10px] md:text-sm px-6"
                          variant="edit"
                        >
                          View
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                          <DialogTitle>View User</DialogTitle>
                        </DialogHeader>
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Image
                              </th>
                              <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Product Name
                              </th>
                              <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Quantity
                              </th>
                              <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Price
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex-shrink-0 h-10 w-10">
                                  <img
                                    className="h-10 w-10 rounded"
                                    src="https://via.placeholder.com/40"
                                    alt="Product image"
                                  />
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Witchy Woman
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                1
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              ₹15000
                              </td>
                            </tr>
                            <tr>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex-shrink-0 h-10 w-10">
                                  <img
                                    className="h-10 w-10 rounded"
                                    src="https://via.placeholder.com/40"
                                    alt="Product image"
                                  />
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                Shining Star
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                2
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                ₹1500
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="edit"
                      size="sm"
                      className="text-[10px] md:text-sm px-6 rounded-sm hover:shadow-md"
                    >
                      Edit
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

export default UserManagement;

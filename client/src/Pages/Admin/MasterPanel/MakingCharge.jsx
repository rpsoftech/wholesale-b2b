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
import { fetchGlobalMakingCharges } from "../../../api/Admin/MakingChargeApi";
import { useEffect } from "react";
import DataLoading from "../../../components/Loaders/DataLoading";

const sampleData = Array.from({ length: 50 }, (_, i) => ({
  name: "Diamond",
  metalType: "Emerald",
  purity: "18kt",
  color: "White",
  gemstone: "Yes",
  weightSlab: "0-8 gm",
  makingCharge: "₹1,000",
  discount: "₹400",
}));

const MakingCharge = () => {
  const [data, setData] = useState(sampleData);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;
  const totalPages = Math.ceil(data.length / rowsPerPage);
  const [charge, setCharge] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await fetchGlobalMakingCharges();
        setCharge(response.data.data);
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
        <h2 className="text-2xl font-semibold mb-4">Master Panel</h2>
        <div className="flex flex-row items-center justify-between gap-4">
          <p className="text-md font-semibold ">Making Charge Master</p>
          <button className="addButton">Add More</button>
        </div>
      </div>

      <div className="rounded-xl border ">
        <div className="relative mb-4">
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  "Name",
                  "Metal Type",
                  "Purity",
                  "Color",
                  "Gemstone",
                  "Weight",
                  "Charge",
                  "Discount",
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
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="h-20 text-center">
                    <DataLoading />
                  </TableCell>
                </TableRow>
              ) : charge?.length > 0 ? (
                charge.map((item) => (
                  <TableRow key={item.id} className="text-center">
                    <TableCell className="min-w-[100px]">
                      {item.category}
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      {item.metalType || "N/A"}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.makingChargeWeightRange[0]?.metalVariant.purityLabel || "N/A"}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.color || "N/A"}
                    </TableCell>
                    <TableCell className="min-w-[120px]">
                      {item.gemstone || "N/A"}
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      {item.weightSlab || "N/A"}
                    </TableCell>
                   <TableCell className="min-w-[100px]">
                    {item.makingChargeWeightRange[0]?.chargeType ? (
                      <>
                        {item.makingChargeWeightRange[0]?.chargeType === "FIXED" && " ₹"}
                        {item.makingChargeWeightRange[0]?.chargeValue || "N/A"}
                        {item.makingChargeWeightRange[0]?.chargeType === "PERCENTAGE" && " %"}
                        {item.makingChargeWeightRange[0]?.chargeType === "PER_GRAM_WEIGHT" && " /g"}
                      </>
                    ) : (
                      "N/A"
                    )}
                  </TableCell>
                    <TableCell className="min-w-[120px]">
                        {item.makingChargeWeightRange[0]?.discountValue || "N/A"}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      <Button
                        variant="edit"
                        size="sm"
                        className="text-xs md:text-sm px-6"
                      >
                        Edit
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

export default MakingCharge;

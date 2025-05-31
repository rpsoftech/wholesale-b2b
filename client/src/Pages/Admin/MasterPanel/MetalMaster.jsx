import { Button } from "../../../components/ui/button";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../../../components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";

import React, { useState } from "react";

const metalData = {
  Gold: [
    { purity: "18kt", color: "Rose", sellingPrice: 7823, buyBackPrice: 6593 },
    { purity: "20kt", color: "Yellow", sellingPrice: 7823, buyBackPrice: 5593 },
    { purity: "22kt", color: "White", sellingPrice: 8823, buyBackPrice: 8593 },
    {
      purity: "20kt",
      color: "Yellow",
      sellingPrice: 10823,
      buyBackPrice: 8593,
    },
    { purity: "24kt", color: "White", sellingPrice: 9823, buyBackPrice: 7593 },
  ],
  Silver: [],
  Platinum: [],
};

const MetalMaster = () => {
  const [activeTab, setActiveTab] = useState("Gold");
  const [sortField, setSortField] = useState(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 4;

  const handleSort = (field) => {
    setSortAsc(sortField === field ? !sortAsc : true);
    setSortField(field);
  };

  const sortedData = [...metalData[activeTab]].sort((a, b) => {
    if (!sortField) return 0;
    const aVal = a[sortField];
    const bVal = b[sortField];
    return sortAsc ? (aVal > bVal ? 1 : -1) : aVal < bVal ? 1 : -1;
  });

  const paginatedData = sortedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(sortedData.length / itemsPerPage);

  return (
    <div className="  ">
      <h2 className="text-2xl font-semibold mb-4">Master Panel</h2>
      <p className="text-md font-semibold mb-4">Metal Master</p>

      <div className="flex gap-4 mb-4">
        {["Gold", "Silver", "Platinum"].map((metal) => (
          <button
            key={metal}
            onClick={() => {
              setActiveTab(metal);
              setCurrentPage(1);
            }}
            className={`px-16 py-2 text-sm cp rounded-full font-semibold ${
              activeTab === metal
                ? "bg-Lime text-black"
                : "bg-white text-black "
            }`}
          >
            {metal}
          </button>
        ))}
        <button className="ml-auto addButton">Add More</button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader className="bg-Lime">
            <TableRow>
              {[
                "purity",
                "color",
                "sellingPrice",
                "buyBackPrice",
                "action",
              ].map((field) => (
                <TableHead
                  key={field}
                  className="text-black cursor-pointer text-center"
                  onClick={() => field !== "action" && handleSort(field)}
                >
                  {field === "sellingPrice"
                    ? "Selling Price/gm"
                    : field === "buyBackPrice"
                    ? "Buy Back price/gm"
                    : field.charAt(0).toUpperCase() + field.slice(1)}{" "}
                  {field !== "action" && sortField === field && (
                    <span>{sortAsc ? "↑" : "↓"}</span>
                  )}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.length > 0 ? (
              paginatedData.map((item, index) => (
                <TableRow key={index} className="text-center">
                  <TableCell>{item.purity}</TableCell>
                  <TableCell>{item.color}</TableCell>
                  <TableCell>₹{item.sellingPrice.toLocaleString()}</TableCell>
                  <TableCell>₹{item.buyBackPrice.toLocaleString()}</TableCell>
                  <TableCell>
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
                <TableCell
                  colSpan={5}
                  className="text-center py-6 text-gray-500"
                >
                  No data available.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination className="mt-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
              />
            </PaginationItem>

            {Array.from({ length: totalPages }, (_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  onClick={() => setCurrentPage(i + 1)}
                  isActive={currentPage === i + 1}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}

            <PaginationItem>
              <PaginationNext
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, totalPages))
                }
                disabled={currentPage === totalPages}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
};

export default MetalMaster;

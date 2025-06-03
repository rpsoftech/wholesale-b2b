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
import { getCollection } from "../../../api/Admin/CollectionApi";
import { useEffect } from "react";
import DataLoading from "../../../components/Loaders/DataLoading";
import PaginationComponent from "../../../components/PaginationComponent/PaginationComponent";
import useFiltration from "../../../Hooks/useFilteration";
import { FiSearch, FiTrash2, FiX } from "react-icons/fi";
import { toast } from "sonner";

const Collection = () => {
  const {
    clearFilters,
    filters,
    handleFilterChangeHook,
    handlePaginationChange,
    debouncedSearch,
  } = useFiltration();

  const [collection, setCollection] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({});
  // State for product details dialog
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const currentPage = pagination.page;
  const totalPages = Math.ceil(pagination.totalCount / pagination.limit);
  const totalCount = pagination.totalCount;
  const page = pagination.page;

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const response = await getCollection({
        page,
        search: debouncedSearch,
      });
      setCollection(response.data.data.collection);

      // console.log("response", response.data.data.collection);

      setPagination(response.data.data.pagination);
    } catch (err) {
      console.log(err.message);
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(filters.page);
  }, [debouncedSearch, filters.page]); 
 

  const handlePageChange = (page) => {
    handlePaginationChange(page);
    fetchProductData(page);
  };

  return (
    <div className=" w-full ">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-4">Master Panel</h2>
        <div className="flex flex-row items-center justify-between gap-4">
          <p className="text-md font-semibold ">Collections</p>
          <div className="relative flex items-center w-full max-w-[250px] ">
            <div className="absolute left-3 text-gray-400">
              <FiSearch className="w-5 h-5" />
            </div>
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChangeHook}
              placeholder="Search..."
              autoComplete="off"
              autoFocus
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

      <div className="rounded-xl border ">
        <div className="relative mb-4">
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  "Name",
                  "Image (Thumbnail)",
                  "Banner Image",
                  "Details",
                  "Gender",
                  "Slug",
                  "Status",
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
                  <TableCell colSpan={7} className="h-20 text-center">
                    <DataLoading />
                  </TableCell>
                </TableRow>
              ) : collection?.length > 0 ? (
                collection.map((item) => (
                  <TableRow key={item.id} className="text-center">
                    <TableCell className="min-w-[100px]">{item.name}</TableCell>
                    <TableCell className="min-w-[100px]">
                      <img
                        src={item.thumbnailImage}
                        alt={item.name}
                        className="w-11 h-11 mx-auto"
                      />
                    </TableCell>
                    <TableCell className="min-w-[100px]">
                      <img
                        src={item.bannerImage}
                        alt={item.name}
                        className="w-16 h-11 mx-auto"
                      />
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.description}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.gender}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      {item.collectionSlug}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      <Switch checked={true} />
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      <Button
                        variant="edit"
                        size="sm"
                        onClick={() => handleEdit(item.id)}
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

export default Collection;

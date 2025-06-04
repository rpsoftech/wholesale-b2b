import { useEffect, useRef, useState } from "react";
import { Button } from "../../../components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Switch } from "../../../components/ui/switch";
import useFiltration from "../../../Hooks/useFilteration";
import {
  createMetalType,
  deleteMetalType,
  getMetalType,
  getMetalTypeById,
  updateMetalType,  
} from "../../../api/Admin/MetalApi";
import DataLoading from "../../../components/Loaders/DataLoading";
import { FiSearch, FiTrash, FiTrash2, FiUpload, FiX } from "react-icons/fi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { toast } from "sonner";
import { useForm } from "react-hook-form";

const Categories = () => {
  const {
    clearFilters,
    filters,
    handleFilterChangeHook,
    handlePaginationChange,
    debouncedSearch,
  } = useFiltration();

  const [loading, setLoading] = useState(false);
  const [metalType, setMetalType] = useState([]);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentItemId, setCurrentItemId] = useState(null);

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const response = await getMetalType({
        page,
        search: debouncedSearch,
      });
      setMetalType(response.data.data);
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
      const response = await deleteMetalType(id);
      if (response.status === 201) {
        toast.success("Category deleted successfully");
        fetchData(filters.page);
      } else {
        toast.error(response.data.message || "Failed to delete category");
      }
    } catch (error) {
      console.log("Delete error:", error);
      toast.error(error.response?.data?.message || "Failed to delete category");
    }
  };

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result);
      };
      reader.readAsDataURL(file);
      setSelectedFile(file);
    }
  };

  const removeImage = () => {
    setPreviewImage("");
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleEditClick = async (id) => {
    try {
      setLoading(true);
      const response = await getMetalTypeById(id);
      const data = response.data.data;
      
      setCurrentItemId(id);
      setIsEditMode(true);
      setValue("name", data.name);
      setPreviewImage(data.imageUrl);
      setIsAddDialogOpen(true);
    } catch (error) {
      console.log("Error fetching item:", error);
      toast.error("Failed to fetch item details");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("name", data.name);
      if (selectedFile) {
        formData.append("image", selectedFile);
      }

      let response;
      if (isEditMode) {
        response = await updateMetalType(currentItemId, formData);
      } else {
        response = await createMetalType(formData);
      }

      if (response.data.success) {
        toast.success(
          isEditMode 
            ? "Metal type updated successfully" 
            : "Metal type created successfully"
        );
        setIsAddDialogOpen(false);
        resetForm();
        fetchData(filters.page);
      } else {
        toast.error(response.data.message || 
          (isEditMode 
            ? "Failed to update metal type" 
            : "Failed to create metal type")
        );
      }
    } catch (error) {
      console.log("Submit error:", error);
      toast.error(
        error.response?.data?.message || 
        (isEditMode 
          ? "Failed to update metal type" 
          : "Failed to create metal type")
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    reset();
    setPreviewImage("");
    setSelectedFile(null);
    setIsEditMode(false);
    setCurrentItemId(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDialogClose = () => {
    setIsAddDialogOpen(false);
    resetForm();
  };

  return (
    <div className=" w-full ">
      <div className="mb-4">
        <h2 className="text-2xl font-semibold mb-4">Master Panel</h2>
        <div className="flex flex-row items-center justify-between gap-4">
          <p className="text-md font-semibold ">Categories</p>

          <div className="flex items-center gap-4">
            <Button
              onClick={() => setIsAddDialogOpen(true)}
              className="addButton "
            >
              Add Category
            </Button>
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
      </div>

      <div className="rounded-xl border ">
        <div className="relative mb-4">
          <Table>
            <TableHeader>
              <TableRow>
                {["Name", "Image", "Slug", "Status", "Action"].map((header) => (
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
              ) : metalType?.length > 0 ? (
                metalType.map((item) => (
                  <TableRow key={item.id} className="text-center">
                    <TableCell className="min-w-[100px]">{item.name}</TableCell>
                    <TableCell className="min-w-[100px]">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-11 h-11 mx-auto"
                      />
                    </TableCell>

                    <TableCell className="min-w-[80px]">
                      {item.metalTypeSlug}
                    </TableCell>
                    <TableCell className="min-w-[80px]">
                      <Switch checked={item.isActive} />
                    </TableCell>
                    <TableCell className="min-w-[80px] text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Button
                          variant="edit"
                          size="sm"
                          className="text-[10px] md:text-sm px-6"
                          onClick={() => handleEditClick(item.id)}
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
          <Dialog open={isAddDialogOpen} onOpenChange={handleDialogClose}>
            <DialogContent className="max-w-[95vw] sm:max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {isEditMode ? "Edit Metal Type" : "Add New Metal Type"}
                </DialogTitle>
                <DialogDescription>
                  {isEditMode
                    ? "Update the details of this metal type."
                    : "Fill in the details to create a new metal type."}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Name*
                  </label>
                  <input
                    id="name"
                    type="text"
                    placeholder="Enter metal type name"
                    {...register("name", { required: "Name is required" })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-lime-500 focus:ring-lime-500 sm:text-sm p-2"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Image{!isEditMode && "*"}
                  </label>
                  <div className="mt-1 flex flex-col sm:flex-row gap-4 items-start">
                    <div className="relative w-full ">
                      <input
                        id="image"
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-lime-500 transition-colors">
                        {previewImage ? (
                          <div className="relative">
                            <img
                              src={previewImage}
                              alt="Preview"
                              className="max-h-56 mx-auto rounded-md"
                            />
                            <button
                              type="button"
                              onClick={removeImage}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                            >
                              <FiX className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <FiUpload className="mx-auto h-10 w-8 text-gray-400" />
                            <p className="mt-2 text-sm text-gray-600">
                              Click to upload or drag and drop
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              PNG, JPG up to 2MB
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <div className="flex justify-end flex-col sm:flex-row gap-2 w-full">
                    <Button
                      variant="outline"
                      type="button"
                      onClick={handleDialogClose}
                      className="w-full sm:w-auto"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full sm:w-auto"
                    >
                      {loading ? (
                        <span className="flex items-center justify-center">
                          <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          {isEditMode ? "Updating..." : "Creating..."}
                        </span>
                      ) : (
                        isEditMode ? "Update" : "Create"
                      )}
                    </Button>
                  </div>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog
            open={deleteConfirmOpen}
            onOpenChange={setDeleteConfirmOpen}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Deletion</DialogTitle>
                <DialogDescription>
                  Are you sure you want to delete this category? This action cannot be undone.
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
        </div>
      </div>
    </div>
  );
};

export default Categories;
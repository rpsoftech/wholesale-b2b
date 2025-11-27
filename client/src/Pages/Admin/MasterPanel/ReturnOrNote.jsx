import { useEffect, useState, useRef, useMemo } from "react";

import { FiTrash2, FiEdit, FiPlus, FiSearch, FiX } from "react-icons/fi";
import { toast } from "sonner";
import { useFormik } from "formik";
import * as Yup from "yup";
import JoditEditor from "jodit-react";

import useFiltration from "../../../Hooks/useFilteration.js";
import PaginationComponent from "../../../components/PaginationComponent/PaginationComponent.jsx";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/ui/tabs.jsx";
import {
  getReturnPolicies,
  createReturnPolicy,
  updateReturnPolicy,
  deleteReturnPolicy,
  toggleReturnPolicyStatus,
  getNotes,
  createNote,
  updateNote,
  deleteNote,
  toggleNoteStatus,
} from "../../../api/Admin/ReturnOrNoteApi.js";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table.jsx";
import { Label } from "../../../components/ui/label.jsx";
import DataLoading from "../../../components/Loaders/DataLoading.jsx";
import { Button } from "../../../components/ui/button.jsx";
import { Input } from "../../../components/ui/input.jsx";
import { Switch } from "../../../components/ui/switch.jsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog.jsx";

const ReturnOrNote = () => {
  const {
    clearFilters,
    filters,
    handleFilterChangeHook,
    handlePaginationChange,
    debouncedSearch,
  } = useFiltration();

  const [activeContentType, setActiveContentType] = useState("returnPolicy"); // "returnPolicy" or "note"
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentEditId, setCurrentEditId] = useState(null);
  const [activeTab, setActiveTab] = useState("list");
  const editorContent = useRef(null);
  const [togglingIds, setTogglingIds] = useState({});
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Jodit editor config
  const config = useMemo(
    () => ({
      uploader: {
        insertImageAsBase64URI: true,
      },
      readonly: false,
      toolbarAdaptive: false,
      height: 400,
      buttons: [
        "bold",
        "italic",
        "underline",
        "strikethrough",
        "|",
        "ul",
        "ol",
        "|",
        "outdent",
        "indent",
        "|",
        "font",
        "fontsize",
        "brush",
        "|",
        "image",
        "video",
        "table",
        "link",
        "|",
        "align",
        "undo",
        "redo",
        "|",
        "hr",
        "eraser",
        "copyformat",
        "|",
        "fullsize",
        "print",
        "about",
      ],
    }),
    []
  );

  // Validation schemas
  const returnPolicyValidationSchema = Yup.object().shape({
    title: Yup.string().required("Title is required"),
    content: Yup.string().required("Content is required"),
  });

  const noteValidationSchema = Yup.object().shape({
    title: Yup.string().required("Title is required"),
    content: Yup.string().required("Content is required"),
  });

  const formik = useFormik({
    initialValues: {
      title: "",
      content: "",
    },
    validationSchema:
      activeContentType === "returnPolicy"
        ? returnPolicyValidationSchema
        : noteValidationSchema,
    onSubmit: async (values) => {
      setIsSubmitting(true);
      try {
        let response;

        if (activeContentType === "returnPolicy") {
          if (currentEditId) {
            response = await updateReturnPolicy(currentEditId, values);
          } else {
            response = await createReturnPolicy(values);
          }
        } else {
          if (currentEditId) {
            response = await updateNote(currentEditId, values);
          } else {
            response = await createNote(values);
          }
        }
        if (
          (response && response.data.success === false) ||
          response.data.success === "false"
        ) {
          toast.error(
            response.data.message ||
              `Failed to ${
                currentEditId ? "update" : "create"
              } ${getContentTypeLabel()}`
          );
        } else {
          toast.success(
            `${getContentTypeLabel()} ${
              currentEditId ? "updated" : "created"
            } successfully`
          );
          setActiveTab("list");
          fetchData();
          formik.resetForm();
          setCurrentEditId(null);
        }
      } catch (error) {
        console.log("Save error:", error);
        toast.error(
          error.response?.data?.message ||
            `Failed to ${
              currentEditId ? "update" : "create"
            } ${getContentTypeLabel()}`
        );
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  const getContentTypeLabel = () => {
    return activeContentType === "returnPolicy" ? "Return Policy" : "Note";
  };

  const getContentTypeApi = () => {
    return activeContentType === "returnPolicy" ? getReturnPolicies : getNotes;
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const apiCall = getContentTypeApi();
      const response = await apiCall({
        page: filters.page || 1,
        limit: 10,
        search: debouncedSearch,
      });

      setData(response?.data?.data?.result || []);
      setPagination(response?.data?.data?.pagination || {});
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [debouncedSearch, filters.page, filters.limit, activeContentType]);

  const openAddForm = () => {
    setCurrentEditId(null);
    formik.resetForm();
    setActiveTab("create");
  };

  const openEditForm = async (id) => {
    try {
      const item = data.find((item) => item.id === id);
      if (item) {
        setCurrentEditId(id);
        formik.setValues({
          title: item.title,
          content: item.content || "",
        });
        setActiveTab("create");
      }
    } catch (error) {
      console.log("Fetch error:", error);
      toast.error("Failed to fetch item details");
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    setTogglingIds((prev) => ({ ...prev, [id]: true }));

    try {
      let res;
      if (activeContentType === "returnPolicy") {
        res = await toggleReturnPolicyStatus(id);
      } else {
        res = await toggleNoteStatus(id);
      }

      toast.success(res.data.message || "Status updated");
      setData((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, isActive: !currentStatus } : item
        )
      );
    } catch (error) {
      console.log("Toggle failed:", error);
      toast.error("Failed to update status");
    } finally {
      setTogglingIds((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleDeleteClick = (id) => {
    setItemToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (itemToDelete) {
      await handleDelete(itemToDelete);
      setDeleteConfirmOpen(false);
      setItemToDelete(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      let response;
      if (activeContentType === "returnPolicy") {
        response = await deleteReturnPolicy(id);
      } else {
        response = await deleteNote(id);
      }

      if (
        (response && response.data.success === false) ||
        response.data.success === "false"
      ) {
        toast.error(
          response.data.message || `Failed to delete ${getContentTypeLabel()}`
        );
      } else {
        toast.success(`${getContentTypeLabel()} deleted successfully`);
        fetchData();
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(
        error.response?.data?.message ||
          `Failed to delete ${getContentTypeLabel()}`
      );
    }
  };

  const handlePageChange = (page) => {
    handlePaginationChange(page);
  };

  const handleContentTypeChange = (type) => {
    setActiveContentType(type);
    setActiveTab("list");
    setCurrentEditId(null);
    formik.resetForm();
  };

  const truncateContent = (content, maxLength = 100) => {
    if (!content) return "-";
    const strippedContent = content.replace(/<[^>]*>/g, "");
    return strippedContent.length > maxLength
      ? `${strippedContent.substring(0, maxLength)}...`
      : strippedContent;
  };

  return (
    <div className="w-full">
      <div className="mb-4 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold mb-1">Master Panel</h2>
          <p className="text-md font-semibold">
            Return Policy / Note Management
          </p>
        </div>
      </div>

      {/* Main Tabs for Content Type */}
      <div className="mb-4">
        <Tabs value={activeContentType} onValueChange={handleContentTypeChange}>
          <div className="flex items-center justify-between gap-4 w-full overflow-x-auto py-2 no-scrollbar">
            <TabsList className="flex-shrink-0">
              <TabsTrigger value="returnPolicy">Return Policies</TabsTrigger>
              <TabsTrigger value="note">Notes</TabsTrigger>
            </TabsList>

            {/* Sub-tabs for List/Create */}
            <div className="flex items-center gap-4">
              {/* <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="flex-shrink-0"
              >
                <TabsList>
                  <TabsTrigger value="list">
                    {getContentTypeLabel()} List
                  </TabsTrigger>
                  <TabsTrigger
                    value="create"
                    disabled={!currentEditId && activeTab !== "create"}
                  >
                    {currentEditId
                      ? `Edit ${getContentTypeLabel()}`
                      : `Create ${getContentTypeLabel()}`}
                  </TabsTrigger>
                </TabsList>
              </Tabs> */}

              <div className="flex items-center gap-4">
                <div className="relative flex items-center w-full max-w-[250px] min-w-[180px]">
                  <div className="absolute left-3 text-gray-400">
                    <FiSearch className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    name="search"
                    value={filters.search}
                    onChange={handleFilterChangeHook}
                    placeholder="Search ..."
                    autoComplete="off"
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
                <Button
                  className="flex-shrink-0 addButton truncate bg-Lime flex items-center gap-2"
                  onClick={openAddForm}
                >
                  <FiPlus /> Create {getContentTypeLabel()}
                </Button>
              </div>
            </div>
          </div>
        </Tabs>
      </div>

      {/* Content based on active tab */}
      <Tabs value={activeTab}>
        {/* List View */}
        <TabsContent value="list">
          <div className="rounded-xl border">
            <div className="relative mb-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    {[
                      "Title",
                      "Slug",
                      "Content",
                      "Created At",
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
                      <TableCell colSpan={6} className="h-20 text-center">
                        <DataLoading />
                      </TableCell>
                    </TableRow>
                  ) : data?.length > 0 ? (
                    data.map((item) => (
                      <TableRow key={item.id} className="text-center">
                        <TableCell className="min-w-[200px] text-left">
                          {item.title}
                        </TableCell>

                        <TableCell className="min-w-[180px] text-left">
                          <div className="flex items-start justify-start gap-1 truncate">
                            {item.policySlug || item.noteSlug || "-"}
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(
                                  item.policySlug || item.noteSlug || "-"
                                );
                                toast("Copied to clipboard !!");
                              }}
                              className="p-1 rounded hover:bg-gray-100 cp"
                              title="Copy to clipboard"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <rect
                                  x="9"
                                  y="9"
                                  width="13"
                                  height="13"
                                  rx="2"
                                  ry="2"
                                ></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                              </svg>
                            </button>
                          </div>
                        </TableCell>

                        <TableCell className="min-w-[300px] text-left">
                          <div className="max-h-20 overflow-hidden">
                            {truncateContent(item.content)}
                          </div>
                          {item.content &&
                            item.content.replace(/<[^>]*>/g, "").length >
                              100 && (
                              <Button
                                variant="link"
                                className="text-blue-500 p-0 ml-1 h-auto text-xs"
                                onClick={() => openEditForm(item.id)}
                              >
                                Show More
                              </Button>
                            )}
                        </TableCell>

                        <TableCell className="min-w-[140px] text-balance">
                          {new Date(item.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </TableCell>

                        <TableCell className="min-w-[80px]">
                          <Switch
                            checked={item.isActive}
                            onCheckedChange={() =>
                              handleToggleStatus(item.id, item.isActive)
                            }
                            disabled={togglingIds[item.id]}
                          />
                        </TableCell>

                        <TableCell className="min-w-[120px]">
                          <div className="flex items-center justify-center gap-2">
                            <Button
                              variant="edit"
                              size="sm"
                              onClick={() => openEditForm(item.id)}
                              className="text-xs md:text-sm px-6"
                            >
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              className="text-xs md:text-sm px-2 rounded-sm hover:shadow-xl"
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
                      <TableCell colSpan={6} className="h-24 text-center">
                        <div className="flex justify-center items-center">
                          <span className="text-gray-500">
                            No {getContentTypeLabel()} Available
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="p-2 md:p-4 border-t">
              <PaginationComponent
                currentPage={Number(pagination.currentPage) || 1}
                totalPages={pagination.totalPages || 1}
                totalCount={pagination.totalCount || 0}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        </TabsContent>

        {/* Create/Edit Form */}
        <TabsContent value="create">
          <div className="rounded-xl border p-3 sm:p-6 bg-white">
            <form onSubmit={formik.handleSubmit}>
              <div className="grid gap-6 py-4">
                {/* Title Field */}
                <div className="grid grid-cols-3 items-center gap-4">
                  <Label htmlFor="title" className="text-right">
                    Title
                  </Label>
                  <div className="col-span-3">
                    <Input
                      id="title"
                      name="title"
                      value={formik.values.title}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      placeholder={`Enter ${getContentTypeLabel().toLowerCase()} title`}
                    />
                    {formik.errors.title && formik.touched.title && (
                      <div className="text-red-500 text-sm mt-1">
                        {formik.errors.title}
                      </div>
                    )}
                  </div>
                </div>

                {/* Content Field with Jodit Editor */}
                <div className="grid grid-cols-3 items-start gap-4">
                  <Label htmlFor="content" className="text-right mt-2">
                    Content
                  </Label>
                  <div className="col-span-3">
                    <JoditEditor
                      ref={editorContent}
                      config={config}
                      value={formik.values.content}
                      onBlur={() => formik.setFieldTouched("content", true)}
                      onChange={(newContent) =>
                        formik.setFieldValue("content", newContent)
                      }
                    />
                    {formik.errors.content && formik.touched.content && (
                      <div className="text-red-500 text-sm mt-1">
                        {formik.errors.content}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-4 mt-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setActiveTab("list");
                    setCurrentEditId(null);
                    formik.resetForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? "Saving..."
                    : currentEditId
                    ? "Update"
                    : "Save"}
                </Button>
              </div>
            </form>
          </div>
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this{" "}
              {getContentTypeLabel().toLowerCase()}? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReturnOrNote;

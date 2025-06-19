import React from "react";
import { Button } from "../../../../components/ui/button";
import { FiBarChart2, FiBox, FiGift, FiHome, FiMessageCircle, FiPackage, FiPlus, FiSettings, FiShoppingCart, FiTag, FiTrash2, FiUsers } from "react-icons/fi";
import { Skeleton } from "../../../../components/ui/skeleton";
import {
  getAllPermissions,
  getPermissionById,
  updatePermission,
  createPermission,
  deletePermission,
  assignPermissionsToAdmin,
  removePermissionsFromAdmin,
} from "../../../../api/Admin/PermissionApi";
import { useState } from "react";
import { useEffect } from "react";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { useFormik } from "formik";
import * as Yup from "yup";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../../components/ui/dialog";
import { Checkbox } from "../../../../components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../../components/ui/select";
import { fetchStaff } from "../../../../api/Admin/AuthApi";
import { SlSettings } from "react-icons/sl";

const menuItems = [
  {
    icon: <FiHome />,
    label: "Dashboard",
    link: "/admin/dashboard",
    permission: "dashboard",
  },
  {
    icon: <FiBox />,
    label: "Master Panel",
    permission: "master-panel",
    subItems: [
      {
        icon: <FiBox />,
        label: "Material Type",
        link: "/admin/master-panel/material-type",
        permission: "material-type",
      },
      {
        icon: <FiBox />,
        label: "Jewellery Type",
        link: "/admin/master-panel/jewellery-type",
        permission: "jewellery-type",
      },
      {
        icon: <FiBox />,
        label: "Material Color",
        link: "/admin/master-panel/material-color",
        permission: "material-color",
      },
      {
        icon: <FiBox />,
        label: "Metal Master",
        link: "/admin/master-panel/metal-master",
        permission: "metal-master",
      },
      {
        icon: <FiBox />,
        label: "Gemstone Master",
        link: "/admin/master-panel/gemstone-master",
        permission: "gemstone-master",
      },
      {
        icon: <FiBox />,
        label: "Making Charge Master",
        link: "/admin/master-panel/making-charge-master",
        permission: "making-charge-master",
      },
      {
        icon: <FiBox />,
        label: "Product Style",
        link: "/admin/master-panel/product-style",
        permission: "product-style",
      },
      {
        icon: <FiBox />,
        label: "Collections",
        link: "/admin/master-panel/collections",
        permission: "collections",
      },
      {
        icon: <FiBox />,
        label: "Product Variant Size",
        link: "/admin/master-panel/product-variant-size",
        permission: "product-variant-size",
      },
      {
        icon: <FiBox />,
        label: "Occasion",
        link: "/admin/master-panel/occasion",
        permission: "occasion",
      },
      {
        icon: <FiBox />,
        label: "Global Discount",
        link: "/admin/master-panel/global-discount",
        permission: "global-discount",
      },
    ],
  },
  {
    icon: <FiShoppingCart />,
    label: "Products",
    permission: "products",
    subItems: [
      {
        icon: <FiBox />,
        label: "All Products",
        link: "/admin/product/all-products",
        permission: "all-products",
      },
      {
        icon: <FiBox />,
        label: "Draft Products",
        link: "/admin/product/draft-products",
        permission: "draft-products",
      },
      {
        icon: <FiBox />,
        label: "Low & Out of Stock",
        link: "/admin/product/low-and-out-of-stock-products",
        permission: "low-stock-products",
      },
    ],
  },
  {
    icon: <FiPackage />,
    label: "Orders",
    link: "/admin/orders",
    permission: "orders",
  },
  // {
  //   icon: <FiGift />,
  //   label: "Custom",
  //   link: "/admin/custom-orders",
  //   permission: "custom-orders",
  // },
  {
    icon: <FiUsers />,
    label: "Manage Customer",
    link: "/admin/manage-customer",
    permission: "manage-customer",
  },
  {
    icon: <FiTag />,
    label: "Coupons",
    link: "/admin/coupon",
    permission: "coupon",
  },
  // {
  //   icon: <FiGift />,
  //   label: "Promotions",
  //   link: "/admin/promotions",
  //   permission: "promotions",
  // },
  {
    icon: <FiMessageCircle />,
    label: "Reviews & Ratings",
    link: "/admin/reviews-and-ratings",
    permission: "reviews-and-ratings",
  },
  {
    icon: <FiSettings />,
    label: "Support",
    link: "/admin/support",
    permission: "support",
  },
  {
    icon: <SlSettings />,
    label: "CMS",
    permission: "cms",
    subItems: [
      {
        icon: <FiBox />,
        label: "Banners",
        link: "/admin/cms/banners",
        permission: "banners",
      },
    ],
  },
  {
    icon: <FiSettings />,
    label: "RBAC",
    permission: "rbac",
    subItems: [
      {
        icon: <FiBox />,
        label: "Roles",
        link: "/admin/rbac/roles",
        permission: "roles",
      },
      {
        icon: <FiBox />,
        label: "Permissions",
        link: "/admin/rbac/permissions",
        permission: "permissions",
      },
      {
        icon: <FiBox />,
        label: "Staff",
        link: "/admin/rbac/staff",
        permission: "staff",
      },
    ],
  },
  {
    icon: <FiBarChart2 />,
    label: "Report & Analytics",
    link: "/admin/analytics",
    permission: "analytics",
  },
];

const Permission = () => {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentPermissionId, setCurrentPermissionId] = useState(null);
  const [staff, setStaff] = useState([]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [permissionToDelete, setPermissionToDelete] = useState(null);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState([]);

  const validationSchema = Yup.object({
    name: Yup.string()
      .required("Name is required")
      .matches(/^[a-z-]+$/, "Name must be lowercase with hyphens only"),
    label: Yup.string().required("Label is required"),
    module: Yup.string().required("Module is required"),
  });

  const formik = useFormik({
    initialValues: {
      name: "",
      label: "",
      module: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        if (isEditMode) {
          await updatePermission(currentPermissionId, values);
          toast.success("Permission updated successfully");
        } else {
          await createPermission(values);
          toast.success("Permission created successfully");
        }
        fetchData();
        setIsDialogOpen(false);
        formik.resetForm();
      } catch (error) {
        toast.error(error.response?.data?.message || "An error occurred");
      }
    },
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getAllPermissions();
      setPermissions(res.data);

      const response = await fetchStaff();
      setStaff(response.data.data.staff || []);
    } catch (err) {
      console.log(err.message);
      toast.error("Failed to fetch data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleEditPermission = async (id) => {
    try {
      setCurrentPermissionId(id);
      const res = await getPermissionById(id);
      formik.setValues({
        name: res.data.name,
        label: res.data.label,
        module: res.data.module,
      });
      setIsEditMode(true);
      setIsDialogOpen(true);
    } catch (error) {
      toast.error("Failed to fetch permission details");
    }
  };

  const handleAddPermission = () => {
    setIsEditMode(false);
    setCurrentPermissionId(null);
    formik.resetForm();
    setIsDialogOpen(true);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteClick = (id) => {
    setPermissionToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (permissionToDelete) {
      await handleDelete(permissionToDelete);
      setDeleteConfirmOpen(false);
      setPermissionToDelete(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await deletePermission(id);
      if (response.status === 200) {
        toast.success("Permission deleted successfully");
        fetchData();
      } else {
        toast.error(response.data.message || "Failed to delete Permission");
      }
    } catch (error) {
      console.log("Delete error:", error);
      toast.error(
        error.response?.data?.message || "Failed to delete Permission"
      );
    }
  };

  const handleStaffChange = (staffId) => {
    const selected = staff.find((s) => s.id === staffId);
    setSelectedStaff(selected);

    // Get all permission IDs the staff has (from role and extraPermissions)
    const staffPermissions = [
      ...(selected?.role?.permissions || []).map((p) => p.id),
      ...(selected?.extraPermissions || []).map((p) => p.id),
    ];

    setSelectedPermissions(staffPermissions);
  };

  const handlePermissionToggle = async (permissionId) => {
    if (!selectedStaff) return;

    try {
      const isCurrentlyAssigned = selectedPermissions.includes(permissionId);

      if (isCurrentlyAssigned) {
        // Remove permission
        await removePermissionsFromAdmin(selectedStaff.id, [permissionId]);
        setSelectedPermissions(
          selectedPermissions.filter((id) => id !== permissionId)
        );
        toast.success("Permission removed successfully");
      } else {
        // Add permission
        await assignPermissionsToAdmin(selectedStaff.id, [permissionId]);
        setSelectedPermissions([...selectedPermissions, permissionId]);
        toast.success("Permission assigned successfully");
      }

      setTimeout(() => {
        fetchData();
      }, 1000);
    } catch (error) {
      toast.error("Failed to update permissions");
      console.log(error);
    }
  };

  const getAllPermissionItems = () => {
    const allItems = [];

    menuItems.forEach((item) => {
      if (item.link) {
        // It's a main menu item with direct permission
        allItems.push({
          module: item.label,
          permission: item.permission,
          label: item.label,
        });
      }

      if (item.subItems) {
        item.subItems.forEach((subItem) => {
          allItems.push({
            module: item.label,
            permission: subItem.permission,
            label: subItem.label,
          });
        });
      }
    });

    return allItems;
  };

  const getPermissionsForModule = (moduleName) => {
    if (!moduleName) return [];

    const module = menuItems.find((item) => item.label === moduleName);
    if (!module) return [];

    const permissions = [];

    // Add main permission if exists
    if (module.link) {
      permissions.push({
        permission: module.permission,
        label: module.label,
      });
    }

    // Add sub items permissions
    if (module.subItems) {
      module.subItems.forEach((item) => {
        permissions.push({
          permission: item.permission,
          label: item.label,
        });
      });
    }

    return permissions;
  };

  return (
    <>
      <div className="w-full poppins">
        <div className="mb-4">
          <h2 className="text-2xl font-semibold mb-4">RBAC</h2>
          <div className="flex flex-row items-center justify-between gap-4">
            <p className="text-md font-semibold ">Permissions</p>
            <div className="flex items-center gap-2">
              <div className="mr-4">
                <Select onValueChange={handleStaffChange}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Select staff" />
                  </SelectTrigger>
                  <SelectContent>
                    {staff.map((staffMember) => (
                      <SelectItem key={staffMember.id} value={staffMember.id}>
                        {staffMember.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                className="addButton bg-Lime text-black"
                onClick={handleAddPermission}
              >
                <FiPlus />
                Add Permission
              </Button>
            </div>
          </div>
        </div>

        <div
          className="grid gap-4 bg-[#f0f6f9]"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
          }}
        >
          {loading ? (
            <>
              <div className="cardBG rounded-3xl shadow-md p-5 w-full relative">
                <div className="absolute top-3 right-3 flex gap-2">
                  <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                  <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                </div>
                <Skeleton className="h-6 w-1/3 mb-2" />
                <div>
                  <Skeleton className="h-4 w-1/4 mb-1" />
                  <div className="flex flex-wrap gap-2">
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                </div>
              </div>

              <div className="cardBG rounded-3xl shadow-md p-5 w-full relative">
                <div className="absolute top-3 right-3 flex gap-2">
                  <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                  <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                </div>
                <Skeleton className="h-6 w-1/3 mb-2" />
                <div>
                  <Skeleton className="h-4 w-1/4 mb-1" />
                  <div className="flex flex-wrap gap-2">
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                </div>
              </div>

              <div className="cardBG rounded-3xl shadow-md p-5 w-full relative">
                <div className="absolute top-3 right-3 flex gap-2">
                  <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                  <Skeleton className="h-8 w-8 rounded-sm border border-[#979797]" />
                </div>
                <Skeleton className="h-6 w-1/3 mb-2" />
                <div>
                  <Skeleton className="h-4 w-1/4 mb-1" />
                  <div className="flex flex-wrap gap-2">
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                </div>
              </div>
            </>
          ) : permissions.length > 0 ? (
            permissions.map((item, index) => (
              <div
                key={index}
                className="cardBG rounded-3xl shadow-md p-5 w-full relative"
              >
                <div className="absolute top-3 right-3 flex gap-2">
                  <Button
                    variant={"edit"}
                    className="p-1 border border-[#979797]"
                    onClick={() => handleEditPermission(item.id)}
                  >
                    <Pencil size={16} />
                  </Button>

                  <Button
                    variant="edit"
                    className="text-[10px] md:text-sm px-2 rounded-sm hover:shadow-xl border border-[#979797]"
                    onClick={() => handleDeleteClick(item.id)}
                  >
                    <FiTrash2 />
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  {selectedStaff && (
                    <Checkbox
                      checked={selectedPermissions.includes(item.id)}
                      onCheckedChange={() => handlePermissionToggle(item.id)}
                    />
                  )}
                  <h2 className="text-lg font-semibold ">{item.label}</h2>
                </div>

                <div className="mt-4">
                  <span className="font-medium text-black text-sm block mb-2">
                    Roles Assigned
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {item.roles?.length > 0 ? (
                      item.roles.map((ro, i) => (
                        <span
                          key={i}
                          className="text-xs bg-white px-3 py-1 rounded-full drop-shadow-md"
                        >
                          {ro.role?.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs bg-white px-3 py-1 rounded-full drop-shadow-md">
                        No roles assigned
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center text-2xl py-10 text-gray-500">
              No data available
            </div>
          )}
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? "Edit Permission" : "Create Permission"}
            </DialogTitle>
            <DialogDescription>
              {isEditMode
                ? "Update the permission details below"
                : "Fill in the details to create a new permission"}
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={formik.handleSubmit}
            autoComplete="off"
            className="space-y-4"
          >
            <div>
              <Select
                name="module"
                value={formik.values.module}
                onValueChange={(value) => formik.setFieldValue("module", value)}
              >
                <SelectTrigger className="w-full InputShadow">
                  <SelectValue placeholder="Select module" />
                </SelectTrigger>
                <SelectContent>
                  {menuItems.map((item) => (
                    <SelectItem key={item.permission} value={item.label}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formik.touched.module && formik.errors.module && (
                <div className="text-red-500 text-xs mt-1">
                  {formik.errors.module}
                </div>
              )}
            </div>

            <div>
              <Select
                name="name"
                value={formik.values.name}
                onValueChange={(value) => {
                  formik.setFieldValue("name", value);
                  // Automatically set the label based on selected permission
                  const selectedItem = getAllPermissionItems().find(
                    (p) => p.permission === value
                  );
                  if (selectedItem) {
                    formik.setFieldValue("label", selectedItem.label);
                  }
                }}
                disabled={!formik.values.module}
              >
                <SelectTrigger className="w-full InputShadow">
                  <SelectValue placeholder="Select permission" />
                </SelectTrigger>
                <SelectContent>
                  {getPermissionsForModule(formik.values.module).map((item) => (
                    <SelectItem key={item.permission} value={item.permission}>
                      {item.label} ({item.permission})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formik.touched.name && formik.errors.name && (
                <div className="text-red-500 text-xs mt-1">
                  {formik.errors.name}
                </div>
              )}
            </div>

            <div>
              <input
                type="text"
                name="label"
                placeholder="Display Label"
                className="w-full px-4 py-2 rounded-md text-sm InputShadow focus:outline-none"
                value={formik.values.label}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                readOnly 
              />
              {formik.touched.label && formik.errors.label && (
                <div className="text-red-500 text-xs mt-1">
                  {formik.errors.label}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  formik.resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit">
                {isEditMode ? "Update Permission" : "Create Permission"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this permission? This action
              cannot be undone.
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
    </>
  );
};

export default Permission;

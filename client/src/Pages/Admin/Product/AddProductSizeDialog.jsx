import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../components/ui/dialog";
import { Label } from "../../../components/ui/label";
import { Input } from "../../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Button } from "../../../components/ui/button";
import { useFormik } from "formik";
import * as Yup from "yup";
import { toast } from "sonner";
import { createProductSize } from "../../../api/Admin/ProductApi";

const sizeValidationSchema = Yup.object().shape({
  label: Yup.string().required("Label is required"),
  unit: Yup.string().required("Unit is required"),
  circumference: Yup.string().nullable(),
});

const AddProductSizeDialog = ({ onSuccess, children }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      label: "",
      unit: "",
      circumference: "",
    },
    validationSchema: sizeValidationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        setLoading(true);
        // Convert empty circumference to null
        const payload = {
          ...values,
          circumference: values.circumference === "" ? null : values.circumference,
        };

        const response = await createProductSize(payload);

        if (response.status === 201) {
          toast.success("Product size created successfully");
          resetForm();
          setOpen(false);
          onSuccess();
        } else {
          toast.error(response.data?.message || "Failed to create product size");
        }
      } catch (error) {
        console.error("Error:", error);
        toast.error(
          error.response?.data?.message || "Failed to create product size"
        );
      } finally {
        setLoading(false);
      }
    },
  });

  const resetForm = () => {
    formik.resetForm();
  };

  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add New Product Size</DialogTitle>
        </DialogHeader>
        <form onSubmit={formik.handleSubmit} autoComplete="off">
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="label">Label</Label>
              <Input
                id="label"
                name="label"
                placeholder="Enter size label (e.g., 9)"
                value={formik.values.label}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.label && formik.errors.label && (
                <p className="text-xs text-red-500 -mt-1">
                  {formik.errors.label}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="unit">Unit</Label>
              <Select
                value={formik.values.unit}
                onValueChange={(value) =>
                  formik.setFieldValue("unit", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MM">MM</SelectItem>
                  <SelectItem value="CM">CM</SelectItem>
                  <SelectItem value="INCH">INCH</SelectItem>
                  <SelectItem value="US">US</SelectItem>
                </SelectContent>
              </Select>
              {formik.touched.unit && formik.errors.unit && (
                <p className="text-xs text-red-500 -mt-1">
                  {formik.errors.unit}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="circumference">
                Circumference (optional)
              </Label>
              <Input
                id="circumference"
                name="circumference"
                type="text"
                placeholder="Enter circumference (e.g., 23.5 cm)"
                value={formik.values.circumference}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                onWheel={(e) => e.target.blur()}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                  }
                }}
                className="no-spinners"
              />
              {formik.touched.circumference &&
                formik.errors.circumference && (
                  <p className="text-xs text-red-500 -mt-1">
                    {formik.errors.circumference}
                  </p>
                )}
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddProductSizeDialog;
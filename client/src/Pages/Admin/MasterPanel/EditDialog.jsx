import { useFormik } from "formik";
import * as Yup from "yup";
import { useEffect, useState } from "react";
import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { toast } from "react-toastify";
import {
  getGemstoneVariantById,
  updateGemstoneVariant,
} from "../../../api/Admin/GemstoneApi";

const validationSchema = Yup.object().shape({
  gemstoneTypeId: Yup.string().required("Gemstone Type is required"),
  origin: Yup.string().required("Origin is required"),
  clarity: Yup.string().required("Clarity is required"),
  cut: Yup.string().required("Cut is required"),
  shape: Yup.string().required("Shape is required"),
  color: Yup.string().required("Color is required"),
  gemstonePrice: Yup.number()
    .required("Gemstone Price is required")
    .typeError("Must be a number")
    .positive("Must be greater than 0"),
  height: Yup.number().required("Height is required").positive(),
  width: Yup.number().required("Width is required").positive(),
  depth: Yup.number().required("Depth is required").positive(),
  certification: Yup.string().required("Certification is required"),
  certificateNumber: Yup.string().required("Certificate Number is required"),
});

const EditDialog = ({
  isOpen,
  onOpenChange,
  gemstoneId,
  gemstoneType,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: {
      gemstoneTypeId: "",
      origin: "",
      clarity: "",
      cut: "",
      shape: "",
      color: "",
      gemstonePrice: "",
      height: "",
      width: "",
      depth: "",
      certification: "",
      certificateNumber: "",
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const payload = {
          ...values,
          gemstonePrice: Number(values.gemstonePrice),
          height: Number(values.height),
          width: Number(values.width),
          depth: Number(values.depth),
        };
        const res = await updateGemstoneVariant(gemstoneId, payload);
        if (res.status === 200) {
          toast.success("Gemstone variant updated successfully");
          onOpenChange(false);
          onSuccess();
        } else {
          toast.error(res.data.message || "Failed to update gemstone variant");
        }
      } catch (error) {
        console.error("Error updating gemstone variant:", error);
        toast.error(
          error.response?.data?.message || "Failed to update gemstone variant"
        );
      } finally {
        setLoading(false);
      }
    },
  });

  const fetchGemstoneData = async () => {
    try {
      setLoading(true);
      const response = await getGemstoneVariantById(gemstoneId);
      const data = response.data.data;
      formik.setValues({
        gemstoneTypeId: data.gemstoneTypeId,
        origin: data.origin,
        clarity: data.clarity,
        cut: data.cut,
        shape: data.shape,
        color: data.color,
        gemstonePrice: data.gemstonePrice,
        height: data.height,
        width: data.width,
        depth: data.depth,
        certification: data.certification,
        certificateNumber: data.certificateNumber,
      });
    } catch (error) {
      console.log("Error fetching gemstone data:", error);
      toast.error("Failed to fetch gemstone data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && gemstoneId) {
      fetchGemstoneData();
    }
  }, [isOpen, gemstoneId]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Gemstone Variant</DialogTitle>
          <DialogDescription>
            Update the details of this gemstone variant
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={formik.handleSubmit} autoComplete="off" className="grid gap-4 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="gemstoneTypeId">Gemstone Type</Label>
              <Select
                value={formik.values.gemstoneTypeId}
                onValueChange={(value) =>
                  formik.setFieldValue("gemstoneTypeId", value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select gemstone type" />
                </SelectTrigger>
                <SelectContent>
                  {gemstoneType.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formik.touched.gemstoneTypeId &&
                formik.errors.gemstoneTypeId && (
                  <p className="text-red-500 text-xs -mt-1">
                    {formik.errors.gemstoneTypeId}
                  </p>
                )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="origin">Origin Type</Label>
              <Select
                value={formik.values.origin}
                onValueChange={(value) => formik.setFieldValue("origin", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select origin type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NATURAL">Natural</SelectItem>
                  <SelectItem value="LAB_GROWN">Lab Grown</SelectItem>
                  <SelectItem value="TREATED">Treated</SelectItem>
                  <SelectItem value="SYNTHETIC">Synthetic</SelectItem>
                  <SelectItem value="MOISSANITE">Moissanite</SelectItem>
                </SelectContent>
              </Select>
              {formik.touched.origin && formik.errors.origin && (
                <p className="text-red-500 text-xs -mt-1">{formik.errors.origin}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="clarity">Clarity</Label>
              <Input
                id="clarity"
                name="clarity"
                value={formik.values.clarity}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="e.g. VVS1, VS2"
                
              />
              {formik.touched.clarity && formik.errors.clarity && (
                <p className="text-red-500 text-xs -mt-1">{formik.errors.clarity}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cut">Cut</Label>
              <Input
                id="cut"
                name="cut"
                value={formik.values.cut}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="e.g. Excellent, Very Good, Good"
                
              />
              {formik.touched.cut && formik.errors.cut && (
                <p className="text-red-500 text-xs -mt-1">{formik.errors.cut}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="shape">Shape</Label>
              <Input
                id="shape"
                name="shape"
                value={formik.values.shape}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="e.g. Round, Oval"
                
              />
              {formik.touched.shape && formik.errors.shape && (
                <p className="text-red-500 text-xs -mt-1">{formik.errors.shape}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">Color</Label>
              <Input
                id="color"
                name="color"
                value={formik.values.color}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="e.g. Red, Blue"
                
              />
              {formik.touched.color && formik.errors.color && (
                <p className="text-red-500 text-xs -mt-1">{formik.errors.color}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gemstonePrice">Gemstone Price (₹)</Label>
              <Input
                id="gemstonePrice"
                name="gemstonePrice"
                type="number"
                step="0.01"
                value={formik.values.gemstonePrice}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter gemstone price"
                
              />
              {formik.touched.gemstonePrice && formik.errors.gemstonePrice && (
                <p className="text-red-500 text-xs -mt-1">
                  {formik.errors.gemstonePrice}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Dimensions (mm)</Label>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Input
                    placeholder="Height"
                    name="height"
                    type="number"
                    step="0.1"
                    value={formik.values.height}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.touched.height && formik.errors.height && (
                    <div className="text-red-500 text-xs -mt-1 mt-1">
                      {formik.errors.height}
                    </div>
                  )}
                </div>

                <div>
                  <Input
                    placeholder="Width"
                    name="width"
                    type="number"
                    step="0.1"
                    value={formik.values.width}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.touched.width && formik.errors.width && (
                    <div className="text-red-500 text-xs -mt-1 mt-1">
                      {formik.errors.width}
                    </div>
                  )}
                </div>

                <div>
                  <Input
                    placeholder="Depth"
                    name="depth"
                    type="number"
                    step="0.1"
                    value={formik.values.depth}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.touched.depth && formik.errors.depth && (
                    <div className="text-red-500 text-xs -mt-1 mt-1">
                      {formik.errors.depth}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="certification">Certification</Label>
              <Input
                id="certification"
                name="certification"
                value={formik.values.certification}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="e.g. GIA, IGI"
                
              />
              {formik.touched.certification && formik.errors.certification && (
                <p className="text-red-500 text-xs -mt-1">
                  {formik.errors.certification}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="certificateNumber">Certificate Number</Label>
              <Input
                id="certificateNumber"
                name="certificateNumber"
                value={formik.values.certificateNumber}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder="Enter certificate number"
                
              />
              {formik.touched.certificateNumber &&
                formik.errors.certificateNumber && (
                  <p className="text-red-500 text-xs -mt-1">
                    {formik.errors.certificateNumber}
                  </p>
                )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-2 mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto"
            >
              {loading ? "Updating..." : "Update Gemstone"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditDialog;

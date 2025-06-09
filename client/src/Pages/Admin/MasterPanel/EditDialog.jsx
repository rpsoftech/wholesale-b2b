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

const EditDialog = ({
  isOpen,
  onOpenChange,
  gemstoneId,
  gemstoneType,
  onSuccess,
}) => {
  const [formData, setFormData] = useState({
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
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && gemstoneId) {
      fetchGemstoneData();
    }
  }, [isOpen, gemstoneId]);

  const fetchGemstoneData = async () => {
    try {
      setLoading(true);
      const response = await getGemstoneVariantById(gemstoneId);
      const data = response.data.data;
      setFormData({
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
      console.error("Error fetching gemstone data:", error);
      toast.error("Failed to fetch gemstone data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSelectChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const formDataToSend = {
        gemstoneTypeId: formData.gemstoneTypeId,
        origin: formData.origin,
        clarity: formData.clarity,
        cut: formData.cut,
        shape: formData.shape,
        color: formData.color,
        gemstonePrice: Number(formData.gemstonePrice),
        height: Number(formData.height),
        width: Number(formData.width),
        depth: Number(formData.depth),
        certification: formData.certification,
        certificateNumber: formData.certificateNumber,
      };

      const res = await updateGemstoneVariant(gemstoneId, formDataToSend);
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
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Gemstone Variant</DialogTitle>
          <DialogDescription>
            Update the details of this gemstone variant
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="gemstoneTypeId">Gemstone Type</Label>
              <Select
                value={formData.gemstoneTypeId}
                onValueChange={(value) =>
                  handleSelectChange("gemstoneTypeId", value)
                }
                required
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="origin">Origin Type</Label>
              <Select
                value={formData.origin}
                onValueChange={(value) => handleSelectChange("origin", value)}
                required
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
            </div>

            <div className="space-y-2">
              <Label htmlFor="clarity">Clarity</Label>
              <Input
                id="clarity"
                name="clarity"
                value={formData.clarity}
                onChange={handleInputChange}
                placeholder="e.g. VVS1, VS2"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cut">Cut</Label>
              <Input
                id="cut"
                name="cut"
                value={formData.cut}
                onChange={handleInputChange}
                placeholder="e.g. Excellent, Very Good, Good"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="shape">Shape</Label>
              <Input
                id="shape"
                name="shape"
                value={formData.shape}
                onChange={handleInputChange}
                placeholder="e.g. Round, Oval"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="color">Color</Label>
              <Input
                id="color"
                name="color"
                value={formData.color}
                onChange={handleInputChange}
                placeholder="e.g. Red, Blue"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gemstonePrice">Gemstone Price (₹)</Label>
              <Input
                id="gemstonePrice"
                name="gemstonePrice"
                type="number"
                value={formData.gemstonePrice}
                onChange={handleInputChange}
                placeholder="Enter gemstone price"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Dimensions (mm)</Label>
              <div className="grid grid-cols-3 gap-2">
                <Input
                  placeholder="Height"
                  name="height"
                  type="number"
                  step="0.1"
                  value={formData.height}
                  onChange={handleInputChange}
                  required
                />
                <Input
                  placeholder="Width"
                  name="width"
                  type="number"
                  step="0.1"
                  value={formData.width}
                  onChange={handleInputChange}
                  required
                />
                <Input
                  placeholder="Depth"
                  name="depth"
                  type="number"
                  step="0.1"
                  value={formData.depth}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="certification">Certification</Label>
              <Input
                id="certification"
                name="certification"
                value={formData.certification}
                onChange={handleInputChange}
                placeholder="e.g. GIA, IGI"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="certificateNumber">Certificate Number</Label>
              <Input
                id="certificateNumber"
                name="certificateNumber"
                value={formData.certificateNumber}
                onChange={handleInputChange}
                placeholder="Enter certificate number"
                required
              />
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
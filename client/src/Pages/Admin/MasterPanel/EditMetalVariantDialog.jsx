import { useEffect, useState } from "react";
import { getMetalVariantById, updateMetalVariant, } from "../../../api/Admin/MetalApi";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import DataLoading from "../../../components/Loaders/DataLoading";
import { Label } from "../../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select";
import { Input } from "../../../components/ui/input";
import { toast } from "sonner";

const EditMetalVariantDialog = ({ variantId, metalTypes, fetchData, activeTab }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    metalTypeId: "",
    purityLabel: "",
    metalPriceInGram: "",
    byBackPrice: ""
  });

  useEffect(() => {
    if (open && variantId) {
      const fetchVariantData = async () => {
        setLoading(true);
        try {
          const response = await getMetalVariantById(variantId);
          if (response.data.success) {
            const variant = response.data.data;
            setFormData({
              metalTypeId: variant.metalTypeId,
              purityLabel: variant.purityLabel,
              metalPriceInGram: variant.metalPriceInGram,
              byBackPrice: variant.byBackPrice || ""
            });
          } else {
            toast.error(response.data.message || "Failed to fetch variant data");
          }
        } catch (error) {
          console.error("Fetch error:", error);
          toast.error(error.response?.data?.message || "Failed to fetch variant data");
        } finally {
          setLoading(false);
        }
      };
      fetchVariantData();
    }
  }, [open, variantId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (value) => {
    setFormData(prev => ({
      ...prev,
      metalTypeId: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await updateMetalVariant(variantId, formData);
      if (response.data.success) {
        toast.success("Metal variant updated successfully");
        fetchData(1, activeTab);
        setOpen(false);
      } else {
        toast.error(response.data.message || "Failed to update metal variant");
      }
    } catch (error) {
      console.error("Update error:", error);
      toast.error(error.response?.data?.message || "Failed to update metal variant");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="edit"
          size="sm"
          className="text-xs md:text-sm px-6"
          onClick={() => setOpen(true)}
        >
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Metal Variant</DialogTitle>
        </DialogHeader>
        {loading ? (
          <DataLoading />
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="metalTypeId" className="text-left">
                Metal Type
              </Label>
              <Select
                value={formData.metalTypeId}
                onValueChange={handleSelectChange}
                required
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select metal type" />
                </SelectTrigger>
                <SelectContent>
                  {metalTypes.map((metal) => (
                    <SelectItem key={metal.id} value={metal.id}>
                      {metal.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="purityLabel" className="text-left">
                Purity Label
              </Label>
              <Input
                id="purityLabel"
                name="purityLabel"
                value={formData.purityLabel}
                onChange={handleChange}
                placeholder="e.g. 22k, 24k"
                className="col-span-3"
                required
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="metalPriceInGram" className="text-left">
                Unit Price/gm
              </Label>
              <Input
                id="metalPriceInGram"
                name="metalPriceInGram"
                type="number"
                value={formData.metalPriceInGram}
                onChange={handleChange}
                placeholder="Enter price in ₹"
                className="col-span-3"
                required
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="byBackPrice" className="text-left">
                Buy Back Price/gm
              </Label>
              <Input
                id="byBackPrice"
                name="byBackPrice"
                type="number"
                value={formData.byBackPrice}
                onChange={handleChange}
                placeholder="Enter buy back price in ₹"
                className="col-span-3"
                required
              />
            </div>
            
            <div className="flex justify-end gap-2 mt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EditMetalVariantDialog;
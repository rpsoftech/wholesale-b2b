import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { Textarea } from "../../../components/ui/textarea";
import { Label } from "../../../components/ui/label";
import { UploadCloud } from "lucide-react";
import { Checkbox } from "../../../components/ui/checkbox";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { Button } from "../../../components/ui/button";
import { getMetalColor, getMetalVariant } from "../../../api/Admin/MetalApi";
import { getGemstoneVariant } from "../../../api/Admin/GemstoneApi";
import { FaArrowLeftLong } from "react-icons/fa6";
import {
  fetchAllMakingChargeWeightRanges,
  fetchGlobalMakingCharges,
} from "../../../api/Admin/MakingChargeApi";
import { getJewelleryType } from "../../../api/Admin/JewelleryApi";
import {
  getKarigarDetails,
  getProductSize,
  getProductStyle,
} from "../../../api/Admin/ProductApi";
import { getGlobalDiscounts } from "../../../api/Admin/GlobalDiscount";
import { getOccassion } from "../../../api/Admin/OccationAPi";
import { getCollection } from "../../../api/Admin/CollectionApi";
import { createProduct } from "../../../api/Admin/ProductApi";
import { toast } from "sonner";
import AddMetalColorDialog from "./AddMetalColorDialog";
import JoditEditor from "jodit-react";
import * as Yup from "yup";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../../components/ui/command";
import AddMetalVariantDialog from "./AddMetalVariantDialog";
import AddGemstoneVariantDialog from "./AddGemstoneVariantDialog";
import AddProductSizeDialog from "./AddProductSizeDialog";
import AddMakingChargeWeightRangeDialog from "./AddMakingChargeWeightRangeDialog";
import {
  getNotes,
  getReturnPolicies,
} from "../../../api/Admin/ReturnOrNoteApi";

const DRAFT_KEY = "product_drafts";

// Common Variant Fields Component
const CommonVariantFields = ({ formData, setFormData, filterOptions }) => {
  const handleCommonFieldChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      commonVariantFields: {
        ...prev.commonVariantFields,
        [field]: value,
      },
    }));
  };

  const handleArrayFieldChange = (fieldName, index, value) => {
    setFormData((prev) => {
      const newArray = [...prev.commonVariantFields[fieldName]];
      newArray[index] = value;
      return {
        ...prev,
        commonVariantFields: {
          ...prev.commonVariantFields,
          [fieldName]: newArray,
        },
      };
    });
  };

  const addArrayFieldItem = (fieldName) => {
    setFormData((prev) => ({
      ...prev,
      commonVariantFields: {
        ...prev.commonVariantFields,
        [fieldName]: [...prev.commonVariantFields[fieldName], ""],
      },
    }));
  };

  const removeArrayFieldItem = (fieldName, index) => {
    setFormData((prev) => ({
      ...prev,
      commonVariantFields: {
        ...prev.commonVariantFields,
        [fieldName]: prev.commonVariantFields[fieldName].filter(
          (_, i) => i !== index
        ),
      },
    }));
  };

  return (
    <Card className="p-4 sm:p-6 bg-white shadow-sm mb-6 rounded-lg">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Common Variant Fields
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Gemstone */}
        <div className="space-y-2">
          <div className="flex items-center justify-between mb-1">
            <Label className="text-gray-700">Gemstone</Label>
            <AddGemstoneVariantDialog
              onSuccess={() => {
                getGemstoneVariant().then((res) => {
                  setFilterOptions((prev) => ({
                    ...prev,
                    gemstoneVariant: res.data?.data?.gemstoneVariant || [],
                  }));
                });
              }}
            >
              <div className="text-xs text-gray-500 mb-1 hover:text-gray-700 cursor-pointer">
                Add Gemstone
              </div>
            </AddGemstoneVariantDialog>
          </div>
          <Select
            value={formData.commonVariantFields?.gemstone || ""}
            onValueChange={(value) =>
              handleCommonFieldChange("gemstone", value)
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select gemstone" />
            </SelectTrigger>
            <SelectContent>
              {filterOptions.gemstoneVariant.map((gemstone) => (
                <SelectItem key={gemstone.id} value={gemstone.id}>
                  {gemstone?.gemstoneType?.name} - {gemstone?.color} -{" "}
                  {gemstone?.shape}{" "}
                  {gemstone?.size ? ` - ${gemstone?.size}` : ""} - ₹
                  {gemstone?.gemstonePrice}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Gemstone Weight */}
        <div className="space-y-2">
          <Label className="text-gray-700">Gemstone Weight (Carat)</Label>
          <Input
            type="number"
            value={formData.commonVariantFields?.gemstoneWeightCarat || ""}
            onChange={(e) =>
              handleCommonFieldChange("gemstoneWeightCarat", e.target.value)
            }
            placeholder="Gemstone weight"
            className="w-full no-spinners"
            onWheel={(e) => e.target.blur()}
          />
        </div>

        {/* Number of Diamonds */}
        <div className="space-y-2">
          <Label className="text-gray-700">Number of Diamonds</Label>
          <Input
            type="number"
            value={formData.commonVariantFields?.numberOfDiamonds || ""}
            onChange={(e) =>
              handleCommonFieldChange("numberOfDiamonds", e.target.value)
            }
            placeholder="Number of diamonds"
            className="w-full no-spinners"
            onWheel={(e) => e.target.blur()}
          />
        </div>

        {/* Number of Side Diamonds */}
        <div className="space-y-2">
          <Label className="text-gray-700">Number of Side Diamonds</Label>
          <Input
            type="number"
            value={formData.commonVariantFields?.numberOfSideDiamonds || ""}
            onChange={(e) =>
              handleCommonFieldChange("numberOfSideDiamonds", e.target.value)
            }
            placeholder="Number of side diamonds"
            className="w-full no-spinners"
            onWheel={(e) => e.target.blur()}
          />
        </div>

        {/* Side Diamond Price */}
        <div className="space-y-2">
          <Label className="text-gray-700">Side Diamond Price</Label>
          <Input
            type="number"
            value={formData.commonVariantFields?.sideDiamondPriceCarat || ""}
            onChange={(e) =>
              handleCommonFieldChange("sideDiamondPriceCarat", e.target.value)
            }
            placeholder="Price per carat"
            className="w-full no-spinners"
            onWheel={(e) => e.target.blur()}
          />
        </div>

        {/* Side Diamond Weight */}
        <div className="space-y-2">
          <Label className="text-gray-700">Side Diamond Weight</Label>
          <Input
            type="number"
            value={formData.commonVariantFields?.sideDiamondWeight || ""}
            onChange={(e) =>
              handleCommonFieldChange("sideDiamondWeight", e.target.value)
            }
            placeholder="Total weight in carat"
            className="w-full no-spinners"
            onWheel={(e) => e.target.blur()}
          />
        </div>

        {/* Side Diamond Quality */}
        <div className="space-y-2">
          <Label className="text-gray-700">Side Diamond Quality</Label>
          <Input
            type="text"
            value={formData.commonVariantFields?.sideDiamondQuality || ""}
            onChange={(e) =>
              handleCommonFieldChange("sideDiamondQuality", e.target.value)
            }
            placeholder="Side Diamond Quality"
            className="w-full"
          />
        </div>

        {/* Stock */}
        <div className="space-y-2">
          <Label className="text-gray-700">Stock</Label>
          <Input
            type="number"
            value={formData.commonVariantFields?.stock || ""}
            onChange={(e) => handleCommonFieldChange("stock", e.target.value)}
            placeholder="Stock quantity"
            className="w-full no-spinners"
            onWheel={(e) => e.target.blur()}
          />
        </div>

        {/* GST */}
        <div className="space-y-2">
          <Label className="text-gray-700">GST</Label>
          <Input
            type="number"
            value={formData.commonVariantFields?.gst || ""}
            onChange={(e) => handleCommonFieldChange("gst", e.target.value)}
            placeholder="GST"
            className="w-full no-spinners"
            onWheel={(e) => e.target.blur()}
          />
        </div>

        {/* Product Size */}
        <div className="space-y-2">
          <div className="flex items-center justify-between mb-1">
            <Label className="text-gray-700">Product Size</Label>
            <AddProductSizeDialog
              onSuccess={() => {
                getProductSize().then((res) => {
                  setFilterOptions((prev) => ({
                    ...prev,
                    productSize: res.data?.data || [],
                  }));
                });
              }}
            >
              <div className="text-xs text-gray-500 mb-1 hover:text-gray-700 cursor-pointer">
                Add Product Size
              </div>
            </AddProductSizeDialog>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-start rounded-md"
              >
                {formData.commonVariantFields?.productSize?.length > 0
                  ? `${formData.commonVariantFields.productSize.length} sizes selected`
                  : "Select sizes"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[120%] sm:w-[160%] p-0">
              <Command>
                <CommandInput placeholder="Search sizes..." />
                <CommandList>
                  {filterOptions.productSize.filter(
                    (size) => size.jewelryTypeId === formData.jewelleryType
                  ).length > 0 ? (
                    <CommandGroup>
                      {filterOptions.productSize
                        .filter(
                          (size) =>
                            size.jewelryTypeId === formData.jewelleryType
                        )
                        .map((size) => (
                          <CommandItem key={size.id}>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id={`common-size-${size.id}`}
                                checked={formData.commonVariantFields?.productSize?.includes(
                                  size.id
                                )}
                                onCheckedChange={(checked) => {
                                  const currentSizes =
                                    formData.commonVariantFields?.productSize ||
                                    [];
                                  const newSizes = checked
                                    ? [...currentSizes, size.id]
                                    : currentSizes.filter((s) => s !== size.id);
                                  handleCommonFieldChange(
                                    "productSize",
                                    newSizes
                                  );
                                }}
                              />
                              <label
                                htmlFor={`common-size-${size.id}`}
                                className="text-sm font-medium leading-none"
                              >
                                {size.label || size.labelSize} - {size.unit}{" "}
                                {size?.circumference && (
                                  <span>{`(${
                                    size?.circumference || "-"
                                  })`}</span>
                                )}
                              </label>
                            </div>
                          </CommandItem>
                        ))}
                    </CommandGroup>
                  ) : (
                    <CommandEmpty>
                      No sizes available for this jewellery type
                    </CommandEmpty>
                  )}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        <Card className="space-y-2 md:col-span-3  mb-6 border-none shadow-none">
          <h2 className="text-base font-semibold text-gray-800 mb-0">
            Shipping
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label className="text-gray-700">Length</Label>
              <Input
                name="length"
                type="number"
                value={formData.commonVariantFields?.length || ""}
                onChange={(e) =>
                  handleCommonFieldChange("length", e.target.value)
                }
                placeholder="Mention Length"
                className="w-full no-spinners"
                onWheel={(e) => e.target.blur()}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                  }
                }}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Width</Label>
              <Input
                name="width"
                type="number"
                value={formData.commonVariantFields?.width || ""}
                onChange={(e) =>
                  handleCommonFieldChange("width", e.target.value)
                }
                placeholder="Mention Width"
                className="w-full no-spinners"
                onWheel={(e) => e.target.blur()}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                  }
                }}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Height</Label>
              <Input
                name="height"
                type="number"
                value={formData.commonVariantFields?.height || ""}
                onChange={(e) =>
                  handleCommonFieldChange("height", e.target.value)
                }
                placeholder="Mention Height"
                className="w-full no-spinners"
                onWheel={(e) => e.target.blur()}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                    e.preventDefault();
                  }
                }}
              />
            </div>
          </div>
        </Card>

        {/* Screw Options */}
        <div className="md:col-span-3 space-y-4">
          <Label className="text-base font-semibold text-gray-800">
            Screw Options
          </Label>
          {(formData.commonVariantFields?.screwOption?.length > 0
            ? formData.commonVariantFields.screwOption
            : [{ screwType: "", screwMaterial: "", notes: "" }]
          ).map((screw, screwIndex) => (
            <div
              key={screwIndex}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 border p-4 rounded-lg"
            >
              <div className="space-y-2">
                <Label className="text-gray-700">Screw Type</Label>
                <Input
                  value={screw.screwType || ""}
                  onChange={(e) =>
                    handleArrayFieldChange("screwOption", screwIndex, {
                      ...screw,
                      screwType: e.target.value,
                    })
                  }
                  placeholder="Screw Type"
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700">Screw Material</Label>
                <Input
                  value={screw.screwMaterial || ""}
                  onChange={(e) =>
                    handleArrayFieldChange("screwOption", screwIndex, {
                      ...screw,
                      screwMaterial: e.target.value,
                    })
                  }
                  placeholder="Screw Material"
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700">Notes</Label>
                <Input
                  value={screw.notes || ""}
                  onChange={(e) =>
                    handleArrayFieldChange("screwOption", screwIndex, {
                      ...screw,
                      notes: e.target.value,
                    })
                  }
                  placeholder="Notes"
                  className="w-full"
                />
              </div>

              <div className="md:col-span-3 flex justify-end gap-2">
                {screwIndex > 0 && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() =>
                      removeArrayFieldItem("screwOption", screwIndex)
                    }
                  >
                    <FiTrash2 className="w-4 h-4" /> Remove
                  </Button>
                )}
                {screwIndex ===
                  (formData.commonVariantFields?.screwOption?.length || 1) -
                    1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      addArrayFieldItem("screwOption", {
                        screwType: "",
                        screwMaterial: "",
                        notes: "",
                      })
                    }
                  >
                    <FiPlus className="w-4 h-4" /> Add Option
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

// Image & Video Upload Grid Component
const MediaUploadGrid = ({ formData, setFormData, filterOptions }) => {
  // In MediaUploadGrid component, update handleMediaUpload:
  const handleMediaUpload = (metalColorId, files) => {
    const newPreviews = [];
    const newFiles = [];

    files.forEach((file) => {
      const fileType = file.type;
      const isVideo = fileType.startsWith("video/");

      // Check for duplicates
      const existingFiles =
        formData.commonMediaUploads?.[metalColorId]?.files || [];
      const isDuplicate = existingFiles.some(
        (existingFile) =>
          existingFile.name === file.name && existingFile.size === file.size
      );

      if (!isDuplicate) {
        if (isVideo) {
          newPreviews.push({
            url: URL.createObjectURL(file),
            type: fileType,
            metalColorId,
            name: file.name,
            size: file.size,
          });
          newFiles.push(file);
        } else {
          const reader = new FileReader();
          reader.onloadend = () => {
            newPreviews.push({
              url: reader.result,
              type: fileType,
              metalColorId,
              name: file.name,
              size: file.size,
            });
            newFiles.push(file);

            if (newPreviews.length === files.length) {
              updateMediaState(metalColorId, newFiles, newPreviews);
            }
          };
          reader.readAsDataURL(file);
        }
      }
    });

    if (files.some((file) => file.type.startsWith("video/"))) {
      updateMediaState(metalColorId, newFiles, newPreviews);
    }
  };

  const updateMediaState = (metalColorId, files, previews) => {
    setFormData((prev) => {
      const existingMedia = prev.commonMediaUploads?.[metalColorId] || {
        files: [],
        previews: [],
      };

      return {
        ...prev,
        commonMediaUploads: {
          ...prev.commonMediaUploads,
          [metalColorId]: {
            files: [...existingMedia.files, ...files],
            previews: [...existingMedia.previews, ...previews],
          },
        },
      };
    });
  };

  const removeMedia = (metalColorId, mediaIndex) => {
    setFormData((prev) => {
      const mediaToRemove =
        prev.commonMediaUploads?.[metalColorId]?.previews?.[mediaIndex];

      if (mediaToRemove?.type?.startsWith("video/")) {
        URL.revokeObjectURL(mediaToRemove.url);
      }

      const updatedMedia = {
        ...prev.commonMediaUploads,
        [metalColorId]: {
          files: prev.commonMediaUploads[metalColorId].files.filter(
            (_, i) => i !== mediaIndex
          ),
          previews: prev.commonMediaUploads[metalColorId].previews.filter(
            (_, i) => i !== mediaIndex
          ),
        },
      };

      return {
        ...prev,
        commonMediaUploads: updatedMedia,
      };
    });
  };

  return (
    <Card className="p-4 sm:p-6 bg-white shadow-sm mb-6 rounded-lg">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Media Upload by Metal Color
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3  gap-4">
        {filterOptions.metalColor.map((metalColor) => {
          const mediaForColor = formData.commonMediaUploads?.[
            metalColor.id
          ] || { files: [], previews: [] };

          return (
            <div
              key={metalColor.id}
              className="border rounded-lg p-4 bg-gray-50"
            >
              <Label className="text-gray-700 font-semibold block mb-3 text-center">
                {metalColor.name}
              </Label>

              <div className="space-y-3">
                {mediaForColor.previews.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2">
                    {mediaForColor.previews.map((preview, imgIndex) => (
                      <div
                        key={imgIndex}
                        className="relative aspect-square rounded-md overflow-hidden bg-gray-200"
                      >
                        {preview.type?.startsWith("video/") ? (
                          <video
                            controls
                            className="h-full w-full object-cover"
                          >
                            <source src={preview.url} type={preview.type} />
                          </video>
                        ) : (
                          <img
                            src={preview.url}
                            alt={`${metalColor.name} preview ${imgIndex + 1}`}
                            className="h-full w-full object-cover"
                          />
                        )}
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-1 right-1 p-1 rounded-full shadow-md h-5 w-5"
                          onClick={() => removeMedia(metalColor.id, imgIndex)}
                        >
                          <FiTrash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-gray-500 text-sm p-6">
                    No media uploaded
                  </div>
                )}

                <Label
                  htmlFor={`media-upload-${metalColor.id}`}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors cursor-pointer text-sm"
                >
                  <UploadCloud className="w-4 h-4" />
                  Upload Media
                </Label>
                <Input
                  type="file"
                  accept="image/*,video/*"
                  onChange={(e) =>
                    handleMediaUpload(metalColor.id, Array.from(e.target.files))
                  }
                  className="hidden"
                  id={`media-upload-${metalColor.id}`}
                  multiple
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showKarigarSection, setShowKarigarSection] = useState(false);
  const [draftId, setDraftId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize form data with common variant fields and media uploads
  const [formData, setFormData] = useState(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const editDraftId = searchParams.get("editDraft");

    if (editDraftId) {
      const drafts = JSON.parse(localStorage.getItem(DRAFT_KEY)) || [];
      const draftToEdit = drafts.find((draft) => draft.id === editDraftId);
      if (draftToEdit) {
        setDraftId(editDraftId);
        return draftToEdit.data;
      }
    }

    return {
      title: "",
      productStyle: [],
      collection: [],
      description: "",
      occasion: [],
      jewelleryType: "",
      returnPolicyNew: "",
      noteNew: "",
      length: "",
      width: "",
      height: "",
      karigarName: "",
      karigarEmail: "",
      karigarPhone: "",
      karigarLocation: "",
      karigarExpertise: "",
      karigarBio: "",
      metaTitle: "",
      metaDescription: "",
      metaKeywords: [""],
      tags: [""],

      // Common variant fields
      commonVariantFields: {
        productSize: [],
        gemstone: "",
        gemstoneWeightCarat: "",
        numberOfDiamonds: "",
        numberOfSideDiamonds: "",
        sideDiamondPriceCarat: "",
        sideDiamondWeight: "",
        sideDiamondQuality: "",
        stock: "",
        gst: "",

        screwOption: [{ screwType: "", screwMaterial: "", notes: "" }],
      },

      // Common media uploads by metal color
      commonMediaUploads: {},

      // Metal variants
      productVariantData: [
        {
          metal: "",
          metalColor: "",
          metalWeightGram: "",
          makingChargeWeightRangeId: "",
          karigar: "",
          isActive: false,
          continueSelling: false,
          // These will be populated from common fields during submission
          images: [],
          imagePreviews: [],
        },
      ],
    };
  });

  const [filterOptions, setFilterOptions] = useState({
    metalVariant: [],
    gemstoneVariant: [],
    makingCharge: [],
    jewelleryType: [],
    returnPolicyNew: [],
    noteNew: [],
    productSize: [],
    globalDiscounts: [],
    occasion: [],
    productStyle: [],
    collection: [],
    makingChargeWeightRangeOptions: [],
    globalMakingChargesOptions: [],
    karigarOptions: [],
    metalColor: [],
  });

  // Fetch all filter options (existing code)
  useEffect(() => {
    const fetchAllFilterOptions = async () => {
      setLoading(true);
      try {
        const promises = [
          getMetalVariant().catch(() => ({
            data: { data: { metalVariant: [] } },
          })),
          getGemstoneVariant().catch(() => ({
            data: { data: { gemstoneVariant: [] } },
          })),
          fetchGlobalMakingCharges().catch(() => ({ data: { data: [] } })),
          getJewelleryType().catch(() => ({
            data: { data: { jewelryType: [] } },
          })),
          getReturnPolicies().catch(() => ({ data: { data: { result: [] } } })),
          getNotes().catch(() => ({ data: { data: { result: [] } } })),
          getProductSize().catch(() => ({ data: { data: [] } })),
          getGlobalDiscounts().catch(() => ({ data: { data: [] } })),
          getOccassion().catch(() => ({ data: { data: { result: [] } } })),
          getProductStyle().catch(() => ({ data: { data: { result: [] } } })),
          getCollection().catch(() => ({ data: { data: { collection: [] } } })),
          fetchAllMakingChargeWeightRanges().catch(() => ({
            data: { data: { makingCharges: [] } },
          })),
          getKarigarDetails().catch(() => ({ data: { data: [] } })),
          getMetalColor().catch(() => ({ data: { data: [] } })),
        ];

        const results = await Promise.all(promises);

        setFilterOptions({
          metalVariant: results[0].data?.data?.metalVariant || [],
          gemstoneVariant: results[1].data?.data?.gemstoneVariant || [],
          makingCharge: results[2].data?.data || [],
          jewelleryType: results[3].data?.data.jewelryType || [],
          returnPolicyNew: results[4]?.data?.data?.result || [],
          noteNew: results[5]?.data?.data?.result || [],
          productSize: results[6].data?.data?.result || [],
          globalDiscounts: results[7].data?.data || [],
          occasion: results[8].data?.data.result || [],
          productStyle: results[9].data?.data.result || [],
          collection: results[10].data?.data?.collection || [],
          makingChargeWeightRangeOptions:
            results[11].data?.data.makingCharges || [],
          karigarOptions: results[12].data?.data || [],
          metalColor: results[13].data?.data || [],
        });
      } catch (error) {
        console.log("Error fetching filter options:", error);
        setFilterOptions((prev) => ({ ...prev }));
      } finally {
        setLoading(false);
      }
    };

    fetchAllFilterOptions();
  }, []);

  // Auto-save draft (existing code)
  useEffect(() => {
    const saveDraft = debounce(() => {
      try {
        setIsSaving(true);
        const drafts = JSON.parse(localStorage.getItem(DRAFT_KEY)) || [];
        const draftData = {
          id: draftId || Date.now().toString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          data: formData,
        };

        if (draftId) {
          const index = drafts.findIndex((d) => d.id === draftId);
          if (index !== -1) {
            drafts[index] = draftData;
          }
        } else {
          drafts.push(draftData);
          setDraftId(draftData.id);
        }

        localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts));
      } catch (error) {
        console.log("Failed to save draft:", error);
      }
      setIsSaving(false);
    }, 1000);

    saveDraft();
    return () => saveDraft.cancel();
  }, [formData, draftId]);

  function debounce(func, wait) {
    let timeout;
    const debounced = function (...args) {
      const context = this;
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(context, args), wait);
    };
    debounced.cancel = function () {
      clearTimeout(timeout);
    };
    return debounced;
  }

  // Handle input changes for top-level form data
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle array field changes for top-level form data
  const handleArrayFieldChange = (fieldName, index, value) => {
    setFormData((prev) => {
      const newArray = [...prev[fieldName]];
      newArray[index] = value;
      return { ...prev, [fieldName]: newArray };
    });
  };

  const addArrayFieldItem = (fieldName) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: [...prev[fieldName], ""],
    }));
  };

  const removeArrayFieldItem = (fieldName, index) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: prev[fieldName].filter((_, i) => i !== index),
    }));
  };

  // Handle variant changes
  const handleVariantChange = async (index, field, value) => {
    setFormData((prev) => {
      const newVariants = [...prev.productVariantData];
      newVariants[index] = { ...newVariants[index], [field]: value };

      // Auto-select media from common uploads when metal color changes
      // In handleVariantChange function, update the metal color change handler:
      if (field === "metalColor" && value) {
        const selectedMetalColor = filterOptions.metalColor.find(
          (mc) => mc.id === value
        );
        if (selectedMetalColor && prev.commonMediaUploads?.[value]) {
          // Create new file arrays to avoid reference issues
          const mediaForColor = prev.commonMediaUploads[value];
          newVariants[index] = {
            ...newVariants[index],
            images: [...mediaForColor.files], // Create new array
            imagePreviews: [...mediaForColor.previews], // Create new array
          };
        } else {
          // Clear images if no media for selected color
          newVariants[index] = {
            ...newVariants[index],
            images: [],
            imagePreviews: [],
          };
        }
      }

      return { ...prev, productVariantData: newVariants };
    });

    if (field === "metalWeightGram" && value) {
      try {
        const weight = parseFloat(value);
        if (!isNaN(weight)) {
          const response = await fetchAllMakingChargeWeightRanges({ weight });
          setFilterOptions((prev) => ({
            ...prev,
            makingChargeWeightRangeOptions:
              response.data?.data?.makingCharges || [],
          }));
        }
      } catch (error) {
        console.error("Error filtering weight ranges:", error);
      }
    }
  };

  // Add/remove variants
  const addVariant = () => {
    setFormData((prev) => ({
      ...prev,
      productVariantData: [
        ...prev.productVariantData,
        {
          metal: "",
          metalColor: "",
          metalWeightGram: "",
          makingChargeWeightRangeId: "",
          karigar: "",
          isActive: false,
          continueSelling: false,
          images: [],
          imagePreviews: [],
        },
      ],
    }));
  };

  const removeVariant = (index) => {
    setFormData((prev) => {
      if (prev.productVariantData.length <= 1) return prev;
      const updatedVariants = [...prev.productVariantData];
      updatedVariants.splice(index, 1);
      return { ...prev, productVariantData: updatedVariants };
    });
  };

  // Enhanced validation schema
  const productValidationSchema = Yup.object().shape({
    title: Yup.string().required("Title is required"),
    productStyle: Yup.array().nullable(),
    jewelleryType: Yup.string().required("Jewellery Type is required"),
    returnPolicyNew: Yup.string().required("Return Policy is required"),
    noteNew: Yup.string().required("Note is required"),
    description: Yup.string().required("Description is required"),
    metaTitle: Yup.string().required("Meta Title is required"),
    metaDescription: Yup.string().required("Meta Description is required"),
    productVariantData: Yup.array()
      .min(1, "At least one variant is required")
      .of(
        Yup.object().shape({
          metal: Yup.string().required("Metal is required"),
          metalWeightGram: Yup.string().test(
            "required-if-metal",
            "Metal weight in gram is required",
            function (value) {
              const { metal } = this.parent;
              return !metal || (value && value.trim() !== "");
            }
          ),
          metalColor: Yup.string().required("Metal color is required"),
          stock: Yup.string().nullable(),
          images: Yup.array().test(
            "at-least-one-media",
            "At least one image or video is required for each variant",
            function (value) {
              const { metalColor } = this.parent;
              if (!metalColor) return true; // Skip validation if no color selected

              const commonMedia = formData.commonMediaUploads?.[metalColor];
              const hasCommonMedia = commonMedia?.files?.length > 0;
              const hasVariantMedia = value?.length > 0;

              return hasCommonMedia || hasVariantMedia;
            }
          ),
        })
      ),
  });

  const [errors, setErrors] = useState({});

  const validateFields = async () => {
    try {
      await productValidationSchema.validate(formData, { abortEarly: false });
      setErrors({});
      return true;
    } catch (err) {
      const validationErrors = {};
      if (err.inner && Array.isArray(err.inner)) {
        err.inner.forEach((error) => {
          validationErrors[error.path] = error.message;
        });
        setErrors(validationErrors);

        const firstError = err.inner[0];
        if (firstError) {
          const element = document.querySelector(`[name="${firstError.path}"]`);
          if (element) {
            element.scrollIntoView({ behavior: "smooth", block: "center" });
          }
          toast.error(firstError.message);
        }
      } else {
        toast.error(err.message || "Validation failed");
      }
      return false;
    }
  };

  // Enhanced submit handler with common fields merging
  const handleSubmit = async (e) => {
    e.preventDefault();

    const isValid = await validateFields();
    if (!isValid) return;

    setLoading(true);

    try {
      const formDataToSend = new FormData();

      // Append all basic product fields
      formDataToSend.append("name", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("jewelryTypeId", formData.jewelleryType);
      formDataToSend.append("returnPolicyId", formData.returnPolicyNew);
      formDataToSend.append("noteId", formData.noteNew);
      formDataToSend.append("metaTitle", formData.metaTitle);
      formDataToSend.append("metaDescription", formData.metaDescription);

      formDataToSend.append("karigarName", formData.karigarName);
      formDataToSend.append("karigarEmail", formData.karigarEmail);
      formDataToSend.append("karigarPhone", formData.karigarPhone);
      formDataToSend.append("karigarLocation", formData.karigarLocation);
      formDataToSend.append("karigarExpertise", formData.karigarExpertise);
      formDataToSend.append("karigarBio", formData.karigarBio);

      formDataToSend.append(
        "length",
        formData.commonVariantFields?.length || ""
      );
      formDataToSend.append("width", formData.commonVariantFields?.width || "");
      formDataToSend.append(
        "height",
        formData.commonVariantFields?.height || ""
      );

      // Append array fields
      formData.productStyle.forEach((styleId) => {
        formDataToSend.append("productStyleId[]", styleId);
      });
      formData.occasion.forEach((occasionId) => {
        formDataToSend.append("occasionId[]", occasionId);
      });
      formData.collection.forEach((collectionId) => {
        formDataToSend.append("collectionId[]", collectionId);
      });
      formData.metaKeywords.forEach((keyword) => {
        if (keyword) formDataToSend.append(`metaKeywords[]`, keyword);
      });
      formData.tags.forEach((tag) => {
        if (tag) formDataToSend.append(`tags[]`, tag);
      });

      // Handle product variants with common fields merged
      formData.productVariantData.forEach((variant, index) => {
        // Merge common fields with variant-specific fields
        const mergedVariant = {
          ...formData.commonVariantFields,
          ...variant,
          productSize: formData.commonVariantFields?.productSize || [],
          // Ensure variant-specific fields override common ones
          gemstone: variant.gemstone || formData.commonVariantFields?.gemstone,
          gemstoneWeightCarat:
            variant.gemstoneWeightCarat ||
            formData.commonVariantFields?.gemstoneWeightCarat,
        };

        const variantImages =
          variant.images && variant.images.length > 0
            ? variant.images
            : formData.commonMediaUploads?.[variant.metalColor]?.files || [];

        // Append each image file
        variantImages.forEach((imageFile, imgIndex) => {
          if (imageFile instanceof File) {
            formDataToSend.append(`variant_${index}`, imageFile);
          }
        });

        // Append all variant fields
        formDataToSend.append(
          `productVariantData[${index}][metalVariantId]`,
          mergedVariant.metal
        );
        formDataToSend.append(
          `productVariantData[${index}][gemstoneVariantId]`,
          mergedVariant.gemstone || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][makingChargeWeightRangeId]`,
          mergedVariant.makingChargeWeightRangeId
        );
        formDataToSend.append(
          `productVariantData[${index}][metalWeightInGram]`,
          mergedVariant.metalWeightGram
        );
        formDataToSend.append(
          `productVariantData[${index}][metalColorId]`,
          mergedVariant.metalColor
        );
        formDataToSend.append(
          `productVariantData[${index}][gemstoneWeightInCarat]`,
          mergedVariant.gemstoneWeightCarat || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][productSizeId]`,
          JSON.stringify(mergedVariant.productSize || [])
        );
        formDataToSend.append(
          `productVariantData[${index}][stock]`,
          mergedVariant.stock || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][gst]`,
          mergedVariant.gst || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][numberOfDiamonds]`,
          mergedVariant.numberOfDiamonds || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][numberOfSideDiamonds]`,
          mergedVariant.numberOfSideDiamonds || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][sideDiamondPriceCarat]`,
          mergedVariant.sideDiamondPriceCarat || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][sideDiamondWeight]`,
          mergedVariant.sideDiamondWeight || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][sideDiamondQuality]`,
          mergedVariant.sideDiamondQuality || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][isActive]`,
          mergedVariant.isActive ? "true" : "false"
        );
        formDataToSend.append(
          `productVariantData[${index}][continueSelling]`,
          mergedVariant.continueSelling ? "true" : "false"
        );
        formDataToSend.append(
          `productVariantData[${index}][karigarId]`,
          mergedVariant.karigar || ""
        );

        // Append screw options
        if (mergedVariant.screwOption && mergedVariant.screwOption.length > 0) {
          formDataToSend.append(
            `productVariantData[${index}][screwOption]`,
            JSON.stringify(mergedVariant.screwOption)
          );
        } else {
          formDataToSend.append(
            `productVariantData[${index}][screwOption]`,
            "[]"
          );
        }

        formDataToSend.append(
          `productVariantData[${index}][length]`,
          mergedVariant.length || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][width]`,
          mergedVariant.width || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][height]`,
          mergedVariant.height || ""
        );
      });

      const response = await createProduct(formDataToSend);
      if (response.status === 201) {
        toast.success("Product created successfully!");
        navigate("/admin/product/all-products");
      } else {
        toast.error(response.data?.message || "Failed to create product");
      }
    } catch (error) {
      console.log("Error creating product:", error);
      toast.error("Failed to create product");
    } finally {
      setLoading(false);
    }
  };

  const editorContent = useRef(null);
  const config = useMemo(
    () => ({
      uploader: {
        insertImageAsBase64URI: true,
      },
      readonly: false,
    }),
    []
  );

  return (
    <div className="w-full mx-auto">
      {/* Header Section */}
      <div className="mb-3 sm:mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Add Product</h2>
        <div className="flex flex-row items-center justify-between gap-2">
          <p className="text-md font-medium text-gray-600">Product Listing</p>
          <Link to={"/admin/product/all-products"} className="group">
            <button className="addButton text-sm sm:text-md font-medium text-gray-600 flex items-center gap-2 group-hover:gap-4 transition-all duration-300">
              <FaArrowLeftLong /> Back
            </button>
          </Link>
        </div>
      </div>

      <form onSubmit={handleSubmit} autoComplete="off">
        {/* Top Card Section - UNCHANGED */}
        <Card className="p-4 sm:p-6 bg-white mb-6 shadow-sm rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Title */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Title
              </label>
              <Input
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Product Title"
                className="w-full"
              />
              {errors.title && (
                <p className="text-red-500 text-sm">{errors.title}</p>
              )}
            </div>

            {/* Jewellery Type */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Jewellery Type
              </label>
              <Select
                value={formData.jewelleryType}
                onValueChange={(value) => {
                  handleSelectChange("jewelleryType", value);
                  handleSelectChange("productStyle", "");
                  setFormData((prev) => ({
                    ...prev,
                    commonVariantFields: {
                      ...prev.commonVariantFields,
                      productSize: [],
                    },
                  }));
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select jewellery type" />
                </SelectTrigger>
                <SelectContent>
                  {filterOptions.jewelleryType.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.jewelleryType && (
                <p className="text-red-500 text-sm">{errors.jewelleryType}</p>
              )}
            </div>

            {/* Product Style */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                Product Style
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start rounded-md"
                    onClick={() => {
                      if (!formData.jewelleryType) {
                        toast.error("Please select a Jewellery Type first");
                      }
                    }}
                  >
                    {formData.productStyle?.length > 0
                      ? `${formData.productStyle.length} styles selected`
                      : "Select styles"}
                  </Button>
                </PopoverTrigger>
                {formData.jewelleryType && (
                  <PopoverContent className="w-[120%] sm:w-[160%] p-0">
                    <Command>
                      <CommandInput placeholder="Search styles..." />
                      <CommandList>
                        {filterOptions.productStyle.filter(
                          (style) =>
                            style.jewelryTypeId === formData.jewelleryType
                        ).length > 0 ? (
                          <CommandGroup>
                            {filterOptions.productStyle
                              .filter(
                                (style) =>
                                  style.jewelryTypeId === formData.jewelleryType
                              )
                              .map((style) => (
                                <CommandItem key={style.id}>
                                  <div className="flex items-center space-x-2">
                                    <Checkbox
                                      id={`style-${style.id}`}
                                      checked={formData.productStyle.includes(
                                        style.id
                                      )}
                                      onCheckedChange={(checked) => {
                                        const currentStyles = [
                                          ...formData.productStyle,
                                        ];
                                        const newStyles = checked
                                          ? [...currentStyles, style.id]
                                          : currentStyles.filter(
                                              (s) => s !== style.id
                                            );
                                        handleSelectChange(
                                          "productStyle",
                                          newStyles
                                        );
                                      }}
                                    />
                                    <label
                                      htmlFor={`style-${style.id}`}
                                      className="text-sm font-medium leading-none"
                                    >
                                      {style.name}
                                    </label>
                                  </div>
                                </CommandItem>
                              ))}
                          </CommandGroup>
                        ) : (
                          <CommandEmpty>
                            No styles available for this jewellery type
                          </CommandEmpty>
                        )}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                )}
              </Popover>
              {formData.productStyle?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.productStyle.map((styleId) => {
                    const style = filterOptions.productStyle.find(
                      (s) => s.id === styleId
                    );
                    return style ? (
                      <span
                        key={styleId}
                        className="bg-gray-100 px-2 py-1 rounded-md text-xs"
                      >
                        {style.name}
                      </span>
                    ) : null;
                  })}
                </div>
              )}
            </div>
            <div className="space-y-2 col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Collection */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Collection
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start rounded-md"
                    >
                      {formData.collection?.length > 0
                        ? `${formData.collection.length} collections selected`
                        : "Select collections"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[120%] sm:w-[160%] p-0">
                    <Command>
                      <CommandInput placeholder="Search collections..." />
                      <CommandList>
                        {filterOptions.collection.length > 0 ? (
                          <CommandGroup>
                            {filterOptions.collection.map((collection) => (
                              <CommandItem key={collection.id}>
                                <div className="flex items-center space-x-2">
                                  <Checkbox
                                    id={`collection-${collection.id}`}
                                    checked={formData.collection.includes(
                                      collection.id
                                    )}
                                    onCheckedChange={(checked) => {
                                      const currentCollections = [
                                        ...formData.collection,
                                      ];
                                      const newCollections = checked
                                        ? [...currentCollections, collection.id]
                                        : currentCollections.filter(
                                            (c) => c !== collection.id
                                          );
                                      handleSelectChange(
                                        "collection",
                                        newCollections
                                      );
                                    }}
                                  />
                                  <label
                                    htmlFor={`collection-${collection.id}`}
                                    className="text-sm font-medium leading-none"
                                  >
                                    {collection.name}
                                  </label>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        ) : (
                          <CommandEmpty>No collections available</CommandEmpty>
                        )}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {formData.collection?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.collection.map((collectionId) => {
                      const collection = filterOptions.collection.find(
                        (c) => c.id === collectionId
                      );
                      return collection ? (
                        <span
                          key={collectionId}
                          className="bg-gray-100 px-2 py-1 rounded-md text-xs"
                        >
                          {collection.name}
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
              </div>

              {/* Occasion */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Occasion
                </label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start rounded-md"
                    >
                      {formData.occasion?.length > 0
                        ? `${formData.occasion.length} occasions selected`
                        : "Select occasions"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[120%] sm:w-[160%] p-0">
                    <Command>
                      <CommandInput placeholder="Search occasions..." />
                      <CommandList>
                        {filterOptions.occasion.length > 0 ? (
                          <CommandGroup>
                            {filterOptions.occasion.map((occ) => (
                              <CommandItem key={occ.id}>
                                <div className="flex items-center space-x-2">
                                  <Checkbox
                                    id={`occasion-${occ.id}`}
                                    checked={formData.occasion.includes(occ.id)}
                                    onCheckedChange={(checked) => {
                                      const currentOccasions = [
                                        ...formData.occasion,
                                      ];
                                      const newOccasions = checked
                                        ? [...currentOccasions, occ.id]
                                        : currentOccasions.filter(
                                            (o) => o !== occ.id
                                          );
                                      handleSelectChange(
                                        "occasion",
                                        newOccasions
                                      );
                                    }}
                                  />
                                  <label
                                    htmlFor={`occasion-${occ.id}`}
                                    className="text-sm font-medium leading-none"
                                  >
                                    {occ.name}
                                  </label>
                                </div>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        ) : (
                          <CommandEmpty>No occasions available</CommandEmpty>
                        )}
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {formData.occasion?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.occasion.map((occasionId) => {
                      const occasion = filterOptions.occasion.find(
                        (o) => o.id === occasionId
                      );
                      return occasion ? (
                        <span
                          key={occasionId}
                          className="bg-gray-100 px-2 py-1 rounded-md text-xs"
                        >
                          {occasion.name}
                        </span>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2 col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Return Policy
                </label>
                <Select
                  value={formData.returnPolicyNew}
                  onValueChange={(value) => {
                    handleSelectChange("returnPolicyNew", value);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select return policy" />
                  </SelectTrigger>
                  <SelectContent>
                    {filterOptions.returnPolicyNew.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.returnPolicyNew && (
                  <p className="text-red-500 text-sm">
                    {errors.returnPolicyNew}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Note
                </label>
                <Select
                  value={formData.noteNew}
                  onValueChange={(value) => {
                    handleSelectChange("noteNew", value);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select note" />
                  </SelectTrigger>
                  <SelectContent>
                    {filterOptions.noteNew.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.noteNew && (
                  <p className="text-red-500 text-sm">{errors.noteNew}</p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2 md:col-span-3">
              <label className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <JoditEditor
                ref={editorContent}
                config={config}
                value={formData.description}
                onBlur={() => {}}
                onChange={(newContent) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: newContent,
                  }))
                }
              />
              {errors.description && (
                <p className="text-red-500 text-sm">{errors.description}</p>
              )}
            </div>
          </div>
        </Card>

        {/* NEW: Common Variant Fields Section */}
        <CommonVariantFields
          formData={formData}
          setFormData={setFormData}
          filterOptions={filterOptions}
        />

        {/* Metal Variants Section - SIMPLIFIED */}
        {formData.productVariantData.map((variant, index) => (
          <Card
            key={index}
            className="p-4 sm:p-6 bg-white shadow-sm mb-6 rounded-lg"
          >
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-3">
                <Checkbox
                  checked={variant.isEnabled !== false}
                  disabled
                  onCheckedChange={(checked) =>
                    handleVariantChange(index, "isEnabled", checked !== false)
                  }
                />
                <h2 className="text-lg font-semibold text-gray-800">
                  Variant {index + 1}{" "}
                  {variant.isEnabled === false && "(Disabled)"}
                </h2>
              </div>
              {index > 0 && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => removeVariant(index)}
                  className="gap-2 rounded-md"
                >
                  <FiTrash2 className="w-4 h-4" /> Remove
                </Button>
              )}
            </div>

            {variant.isEnabled !== false && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Metal */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-1">
                    <Label className="text-gray-700">Metal</Label>
                    <AddMetalVariantDialog
                      onSuccess={() => {
                        getMetalVariant().then((res) => {
                          setFilterOptions((prev) => ({
                            ...prev,
                            metalVariant: res.data?.data?.metalVariant || [],
                          }));
                        });
                      }}
                    >
                      <div className="text-xs text-gray-500 mb-1 hover:text-gray-700 cursor-pointer">
                        Add Metal
                      </div>
                    </AddMetalVariantDialog>
                  </div>
                  <Select
                    value={variant.metal}
                    onValueChange={(value) =>
                      handleVariantChange(index, "metal", value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select metal" />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.metalVariant.length === 0 ? (
                        <div>No data available</div>
                      ) : (
                        filterOptions.metalVariant.map((metal) => (
                          <SelectItem key={metal.id} value={metal.id}>
                            {metal?.metalType?.name} - {metal?.purityLabel} - ₹
                            {metal?.metalPriceInGram}/gm
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                  {errors[`productVariantData[${index}].metal`] && (
                    <p className="text-red-500 text-sm">
                      {errors[`productVariantData[${index}].metal`]}
                    </p>
                  )}
                </div>

                {/* Metal Weight */}
                <div className="space-y-2">
                  <Label className="text-gray-700">Metal Weight in Gram</Label>
                  <Input
                    type="number"
                    value={variant.metalWeightGram}
                    onChange={(e) =>
                      handleVariantChange(
                        index,
                        "metalWeightGram",
                        e.target.value
                      )
                    }
                    placeholder="Metal weight"
                    className="w-full no-spinners"
                    onWheel={(e) => e.target.blur()}
                  />
                  {errors[`productVariantData[${index}].metalWeightGram`] && (
                    <p className="text-red-500 text-sm">
                      {errors[`productVariantData[${index}].metalWeightGram`]}
                    </p>
                  )}
                </div>

                {/* Metal Color */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-1">
                    <Label className="text-gray-700">Metal Color</Label>
                    <AddMetalColorDialog
                      onSuccess={() => {
                        getMetalColor().then((res) => {
                          setFilterOptions((prev) => ({
                            ...prev,
                            metalColor: res.data?.data || [],
                          }));
                        });
                      }}
                    />
                  </div>
                  <Select
                    value={variant.metalColor}
                    onValueChange={(value) =>
                      handleVariantChange(index, "metalColor", value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select color" />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.metalColor.map((metal) => (
                        <SelectItem key={metal.id} value={metal.id}>
                          {metal?.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors[`productVariantData[${index}].metalColor`] && (
                    <p className="text-red-500 text-sm">
                      {errors[`productVariantData[${index}].metalColor`]}
                    </p>
                  )}
                </div>

                {/* Making Charge Weight Range */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-gray-700">
                      Making Charge Weight Range
                    </Label>
                    <AddMakingChargeWeightRangeDialog
                      onSuccess={() => {
                        fetchAllMakingChargeWeightRanges().then((res) => {
                          setFilterOptions((prev) => ({
                            ...prev,
                            makingChargeWeightRangeOptions:
                              res.data?.data?.makingCharges || [],
                          }));
                        });
                      }}
                    />
                  </div>
                  <Select
                    value={variant.makingChargeWeightRangeId}
                    onValueChange={(value) =>
                      handleVariantChange(
                        index,
                        "makingChargeWeightRangeId",
                        value
                      )
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select weight range" />
                    </SelectTrigger>
                    <SelectContent>
                      {(() => {
                        const filteredOptions =
                          filterOptions.makingChargeWeightRangeOptions.filter(
                            (option) =>
                              !variant.metalWeightGram ||
                              (option.minWeight <=
                                parseFloat(variant.metalWeightGram) &&
                                option.maxWeight >=
                                  parseFloat(variant.metalWeightGram))
                          );

                        if (filteredOptions.length === 0) {
                          return (
                            <div className="py-2 px-4 text-sm text-gray-500">
                              No making charge available for this weight
                            </div>
                          );
                        }

                        return filteredOptions.map((option) => (
                          <SelectItem key={option.id} value={option.id}>
                            Weight Min-{option.minWeight} - Weight Max-
                            {option.maxWeight} -
                            {option?.chargeType === "FIXED" ? "₹" : ""}
                            {option.chargeValue}
                            {option?.chargeType === "PERCENTAGE" ? "%" : ""}
                            (Discount:{" "}
                            {option?.discountType === "FIXED" ? "₹" : ""}
                            {option.discountValue}
                            {option?.discountType === "PERCENTAGE" ? "%" : ""})
                          </SelectItem>
                        ));
                      })()}
                    </SelectContent>
                  </Select>
                </div>

                {/* Karigar */}
                <div className="space-y-2">
                  <Label className="text-gray-700">Karigar</Label>
                  <Select
                    value={variant.karigar}
                    onValueChange={(value) => {
                      handleVariantChange(index, "karigar", value);
                      setShowKarigarSection(value === "other");
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select karigar" />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.karigarOptions.map((option) => (
                        <SelectItem key={option.id} value={option.id}>
                          {option.name} - {option.expertise}
                        </SelectItem>
                      ))}
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Status Fields */}
                <div className="space-y-2">
                  <Label className="text-gray-700">Is Active</Label>
                  <Select
                    value={variant.isActive ? "true" : "false"}
                    onValueChange={(value) =>
                      handleVariantChange(index, "isActive", value === "true")
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">True</SelectItem>
                      <SelectItem value="false">False</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Continue Selling */}
                <div className="md:col-span-2 flex items-center gap-3">
                  <Checkbox
                    id={`continueSelling-${index}`}
                    checked={variant.continueSelling}
                    onCheckedChange={(checked) =>
                      handleVariantChange(index, "continueSelling", checked)
                    }
                  />
                  <Label
                    htmlFor={`continueSelling-${index}`}
                    className="text-gray-700 cursor-pointer"
                  >
                    Continuing selling when out of stock
                  </Label>
                </div>

                {/* Media Preview */}
                {variant.imagePreviews.length > 0 && (
                  <div className="md:col-span-2 space-y-2">
                    <Label className="text-gray-700 block mb-2">
                      Associated Media
                    </Label>
                    <div className="flex flex-wrap gap-4">
                      {variant.imagePreviews.map((preview, imgIndex) => (
                        <div
                          key={imgIndex}
                          className="relative h-32 w-32 rounded-md overflow-hidden bg-gray-200 shadow-md"
                        >
                          {preview.type?.startsWith("video/") ? (
                            <video
                              controls
                              className="h-full w-full object-cover"
                            >
                              <source src={preview.url} type={preview.type} />
                            </video>
                          ) : (
                            <img
                              src={preview.url}
                              alt={`Variant preview ${imgIndex + 1}`}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-sm text-gray-500">
                      Media automatically selected from common uploads based on
                      metal color
                    </p>
                  </div>
                )}
              </div>
            )}
          </Card>
        ))}

        {/* Add Variant Button */}
        <Button
          type="button"
          variant="outline"
          className="mb-6 gap-2 rounded-md"
          onClick={addVariant}
        >
          <FiPlus className="w-4 h-4" /> Add Variant
        </Button>

        {/* Rest of the form remains the same (Karigar Section, SEO Section, Action Buttons) */}
        {/* ... existing Karigar, SEO, and Action Buttons sections ... */}

        {/* Karigar Section */}
        {showKarigarSection && (
          <Card className="p-4 sm:p-6 bg-white mb-6 shadow-sm rounded-lg">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Karigar
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-gray-700">Name</Label>
                <Input
                  name="karigarName"
                  value={formData.karigarName}
                  onChange={handleInputChange}
                  placeholder="Your Name"
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700">Email-ID</Label>
                <Input
                  name="karigarEmail"
                  value={formData.karigarEmail}
                  onChange={handleInputChange}
                  placeholder="Your Email Id"
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700">Phone No.</Label>
                <Input
                  name="karigarPhone"
                  value={formData.karigarPhone}
                  onChange={handleInputChange}
                  placeholder="Your Mobile No."
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700">Location</Label>
                <Input
                  name="karigarLocation"
                  value={formData.karigarLocation}
                  onChange={handleInputChange}
                  placeholder="Mention Location"
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700">Expertise</Label>
                <Input
                  name="karigarExpertise"
                  value={formData.karigarExpertise}
                  onChange={handleInputChange}
                  placeholder="Mention your Expertise"
                  className="w-full"
                />
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label className="text-gray-700">Bio</Label>
                <Textarea
                  name="karigarBio"
                  value={formData.karigarBio}
                  onChange={handleInputChange}
                  placeholder="Your Bio"
                  className="min-h-[100px]"
                />
              </div>
            </div>
          </Card>
        )}

        {/* NEW: Media Upload Grid Section */}
        <MediaUploadGrid
          formData={formData}
          setFormData={setFormData}
          filterOptions={filterOptions}
        />

        {/* SEO Section */}
        <Card className="p-4 sm:p-6 bg-white mb-6 shadow-sm rounded-lg">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">SEO</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-gray-700">Meta Title</Label>
              <Input
                name="metaTitle"
                value={formData.metaTitle}
                onChange={handleInputChange}
                placeholder="Meta Title"
                className="w-full"
              />
              {errors.metaTitle && (
                <p className="text-red-500 text-sm">{errors.metaTitle}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label className="text-gray-700">Meta Description</Label>
              <Textarea
                name="metaDescription"
                value={formData.metaDescription}
                onChange={handleInputChange}
                placeholder="Description"
                className="min-h-[100px]"
              />
              {errors.metaDescription && (
                <p className="text-red-500 text-sm">{errors.metaDescription}</p>
              )}
            </div>

            {/* Meta Keywords */}
            <div className="space-y-2">
              <Label className="text-gray-700">Meta Keywords</Label>
              <div className="space-y-2">
                {formData.metaKeywords.map((keyword, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <Input
                      value={keyword}
                      onChange={(e) =>
                        handleArrayFieldChange(
                          "metaKeywords",
                          index,
                          e.target.value
                        )
                      }
                      placeholder="Enter keyword"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        removeArrayFieldItem("metaKeywords", index)
                      }
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-md"
                      disabled={
                        formData.metaKeywords.length <= 1 && index === 0
                      }
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </Button>
                    {index === formData.metaKeywords.length - 1 && (
                      <Button
                        type="button"
                        variant="edit"
                        size="sm"
                        onClick={() => addArrayFieldItem("metaKeywords", "")}
                        className="gap-2 rounded border-2"
                      >
                        <FiPlus className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label className="text-gray-700">Tags</Label>
              <div className="space-y-2">
                {formData.tags.map((tag, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <Input
                      value={tag}
                      onChange={(e) =>
                        handleArrayFieldChange("tags", index, e.target.value)
                      }
                      placeholder="Enter tag"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeArrayFieldItem("tags", index)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-md"
                      disabled={formData.tags.length <= 1 && index === 0}
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </Button>
                    {index === formData.tags.length - 1 && (
                      <Button
                        type="button"
                        variant="edit"
                        size="sm"
                        onClick={() => addArrayFieldItem("tags", "")}
                        className="gap-2 rounded border-2"
                      >
                        <FiPlus className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-start pb-8">
          <Button
            type="button"
            variant="edit"
            className="border-gray-300 hover:bg-gray-50 rounded-md px-8"
            onClick={() => {
              // Reset form to initial state
              const searchParams = new URLSearchParams(window.location.search);
              const editDraftId = searchParams.get("editDraft");

              if (editDraftId) {
                // Reload the page to clear the draft
                window.location.href = window.location.pathname;
              } else {
                setFormData({
                  title: "",
                  productStyle: [],
                  collection: [],
                  description: "",
                  occasion: [],
                  jewelleryType: "",
                  returnPolicyNew: "",
                  noteNew: "",
                  length: "",
                  width: "",
                  height: "",
                  karigarName: "",
                  karigarEmail: "",
                  karigarPhone: "",
                  karigarLocation: "",
                  karigarExpertise: "",
                  karigarBio: "",
                  metaTitle: "",
                  metaDescription: "",
                  metaKeywords: [""],
                  tags: [""],
                  commonVariantFields: {
                    productSize: [],
                    gemstone: "",
                    gemstoneWeightCarat: "",
                    numberOfDiamonds: "",
                    numberOfSideDiamonds: "",
                    sideDiamondPriceCarat: "",
                    sideDiamondWeight: "",
                    sideDiamondQuality: "",
                    stock: "",
                    gst: "",

                    screwOption: [
                      { screwType: "", screwMaterial: "", notes: "" },
                    ],
                  },
                  commonMediaUploads: {},
                  productVariantData: [
                    {
                      metal: "",
                      metalColor: "",
                      metalWeightGram: "",
                      makingChargeWeightRangeId: "",
                      karigar: "",
                      isActive: false,
                      continueSelling: false,
                      images: [],
                      imagePreviews: [],
                    },
                  ],
                });
                setShowKarigarSection(false);
                setErrors({});
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
          >
            Reset
          </Button>
          <Button
            type="submit"
            className="bg-gray-900 text-white hover:bg-gray-800 rounded-md px-8"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create"}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;

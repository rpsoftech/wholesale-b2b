import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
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
  addProductVariantImage,
  addScrewToVariant,
  deleteProductVariant,
  getKarigarDetails,
  getProductById,
  getProductSize,
  getProductStyle,
  removeProductVariantImage,
  removeScrewFromVariant,
  updateProduct,
  updateProductVariantImageOrder,
} from "../../../api/Admin/ProductApi";
import { getGlobalDiscounts } from "../../../api/Admin/GlobalDiscount";
import { getOccassion } from "../../../api/Admin/OccationAPi";
import { getCollection } from "../../../api/Admin/CollectionApi";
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
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Skeleton } from "../../../components/ui/skeleton";

const DraggableImage = ({
  id,
  url,
  type,
  index,
  moveImage,
  removeImage,
  isCommon,
}) => {
  const ref = useRef(null);
  const [{ isDragging }, drag] = useDrag({
    type: "image",
    item: { id, index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: "image",
    hover(item, monitor) {
      if (!ref.current) return;
      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) return;

      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      const hoverMiddleY =
        (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = clientOffset.y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return;
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return;

      moveImage(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  drag(drop(ref));

  return (
    <div
      ref={ref}
      className={`relative h-40 w-40 rounded-md overflow-hidden aspect-square bg-gray-200 shadow-md ${
        isDragging ? "opacity-50" : "opacity-100"
      } ${isCommon ? "border-2 border-blue-500" : ""}`}
    >
      {type?.startsWith("video/") ? (
        <video controls className="h-full w-full object-cover">
          <source src={url} type={type} />
          Your browser does not support the video tag.
        </video>
      ) : (
        <img
          src={url}
          alt={`Media preview ${index + 1}`}
          className="h-full w-full object-cover"
        />
      )}

      {/* Common media badge */}
      {isCommon && (
        <div className="absolute top-1 left-1 bg-blue-500 text-white text-xs px-1 py-0.5 rounded">
          Common
        </div>
      )}

      <Button
        type="button"
        variant="destructive"
        size="sm"
        className="absolute top-1 right-1 p-1 rounded-full shadow-md h-6 w-6"
        onClick={() => removeImage(index)}
        disabled={isCommon} // Disable remove for common media
      >
        <FiTrash2 className="h-3 w-3" />
      </Button>
    </div>
  );
};

// Common Variant Fields Component (Same as Add Product)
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
              handleCommonFieldChange(
                "gemstoneWeightCarat",
                parseFloat(e.target.value) || 0
              )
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
              handleCommonFieldChange(
                "numberOfDiamonds",
                parseInt(e.target.value) || 0
              )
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
              handleCommonFieldChange(
                "numberOfSideDiamonds",
                parseInt(e.target.value) || 0
              )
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
              handleCommonFieldChange(
                "sideDiamondPriceCarat",
                parseFloat(e.target.value) || 0
              )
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
              handleCommonFieldChange(
                "sideDiamondWeight",
                parseFloat(e.target.value) || 0
              )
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
            onChange={(e) =>
              handleCommonFieldChange("stock", parseInt(e.target.value) || 0)
            }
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
            onChange={(e) =>
              handleCommonFieldChange("gst", Number(e.target.value) || 0)
            }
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
                  {(() => {
                    const selectedJewelleryType =
                      filterOptions.jewelleryType.find(
                        (type) => type.id === formData.jewelleryType
                      );

                    const isMensCollection =
                      selectedJewelleryType?.jewelryTypeSlug ===
                      "mens-collection";

                    const sizesToDisplay = isMensCollection
                      ? filterOptions.productSize
                      : filterOptions.productSize.filter(
                          (size) =>
                            size.jewelryTypeId === formData.jewelleryType
                        );

                    return sizesToDisplay.length > 0 ? (
                      <CommandGroup>
                        {sizesToDisplay.map((size) => (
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
                                {isMensCollection &&
                                  size?.JewelryType?.name && (
                                    <span className="text-gray-500 mr-1">
                                      [{size?.JewelryType.name}]
                                    </span>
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
                    );
                  })()}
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
                  handleCommonFieldChange(
                    "length",
                    parseFloat(e.target.value) || 0
                  )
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
                  handleCommonFieldChange(
                    "width",
                    parseFloat(e.target.value) || 0
                  )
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
                  handleCommonFieldChange(
                    "height",
                    parseFloat(e.target.value) || 0
                  )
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

// Enhanced Media Upload Grid Component with Variant-wise Preview
const MediaUploadGrid = ({ formData, setFormData, filterOptions }) => {
  const [selectedMetalColor, setSelectedMetalColor] = useState(null);
  const [variantMediaView, setVariantMediaView] = useState({});

  // Toggle variant media view for a specific metal color
  const toggleVariantView = (metalColorId) => {
    setVariantMediaView((prev) => ({
      ...prev,
      [metalColorId]: !prev[metalColorId],
    }));
  };

  // Get all variants for a specific metal color
  const getVariantsByMetalColor = (metalColorId) => {
    return formData.productVariantData.filter(
      (variant) => variant.metalColor === metalColorId
    );
  };

  // Get media for a specific variant
  const getVariantMedia = (variant) => {
    return variant.imagePreviews || [];
  };

  // Handle media upload (same as before but with enhanced tracking)
  const handleMediaUpload = async (metalColorId, files) => {
    const newPreviews = [];
    const newFiles = [];

    const uploadPromises = files.map(async (file) => {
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
        try {
          const variantsWithSameColor = formData.productVariantData.filter(
            (variant) =>
              variant.metalColor === metalColorId && variant.productVariantId
          );

          const variantUploadPromises = variantsWithSameColor.map(
            async (variant) => {
              const formDataImage = new FormData();
              formDataImage.append("image", file);

              try {
                const response = await addProductVariantImage(
                  variant.productVariantId,
                  formDataImage
                );
                if (response.status === 200) {
                  return {
                    variantId: variant.productVariantId,
                    imageData: response.data?.data,
                  };
                }
              } catch (err) {
                console.error(
                  `Failed to upload to variant ${variant.productVariantId}:`,
                  err
                );
                throw err;
              }
            }
          );

          const uploadResults = await Promise.all(variantUploadPromises);

          let previewObj;
          if (isVideo) {
            previewObj = {
              url: URL.createObjectURL(file),
              type: fileType,
              metalColorId,
              name: file.name,
              size: file.size,
              isNew: true,
              file,
              isCommon: true,
              uploadedVariants: uploadResults.map((result) => result.variantId),
              uploadedAt: new Date().toISOString(),
              id: `common-${Date.now()}-${Math.random()
                .toString(36)
                .substr(2, 9)}`,
            };
          } else {
            const reader = new FileReader();
            return new Promise((resolve) => {
              reader.onloadend = () => {
                previewObj = {
                  url: reader.result,
                  type: fileType,
                  metalColorId,
                  name: file.name,
                  size: file.size,
                  isNew: true,
                  file,
                  isCommon: true,
                  uploadedVariants: uploadResults.map(
                    (result) => result.variantId
                  ),
                  uploadedAt: new Date().toISOString(),
                  id: `common-${Date.now()}-${Math.random()
                    .toString(36)
                    .substr(2, 9)}`,
                };
                resolve({ file, preview: previewObj });
              };
              reader.readAsDataURL(file);
            });
          }

          return { file, preview: previewObj };
        } catch (error) {
          console.error("Upload error:", error);
          toast.error(`Failed to upload ${file.name}`);
          return null;
        }
      }
      return null;
    });

    try {
      const results = await Promise.all(uploadPromises);
      const successfulUploads = results.filter((result) => result !== null);

      successfulUploads.forEach(({ file, preview }) => {
        newFiles.push(file);
        newPreviews.push(preview);
      });

      if (successfulUploads.length > 0) {
        updateMediaState(metalColorId, newFiles, newPreviews);
        toast.success(`Uploaded ${successfulUploads.length} media files`);
      }
    } catch (error) {
      console.error("Error uploading media:", error);
      toast.error("Failed to upload some media files");
    }
  };

  const updateMediaState = (metalColorId, files, previews) => {
    setFormData((prev) => {
      const existingMedia = prev.commonMediaUploads?.[metalColorId] || {
        files: [],
        previews: [],
      };

      const updatedCommonMediaUploads = {
        ...prev.commonMediaUploads,
        [metalColorId]: {
          files: [...existingMedia.files, ...files],
          previews: [...existingMedia.previews, ...previews],
        },
      };

      // Auto-apply to variants with matching metal color
      const updatedVariants = prev.productVariantData.map((variant) => {
        if (variant.metalColor === metalColorId) {
          const commonMediaForColor = updatedCommonMediaUploads[metalColorId];

          // Combine existing variant media with common media
          const combinedPreviews = [
            ...commonMediaForColor.previews.map((preview) => ({
              ...preview,
              isCommon: true,
            })),
            ...variant.imagePreviews.filter((img) => !img.isCommon),
          ];

          const combinedFiles = [
            ...commonMediaForColor.files,
            ...variant.images.filter((file) => !file.isCommon),
          ];

          return {
            ...variant,
            images: combinedFiles,
            imagePreviews: combinedPreviews,
          };
        }
        return variant;
      });

      return {
        ...prev,
        commonMediaUploads: updatedCommonMediaUploads,
        productVariantData: updatedVariants,
      };
    });
  };

  // Enhanced remove media function with variant tracking
  const removeMedia = async (
    metalColorId,
    mediaIndex,
    isVariantSpecific = false,
    variantId = null
  ) => {
    if (isVariantSpecific && variantId) {
      // Remove variant-specific media
      const variant = formData.productVariantData.find(
        (v) => v.productVariantId === variantId
      );
      const mediaToRemove = variant?.imagePreviews?.[mediaIndex];

      if (mediaToRemove) {
        await removeVariantMedia(variantId, mediaToRemove, mediaIndex);
      }
      return;
    }

    // Remove common media (original logic)
    const mediaToRemove =
      formData.commonMediaUploads?.[metalColorId]?.previews?.[mediaIndex];

    if (mediaToRemove?.uploadedVariants) {
      try {
        toast.info(
          "Common media removal from server needs to be handled separately"
        );
      } catch (error) {
        console.error("Error removing media from server:", error);
        toast.error("Failed to remove media from server");
        return;
      }
    }

    if (mediaToRemove?.type?.startsWith("video/")) {
      URL.revokeObjectURL(mediaToRemove.url);
    }

    setFormData((prev) => {
      const updatedCommonMediaUploads = {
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

      // Remove from variants with matching metal color
      const updatedVariants = prev.productVariantData.map((variant) => {
        if (variant.metalColor === metalColorId) {
          const filteredPreviews = variant.imagePreviews.filter(
            (preview, index) =>
              !(
                preview.isCommon &&
                preview.metalColorId === metalColorId &&
                prev.commonMediaUploads?.[metalColorId]?.previews?.[mediaIndex]
                  ?.name === preview.name
              )
          );

          const filteredFiles = variant.images.filter(
            (file, index) =>
              !(
                file.isCommon &&
                file.metalColorId === metalColorId &&
                prev.commonMediaUploads?.[metalColorId]?.files?.[mediaIndex]
                  ?.name === file.name
              )
          );

          return {
            ...variant,
            images: filteredFiles,
            imagePreviews: filteredPreviews,
          };
        }
        return variant;
      });

      return {
        ...prev,
        commonMediaUploads: updatedCommonMediaUploads,
        productVariantData: updatedVariants,
      };
    });

    toast.success("Media removed successfully");
  };

  // Remove variant-specific media
  const removeVariantMedia = async (variantId, mediaToRemove, mediaIndex) => {
    if (mediaToRemove?.isNew) {
      if (
        mediaToRemove.url &&
        (mediaToRemove.type?.startsWith("video/") ||
          mediaToRemove.type?.startsWith("image/"))
      ) {
        URL.revokeObjectURL(mediaToRemove.url);
      }
    }

    setFormData((prev) => {
      const newVariants = prev.productVariantData.map((variant) => {
        if (variant.productVariantId === variantId) {
          return {
            ...variant,
            images: variant.images.filter((_, i) => i !== mediaIndex),
            imagePreviews: variant.imagePreviews.filter(
              (_, i) => i !== mediaIndex
            ),
          };
        }
        return variant;
      });

      return { ...prev, productVariantData: newVariants };
    });

    // Remove from server if it's an existing image
    if (typeof mediaToRemove === "object" && mediaToRemove?.id) {
      try {
        const response = await removeProductVariantImage(mediaToRemove.id);
        if (response.status === 200) {
          toast.success("Media removed successfully!");
        } else {
          toast.error("Failed to delete media");
        }
      } catch (err) {
        console.error("Delete error:", err);
        toast.error("Error deleting media");
      }
    }
  };

  // Get metal color name by ID
  const getMetalColorName = (metalColorId) => {
    const metalColor = filterOptions.metalColor.find(
      (mc) => mc.id === metalColorId
    );
    return metalColor?.name || `Color-${metalColorId}`;
  };

  // Get variant display name
  const getVariantDisplayName = (variant, index) => {
    const metalVariant = filterOptions.metalVariant.find(
      (mv) => mv.id === variant.metal
    );
    const metalName = metalVariant
      ? `${metalVariant.metalType?.name} - ${metalVariant.purityLabel}`
      : "Unknown Metal";
    return `Variant ${index + 1} (${metalName})`;
  };

  return (
    <Card className="p-4 sm:p-6 bg-white shadow-sm mb-6 rounded-lg">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">
        Media Upload by Metal Color
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filterOptions.metalColor.map((metalColor) => {
          const mediaForColor = formData.commonMediaUploads?.[
            metalColor.id
          ] || { files: [], previews: [] };
          const variantsForColor = getVariantsByMetalColor(metalColor.id);
          const showVariants = variantMediaView[metalColor.id];

          return (
            <div
              key={metalColor.id}
              className="border rounded-lg p-4 bg-gray-50"
            >
              <div className="flex items-center justify-between mb-3">
                <Label className="text-gray-700 font-semibold text-center">
                  {metalColor.name}
                </Label>
                {variantsForColor.length > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleVariantView(metalColor.id)}
                    className="text-xs p-1 h-6"
                  >
                    {showVariants ? "Hide Variants" : "Show Variants"}
                  </Button>
                )}
              </div>

              <div className="space-y-3">
                {/* Common Media Preview */}
                <div className="space-y-2">
                  <Label className="text-xs text-gray-600 font-medium">
                    Common Media ({mediaForColor.previews.length})
                  </Label>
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
                          <div className="absolute top-1 left-1 bg-blue-500 text-white text-xs px-1 py-0.5 rounded">
                            Common
                          </div>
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
                    <div className="text-center text-gray-500 text-sm p-4 border border-dashed rounded">
                      No common media uploaded
                    </div>
                  )}
                </div>

                {/* Variant-wise Media Preview */}
                {showVariants && variantsForColor.length > 0 && (
                  <div className="space-y-3 border-t pt-3">
                    <Label className="text-xs text-gray-600 font-medium block">
                      Variant-wise Media
                    </Label>
                    {variantsForColor.map((variant, variantIndex) => {
                      const variantMedia = getVariantMedia(variant).filter(
                        (media) => !media.isCommon
                      );
                      const variantName = getVariantDisplayName(
                        variant,
                        variantIndex
                      );

                      return (
                        <div
                          key={variant.productVariantId}
                          className="space-y-2"
                        >
                          <Label className="text-xs text-gray-700 font-medium">
                            {variantName}
                          </Label>
                          {variantMedia.length > 0 ? (
                            <div className="grid grid-cols-2 gap-2">
                              {variantMedia.map((media, mediaIndex) => (
                                <div
                                  key={mediaIndex}
                                  className="relative aspect-square rounded-md overflow-hidden bg-gray-200"
                                >
                                  {media.type?.startsWith("video/") ? (
                                    <video
                                      controls
                                      className="h-full w-full object-cover"
                                    >
                                      <source
                                        src={media.url}
                                        type={media.type}
                                      />
                                    </video>
                                  ) : (
                                    <img
                                      src={media.url}
                                      alt={`${variantName} media ${
                                        mediaIndex + 1
                                      }`}
                                      className="h-full w-full object-cover"
                                    />
                                  )}
                                  <div className="absolute top-1 left-1 bg-green-500 text-white text-xs px-1 py-0.5 rounded">
                                    Variant
                                  </div>
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    className="absolute top-1 right-1 p-1 rounded-full shadow-md h-5 w-5"
                                    onClick={() =>
                                      removeMedia(
                                        metalColor.id,
                                        mediaIndex,
                                        true,
                                        variant.productVariantId
                                      )
                                    }
                                  >
                                    <FiTrash2 className="h-3 w-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center text-gray-500 text-xs p-2 border border-dashed rounded">
                              No variant-specific media
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Upload Button */}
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
                  onChange={(e) => {
                    const files = Array.from(e.target.files);
                    if (files.length > 0) {
                      handleMediaUpload(metalColor.id, files);
                    }
                    e.target.value = "";
                  }}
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

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetchingProduct, setFetchingProduct] = useState(true);
  const [showKarigarSection, setShowKarigarSection] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [variantToDelete, setVariantToDelete] = useState({
    id: null,
    index: null,
  });

  // Initialize form data with same structure as Add Product
  const [formData, setFormData] = useState({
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
        productVariantId: "", // Added for edit functionality
        metal: "",
        metalColor: "",
        metalWeightGram: "",
        makingChargeWeightRangeId: "",
        karigar: "",
        isActive: false,
        continueSelling: false,
        images: [],
        imagePreviews: [],
        screwOption: [{ screwType: "", screwMaterial: "", notes: "" }],
      },
    ],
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

  // Fetch all filter options (same as Add Product)
  const fetchAllFilterOptions = async () => {
    setLoading(true);
    setFetchingProduct(true);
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
      setFetchingProduct(false);
    }
  };

  // Fetch product data and transform it to match Add Product structure

  const fetchProductData = async () => {
    setFetchingProduct(true);
    try {
      const response = await getProductById(id);
      const productData = response.data.data;

      // Check if any variant has "other" karigar
      const hasOtherKarigar = productData.productVariant.some(
        (variant) => variant.karigarId === "other"
      );
      setShowKarigarSection(hasOtherKarigar);

      // Extract common fields from the first variant (or implement your logic)
      const firstVariant = productData.productVariant[0] || {};

      // Transform product data to match Add Product structure
      setFormData({
        title: productData.name,
        productStyle: productData.productStyle
          ? productData.productStyle.map((style) => style.id)
          : [],
        jewelleryType: productData.jewelryTypeId,
        collection: productData.collection
          ? productData.collection.map((collection) => collection.id)
          : [],
        description: productData.description,
        occasion: productData.occasion
          ? productData.occasion.map((occasion) => occasion.id)
          : [],
        returnPolicyNew: productData.returnPolicyId || "",
        noteNew: productData.noteId || "",

        karigarName: productData.karigarName || "",
        karigarEmail: productData.karigarEmail || "",
        karigarPhone: productData.karigarPhone || "",
        karigarLocation: productData.karigarLocation || "",
        karigarExpertise: productData.karigarExpertise || "",
        karigarBio: productData.karigarBio || "",
        metaTitle: productData.metaTitle || "",
        metaDescription: productData.metaDescription || "",
        metaKeywords: productData.metaKeywords || [""],
        tags: productData.tags || [""],

        // Common variant fields - extract from first variant or implement your logic
        commonVariantFields: {
          productSize: firstVariant.productSize?.map((size) => size.id) || [],
          gemstone: firstVariant.gemstoneVariantId || "",
          gemstoneWeightCarat: firstVariant.gemstoneWeightInCarat || "",
          numberOfDiamonds: firstVariant.numberOfDiamonds || "",
          numberOfSideDiamonds: firstVariant.numberOfSideDiamonds || "",
          sideDiamondPriceCarat: firstVariant.sideDiamondPriceCarat || "",
          sideDiamondWeight: firstVariant.sideDiamondWeight || "",
          sideDiamondQuality: firstVariant.sideDiamondQuality || "",
          stock: firstVariant.stock || "",
          gst: Number(firstVariant.gst) || "",
          length: firstVariant.length || "",
          width: firstVariant.width || "",
          height: firstVariant.height || "",
          screwOption: firstVariant.ScrewOption?.map((screw) => ({
            screwType: screw.screwType || "",
            screwMaterial: screw.screwMaterial || "",
            notes: screw.notes || "",
          })) || [{ screwType: "", screwMaterial: "", notes: "" }],
        },

        // Common media uploads - you might need to implement this based on your media structure
        commonMediaUploads: {},

        // Transform variants to match Add Product structure
        productVariantData: productData.productVariant.map((variant) => ({
          productVariantId: variant.id,
          metal: variant.metalVariantId,
          metalColor: variant.metalColorId || "",
          metalWeightGram: variant.metalWeightInGram || "",
          makingChargeWeightRangeId: variant.makingChargeWeightRangeId || "",
          karigar: variant.karigarId || "",
          isActive: variant.isActive || false,
          continueSelling: variant.continueSelling || false,
          images: variant.productVariantImage || [],
          imagePreviews:
            variant.productVariantImage?.map((img) => ({
              id: img.id,
              url: img.imageUrl,
              type: img.imageUrl.match(/\.(mp4|mov|avi)$/i)
                ? "video/mp4"
                : "image/jpeg",
            })) || [],
        })),
      });
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Failed to load product data");
    } finally {
      setFetchingProduct(false);
    }
  };
  useEffect(() => {
    fetchAllFilterOptions();

    if (id) {
      fetchProductData();
    }
  }, [id]);

  // Handle input changes for top-level form data (same as Add Product)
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

  // Handle array field changes for top-level form data (same as Add Product)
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

  // Handle variant changes (same as Add Product with edit enhancements)
  const handleVariantChange = async (index, field, value) => {
    setFormData((prev) => {
      const newVariants = [...prev.productVariantData];
      newVariants[index] = { ...newVariants[index], [field]: value };

      // Auto-select media from common uploads when metal color changes
      if (field === "metalColor" && value) {
        const commonMediaForColor = prev.commonMediaUploads?.[value];

        if (commonMediaForColor) {
          // Combine common media with existing variant-specific media
          const existingVariantMedia = newVariants[index].imagePreviews.filter(
            (img) => !img.isCommon
          );
          const existingVariantFiles = newVariants[index].images.filter(
            (file) => !file.isCommon
          );

          newVariants[index] = {
            ...newVariants[index],
            images: [...commonMediaForColor.files, ...existingVariantFiles],
            imagePreviews: [
              ...commonMediaForColor.previews.map((preview) => ({
                ...preview,
                isCommon: true,
              })),
              ...existingVariantMedia,
            ],
          };
        } else {
          // Remove common media if no common media exists for this color
          newVariants[index] = {
            ...newVariants[index],
            images: newVariants[index].images.filter((file) => !file.isCommon),
            imagePreviews: newVariants[index].imagePreviews.filter(
              (img) => !img.isCommon
            ),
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

  // Add/remove variants (same as Add Product)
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

  // Enhanced validation schema (same as Add Product)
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
              if (!metalColor) return true;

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

  // Enhanced submit handler with same payload structure as Add Product
  const handleSubmit = async (e) => {
    e.preventDefault();

    const isValid = await validateFields();
    if (!isValid) return;

    setLoading(true);

    try {
      const formDataToSend = new FormData();

      // Append all basic product fields (same as Add Product)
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

      // Append array fields (same as Add Product)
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

      // Handle product variants with common fields merged (same as Add Product)
      formData.productVariantData.forEach((variant, index) => {
        // Merge common fields with variant-specific fields
        const mergedVariant = {
          ...formData.commonVariantFields,
          ...variant,
          productSize: formData.commonVariantFields?.productSize || [],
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

        // Append all variant fields (same structure as Add Product)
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
          mergedVariant.stock ? Number(mergedVariant.stock) : 0
        );

        formDataToSend.append(
          `productVariantData[${index}][gst]`,
          Number(mergedVariant.gst) || 0
        );
        formDataToSend.append(
          `productVariantData[${index}][numberOfDiamonds]`,
          Number(mergedVariant.numberOfDiamonds) || ""
        );
        formDataToSend.append(
          `productVariantData[${index}][numberOfSideDiamonds]`,
          Number(mergedVariant.numberOfSideDiamonds) || ""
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

        // Include productVariantId for existing variants
        if (variant.productVariantId) {
          formDataToSend.append(
            `productVariantData[${index}][productVariantId]`,
            variant.productVariantId
          );
        }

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

      const response = await updateProduct(id, formDataToSend);
      if (response.status === 200 || response.status === 201) {
        toast.success("Product updated successfully!");
        navigate("/admin/product/all-products");
      } else {
        toast.error(response.data?.message || "Failed to update product");
      }
    } catch (error) {
      console.log("Error updating product:", error);
      toast.error("Failed to update product");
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

  // Enhanced variant image handling (from old code)
  const handleVariantImageChange = async (variantIndex, e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const variant = formData.productVariantData[variantIndex];
    const variantId = variant.productVariantId;

    // Only proceed if we have a valid variant ID
    if (!variantId) {
      toast.error("Please save the variant first before uploading media");
      return;
    }

    const newPreviews = files.map((file) => ({
      url: file.type.startsWith("video/") ? URL.createObjectURL(file) : null,
      type: file.type,
      isNew: true,
      file,
      isCommon: false, // Mark as variant-specific media
    }));

    const imageFiles = files.filter((file) => !file.type.startsWith("video/"));
    const imagePreviews = await Promise.all(
      imageFiles.map((file) => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({
              url: reader.result,
              type: file.type,
              isNew: true,
              file,
              isCommon: false, // Mark as variant-specific media
            });
          };
          reader.readAsDataURL(file);
        });
      })
    );

    const finalPreviews = newPreviews.map((preview) => {
      if (preview.url) return preview;
      const imagePreview = imagePreviews.find((p) => p.file === preview.file);
      return imagePreview || preview;
    });

    setFormData((prev) => {
      const newVariants = [...prev.productVariantData];

      // Get common media for this variant's metal color
      const commonMedia = prev.commonMediaUploads?.[
        newVariants[variantIndex].metalColor
      ] || { files: [], previews: [] };

      newVariants[variantIndex] = {
        ...newVariants[variantIndex],
        images: [...commonMedia.files, ...files], // Common files + new variant-specific files
        imagePreviews: [
          ...commonMedia.previews.map((preview) => ({
            ...preview,
            isCommon: true,
          })),
          ...finalPreviews,
        ],
      };
      return { ...prev, productVariantData: newVariants };
    });

    // Upload images to server (only for variant-specific uploads)
    for (const file of files) {
      const formDataImage = new FormData();
      formDataImage.append("image", file);

      try {
        const response = await addProductVariantImage(variantId, formDataImage);
        if (response.status === 200) {
          toast.success("Media uploaded");
          fetchProductData();
        }
      } catch (err) {
        console.error(err);
        toast.error("Upload failed");
      }
    }
  };

  // Enhanced remove variant image (from old code)
  const removeVariantImage = async (variantIndex, imageIndex) => {
    const variant = formData.productVariantData[variantIndex];
    const imageToDelete = variant.images[imageIndex];
    const previewToDelete = variant.imagePreviews[imageIndex];

    // Don't remove common media from variant-specific removal
    if (previewToDelete?.isCommon) {
      toast.info(
        "This media is from common uploads. Remove it from the Media Upload by Metal Color section."
      );
      return;
    }

    if (previewToDelete?.isNew) {
      if (
        previewToDelete.url &&
        (previewToDelete.type?.startsWith("video/") ||
          previewToDelete.type?.startsWith("image/"))
      ) {
        URL.revokeObjectURL(previewToDelete.url);
      }
    }

    setFormData((prev) => {
      const newVariants = [...prev.productVariantData];
      newVariants[variantIndex] = {
        ...newVariants[variantIndex],
        images: newVariants[variantIndex].images.filter(
          (_, i) => i !== imageIndex
        ),
        imagePreviews: newVariants[variantIndex].imagePreviews.filter(
          (_, i) => i !== imageIndex
        ),
      };
      return { ...prev, productVariantData: newVariants };
    });

    // Remove from server if it's an existing image
    if (typeof imageToDelete === "object" && imageToDelete?.id) {
      try {
        const response = await removeProductVariantImage(imageToDelete.id);
        if (response.status === 200) {
          toast.success("Media removed successfully!");
        } else {
          toast.error("Failed to delete media");
        }
      } catch (err) {
        console.error("Delete error:", err);
        toast.error("Error deleting media");
      }
    }
  };

  // Save image order function (from old code)
  const saveImageOrder = async (variantId, variantIndex) => {
    const variant = formData.productVariantData[variantIndex];
    if (variant.imagePreviews.length === 0) return;

    try {
      const imagesToUpdate = variant.imagePreviews
        .filter((img) => img.id) // Only include saved images (with IDs)
        .map((item, index) => ({
          id: item.id,
          displayOrder: index,
        }));

      if (imagesToUpdate.length === 0) {
        toast.info("No image order changes to save");
        return;
      }

      const requestData = {
        images: imagesToUpdate,
      };

      const response = await updateProductVariantImageOrder(
        variantId,
        requestData
      );

      if (response.status === 200) {
        toast.success("Image order saved successfully");
        fetchProductData();
      } else {
        toast.error("Failed to save image order");
      }
    } catch (error) {
      console.error("Error saving order:", error);
      toast.error(
        error.response?.data?.message || "Failed to save image order"
      );
    }
  };

  // Enhanced variant deletion (from old code)
  const handleDeleteVariant = (variantId, index) => {
    if (!variantId) {
      removeVariant(index);
      return;
    }

    setVariantToDelete({ id: variantId, index });
    setDeleteConfirmOpen(true);
  };

  const confirmDelete = async () => {
    try {
      const response = await deleteProductVariant(variantToDelete.id);

      if (response.status === 200) {
        toast.success("Variant deleted successfully");
        removeVariant(variantToDelete.index);
      } else {
        toast.error("Failed to delete variant");
      }
    } catch (error) {
      console.error("Error deleting variant:", error);
      toast.error(error.response?.data?.message || "Failed to delete variant");
    } finally {
      setDeleteConfirmOpen(false);
      setVariantToDelete({ id: null, index: null });
    }
  };

  // In your variant mapping section, update the image upload part:
  const renderVariantImageUpload = (variant, index) => (
    <div className="md:col-span-2 space-y-2">
      <Label className="text-gray-700 block mb-2">
        Upload Media (Images & Videos)
      </Label>
      <div className="w-full border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 flex flex-col justify-center items-center relative hover:border-gray-400 transition-colors p-4">
        {variant.imagePreviews.length > 0 ? (
          <div className="w-full">
            <DndProvider backend={HTML5Backend}>
              <div
                className={`flex flex-wrap ${
                  variant.imagePreviews.length > 4
                    ? "justify-between gap-4"
                    : "justify-start gap-10"
                } items-center mb-4`}
              >
                {variant.imagePreviews.map((preview, imgIndex) => (
                  <DraggableImage
                    key={preview.id || imgIndex}
                    id={preview.id || imgIndex}
                    url={preview.url}
                    type={preview.type}
                    index={imgIndex}
                    isCommon={preview.isCommon}
                    moveImage={(fromIndex, toIndex) => {
                      setFormData((prev) => {
                        const newVariants = [...prev.productVariantData];
                        const newImages = [...newVariants[index].images];
                        const newPreviews = [
                          ...newVariants[index].imagePreviews,
                        ];

                        // Reorder images
                        const [movedImage] = newImages.splice(fromIndex, 1);
                        newImages.splice(toIndex, 0, movedImage);

                        // Reorder previews
                        const [movedPreview] = newPreviews.splice(fromIndex, 1);
                        newPreviews.splice(toIndex, 0, movedPreview);

                        // Update displayOrder for saved images
                        const updatedPreviews = newPreviews.map(
                          (item, idx) => ({
                            ...item,
                            displayOrder: idx,
                          })
                        );

                        newVariants[index] = {
                          ...newVariants[index],
                          images: newImages,
                          imagePreviews: updatedPreviews,
                        };

                        return {
                          ...prev,
                          productVariantData: newVariants,
                        };
                      });
                    }}
                    removeImage={(imgIndex) =>
                      removeVariantImage(index, imgIndex)
                    }
                  />
                ))}
              </div>
            </DndProvider>
            <div className="flex justify-between items-center">
              <Label
                htmlFor={`variant-image-${index}`}
                className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors cursor-pointer inline-block"
              >
                Add More Media
              </Label>
              <Button
                type="button"
                onClick={() => saveImageOrder(variant.productVariantId, index)}
                className="px-4 bg-emerald-500 text-sm text-white rounded-md hover:bg-emerald-700 transition-colors"
              >
                Save Order
              </Button>
            </div>
          </div>
        ) : (
          <>
            <UploadCloud className="w-10 h-10 text-gray-400 mb-3" />
            <p className="text-gray-500 text-sm mb-3">
              Drag & drop images/videos or click to browse
            </p>
            <Label
              htmlFor={`variant-image-${index}`}
              className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors cursor-pointer"
            >
              Select Files
            </Label>
          </>
        )}
        <Input
          type="file"
          accept="image/*,video/*"
          onChange={(e) => handleVariantImageChange(index, e)}
          className="hidden"
          id={`variant-image-${index}`}
          multiple
        />
      </div>
    </div>
  );

  // In your variant mapping, update the remove button:
  const renderVariantHeader = (variant, index) => (
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-lg font-semibold text-gray-800">
        Variant {index + 1}
      </h2>
      {index > 0 && (
        <Button
          type="button"
          variant="destructive"
          size="sm"
          onClick={() => handleDeleteVariant(variant.productVariantId, index)}
          className="gap-2 rounded-md"
        >
          <FiTrash2 className="w-4 h-4" /> Remove
        </Button>
      )}
    </div>
  );

  // Add the delete confirmation dialog:
  const renderDeleteDialog = () => (
    <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Confirm Deletion</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this variant? This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={confirmDelete}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete Variant"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  if (fetchingProduct || filterOptions.jewelleryType.length === 0) {
    return (
      <div className="w-full mx-auto">
        <div className="mb-3 sm:mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Edit Product
          </h2>
          <div className="flex flex-row items-center justify-between gap-2">
            <p className="text-md font-medium text-gray-600">Product Listing</p>
            <Link to={"/admin/product/all-products"} className="group">
              <button className="addButton text-sm sm:text-md font-medium text-gray-600 flex items-center gap-2 group-hover:gap-4 transition-all duration-300">
                <FaArrowLeftLong /> Back
              </button>
            </Link>
          </div>
        </div>
        {/* Main form skeleton */}
        <div className="space-y-6">
          <Card className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-5 w-1/4" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
              <div className="md:col-span-2 space-y-2">
                <Skeleton className="h-5 w-1/4" />
                <Skeleton className="h-40 w-full" />
              </div>
            </div>
          </Card>

          {/* Variant skeleton */}
          <Card className="p-6">
            <Skeleton className="h-8 w-1/4 mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-5 w-1/4" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          </Card>

          {/* Shipping skeleton */}
          <Card className="p-6">
            <Skeleton className="h-8 w-1/4 mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-5 w-1/4" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="w-full mx-auto">
        {/* Header Section */}
        <div className="mb-3 sm:mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Edit Product
          </h2>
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
          {/* Top Card Section - SAME AS ADD PRODUCT */}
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
                                    style.jewelryTypeId ===
                                    formData.jewelleryType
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
                                          ? [
                                              ...currentCollections,
                                              collection.id,
                                            ]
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
                            <CommandEmpty>
                              No collections available
                            </CommandEmpty>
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
                                      checked={formData.occasion.includes(
                                        occ.id
                                      )}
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

          {/* Common Variant Fields Section - SAME AS ADD PRODUCT */}
          <CommonVariantFields
            formData={formData}
            setFormData={setFormData}
            filterOptions={filterOptions}
          />
          {renderDeleteDialog()}
          {/* Metal Variants Section - SAME AS ADD PRODUCT */}
          {formData.productVariantData.map((variant, index) => (
            <Card
              key={index}
              className="p-4 sm:p-6 bg-white shadow-sm mb-6 rounded-lg"
            >
              {renderVariantHeader(variant, index)}
              {/* <div className="flex justify-between items-center mb-4">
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
              </div> */}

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
                              {metal?.metalType?.name} - {metal?.purityLabel} -
                              ₹{metal?.metalPriceInGram}/gm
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
                    <Label className="text-gray-700">
                      Metal Weight in Gram
                    </Label>
                    <Input
                      type="number"
                      value={variant.metalWeightGram}
                      onChange={(e) =>
                        handleVariantChange(
                          index,
                          "metalWeightGram",
                          parseFloat(e.target.value) || 0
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
                              {option?.discountType === "PERCENTAGE" ? "%" : ""}
                              )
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
                  {/* {variant.imagePreviews.length > 0 && (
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
                        Media automatically selected from common uploads based
                        on metal color
                      </p>
                    </div>
                  )} */}
                </div>
              )}

              {renderVariantImageUpload(variant, index)}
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

          {/* Karigar Section - SAME AS ADD PRODUCT */}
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

          {/* Media Upload Grid Section - SAME AS ADD PRODUCT */}
          <MediaUploadGrid
            formData={formData}
            setFormData={setFormData}
            filterOptions={filterOptions}
          />

          {/* SEO Section - SAME AS ADD PRODUCT */}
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
                  <p className="text-red-500 text-sm">
                    {errors.metaDescription}
                  </p>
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
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-gray-900 text-white hover:bg-gray-800 rounded-md px-8"
              disabled={loading}
            >
              {loading ? "Updating..." : "Update Product"}
            </Button>
          </div>
        </form>
      </div>
    </DndProvider>
  );
};

export default EditProduct;

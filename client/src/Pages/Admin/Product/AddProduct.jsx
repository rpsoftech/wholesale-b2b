import React, { useEffect, useState } from "react";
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
import {
  getMetalColor,
  getMetalType,
  getMetalVariant,
} from "../../../api/Admin/MetalApi";
import { getGemstoneVariant } from "../../../api/Admin/GemstoneApi";
import { FaArrowLeftLong } from "react-icons/fa6";
import {
  fetchAllMakingChargeWeightRanges,
  fetchGlobalMakingCharges,
  fetchMakingWeightByCategoryId,
} from "../../../api/Admin/MakingChargeApi";
import { getJewelleryType } from "../../../api/Admin/JewelleryApi";
import {
  getKarigarDetails,
  getProductById,
  getProductSize,
  getProductStyle,
  updateProduct,
} from "../../../api/Admin/ProductApi";
import { getGlobalDiscounts } from "../../../api/Admin/GlobalDiscount";
import { getOccassion } from "../../../api/Admin/OccationAPi";
import { getCollection } from "../../../api/Admin/CollectionApi";
import { createProduct } from "../../../api/Admin/ProductApi";
import { toast } from "sonner";
import AddMetalColorDialog from "./AddMetalColorDialog";

const AddProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    productStyle: "",
    category: "",
    collection: "",
    description: "",
    occasion: "",
    // Shipping
    length: "",
    weight: "",
    height: "",
    // Karigar
    karigarName: "",
    karigarEmail: "",
    karigarPhone: "",
    karigarLocation: "",
    karigarExpertise: "",
    karigarBio: "",
    // SEO
    metaTitle: "",
    metaDescription: "",
    // Arrays
    metaKeywords: [""],
    tags: [""],
    productVariantData: [
      {
        metal: "",
        gemstone: "",
        metalColor: "",
        gemstoneColor: "",
        productSize: "",
        makingChargeCategorySetId: "",
        makingChargeWeightRangeId: "",
        karigar: "",
        metalWeightGram: "",
        gemstoneWeightCarat: "",
        stock: "",
        gst: "",
        isFeatured: false,
        isNewArrival: false,
        newArrivalUntil: "",
        returnPolicy: "",
        continueSelling: false,
        images: [], // Changed from single image to array
        imagePreviews: [], // Changed from single preview to array
      },
    ],
  });

  const [filterOptions, setFilterOptions] = useState({
    metalVariant: [],
    gemstoneVariant: [],
    makingCharge: [],
    jewelleryType: [],
    productSize: [],
    globalDiscounts: [],
    occasion: [],
    productStyle: [],
    collection: [],
    makingChargeWeightRangeOptions: [],
    globalMakingChargesOptions: [],
    karigarOptions: [],
    metalTypeOptions: [],
    metalColor: [],
  });

  // console.log("filterOptions:", filterOptions);

  useEffect(() => {
    const fetchAllFilterOptions = async () => {
      setLoading(true);
      try {
        const [
          metalVariantRes,
          gemstoneVariantRes,
          makingChargeRes,
          jewelleryTypeRes,
          productSizeRes,
          globalDiscountsRes,
          occasionRes,
          productStyleRes,
          collectionRes,
          makingChargeWeightRangesRes,
          metalTypeRes,
          karigarDetailsRes,
          metalColorRes,
        ] = await Promise.all([
          getMetalVariant(),
          getGemstoneVariant(),
          fetchGlobalMakingCharges(),
          getJewelleryType(),
          getProductSize(),
          getGlobalDiscounts(),
          getOccassion(),
          getProductStyle(),
          getCollection(),
          fetchAllMakingChargeWeightRanges(),
          getMetalType(), // as category options
          getKarigarDetails(),
          getMetalColor(),
        ]);

        setFilterOptions({
          metalVariant: metalVariantRes.data?.data?.metalVariant || [],
          gemstoneVariant: gemstoneVariantRes.data?.data?.gemstoneVariant || [],
          makingCharge: makingChargeRes.data?.data || [],
          jewelleryType: jewelleryTypeRes.data?.data.jewelryType || [],
          productSize: productSizeRes.data?.data || [],
          globalDiscounts: globalDiscountsRes.data?.data || [],
          occasion: occasionRes.data?.data.result || [],
          productStyle: productStyleRes.data?.data.result || [],
          collection: collectionRes.data?.data?.collection || [],
          makingChargeWeightRangeOptions:
            makingChargeWeightRangesRes.data?.data.makingCharges || [],
          metalTypeOptions: metalTypeRes.data?.data || [],
          karigarOptions: karigarDetailsRes.data?.data || [],
          metalColor: metalColorRes.data?.data || [],
        });
      } catch (error) {
        console.log("Error fetching data :", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllFilterOptions();
  }, []);

  useEffect(() => {
    if (id) {
      setIsEditMode(true);
      fetchProductData();
    }
  }, [id]);

  const fetchProductData = async () => {
    setLoading(true);
    try {
      const response = await getProductById(id);
      const productData = response.data.data.products[0]; // Get the first product from the array
      console.log("Fetched product data:", productData);

      // Transform the API response to match your form structure
      setFormData({
        title: productData.name,
        productStyle: productData.productStyleId,
        category: productData.productVariant?.metalVariant?.metalType?.id,
        jewelleryType: productData.jewelryTypeId,
        collection: productData.collectionId,
        description: productData.description,
        occasion: productData.occasionId || "",
        // Shipping
        length: productData.length || "",
        weight: productData.weight || "",
        height: productData.height || "",
        // Karigar
        karigarName: productData.karigarName || "",
        karigarEmail: productData.karigarEmail || "",
        karigarPhone: productData.karigarPhone || "",
        karigarLocation: productData.karigarLocation || "",
        karigarExpertise: productData.karigarExpertise || "",
        karigarBio: productData.karigarBio || "",
        // SEO
        metaTitle: productData.metaTitle || "",
        metaDescription: productData.metaDescription || "",
        // Arrays
        metaKeywords: productData.metaKeywords || [""],
        tags: productData.tags || [""],

        // Transform variants
        productVariantData: productData.productVariant.map((variant) => ({
          metal: variant.metalVariantId,
          gemstone: variant.gemstoneVariantId,
          metalColor: variant.metalColorId || "",
          gemstoneColor: variant.gemstoneColor || "",
          productSize: variant.productSizeId,
          makingChargeCategorySetId: variant.makingChargeCategorySetId || "",
          makingChargeWeightRangeId: variant.makingChargeWeightRangeId,
          karigar: variant.karigarId || "",
          metalWeightGram: variant.metalWeightInGram || "",
          gemstoneWeightCarat: variant.gemstoneWeightInCarat || "",
          stock: variant.stock || "",
          gst: variant.gst || "",
          isFeatured: variant.isFeatured || false,
          isNewArrival: variant.isNewArrival || false,
          newArrivalUntil: variant.newArrivalUntil || "",
          returnPolicy: variant.returnPolicyText || "",
          continueSelling: variant.continueSelling || false,
          images: variant.productVariantImage || [],
          imagePreviews:
            variant.productVariantImage.map((img) => img.imageUrl) || [],
        })),
      });
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Failed to load product data");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Array field handlers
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

  // Variant handlers
  const handleVariantChange = (index, field, value) => {
    setFormData((prev) => {
      const newVariants = [...prev.productVariantData];
      newVariants[index] = { ...newVariants[index], [field]: value };
      return { ...prev, productVariantData: newVariants };
    });
  };

  const handleVariantImageChange = (index, e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const newPreviews = [];
    const fileReaders = files.map((file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          newPreviews.push(reader.result);
          resolve();
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(fileReaders).then(() => {
      setFormData((prev) => {
        const newVariants = [...prev.productVariantData];
        newVariants[index] = {
          ...newVariants[index],
          images: [...newVariants[index].images, ...files],
          imagePreviews: [...newVariants[index].imagePreviews, ...newPreviews],
        };
        return { ...prev, productVariantData: newVariants };
      });
    });
  };

  const removeVariantImage = (variantIndex, imageIndex) => {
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
  };

  const addVariant = () => {
    setFormData((prev) => ({
      ...prev,
      productVariantData: [
        ...prev.productVariantData,
        {
          metal: "",
          gemstone: "",
          metalColor: "",
          gemstoneColor: "",
          productSize: "",
          makingChargeCategorySetId: "",
          makingChargeWeightRangeId: "",
          karigar: "",
          metalWeightGram: "",
          gemstoneWeightCarat: "",
          stock: "",
          gst: "",
          isFeatured: false,
          isNewArrival: false,
          newArrivalUntil: "",
          returnPolicy: "",
          continueSelling: false,
          images: [], // Changed to array
          imagePreviews: [], // Changed to array
        },
      ],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();

      // Append all the required fields as before
      formDataToSend.append("name", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("jewelryTypeId", formData.jewelleryType);
      formDataToSend.append("collectionId", formData.collection);
      formDataToSend.append("productStyleId", formData.productStyle);
      formDataToSend.append("metaTitle", formData.metaTitle);
      formDataToSend.append("metaDescription", formData.metaDescription);

      // Append metaKeywords array
      formData.metaKeywords.forEach((keyword, index) => {
        if (keyword) {
          formDataToSend.append(`metaKeywords[]`, keyword);
        }
      });

      // Append tags array
      formData.tags.forEach((tag, index) => {
        if (tag) {
          formDataToSend.append(`tags[]`, tag);
        }
      });

      // Handle product variants - only required fields
      formData.productVariantData.forEach((variant, index) => {
        formDataToSend.append(
          `productVariantData[${index}][metalVariantId]`,
          variant.metal
        );
        formDataToSend.append(
          `productVariantData[${index}][gemstoneVariantId]`,
          variant.gemstone
        );
        formDataToSend.append(
          `productVariantData[${index}][makingChargeWeightRangeId]`,
          variant.makingChargeWeightRangeId
        );
        formDataToSend.append(
          `productVariantData[${index}][metalWeightInGram]`,
          variant.metalWeightGram
        );
        formDataToSend.append(
          `productVariantData[${index}][gemstoneWeightInCarat]`,
          variant.gemstoneWeightCarat
        );
        formDataToSend.append(
          `productVariantData[${index}][productSizeId]`,
          variant.productSize
        );
        formDataToSend.append(
          `productVariantData[${index}][occasionId]`,
          formData.occasion
        );
        formDataToSend.append(
          `productVariantData[${index}][stock]`,
          variant.stock
        );
        formDataToSend.append(`productVariantData[${index}][gst]`, variant.gst);
        formDataToSend.append(
          `productVariantData[${index}][returnPolicyText]`,
          variant.returnPolicy
        );

        // Append all images for this variant with the correct field name
        variant.images.forEach((image, imgIndex) => {
          formDataToSend.append(`variant_${index}`, image);
        });
      });

      // Make API call
      if (isEditMode) {
        // For update
        const response = await updateProduct(id, formDataToSend);
        if (response.status === 200) {
          toast.success("Product updated successfully!");
          navigate("/admin/product/all-products");
        }
      } else {
        // For create (existing code)
        const response = await createProduct(formDataToSend);
        if (response.status === 201) {
          toast.success("Product created successfully!");
          navigate("/admin/product/all-products");
        }
      }
      if (response.status === 201) {
        toast.success("Product created successfully!");
        navigate("/admin/product/all-products");
      } else {
        toast.error(response.data?.message || "Failed to create product");
      }
    } catch (error) {
      console.error("Error creating product:", error);
      toast.error(error.response?.data?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="w-full  mx-auto ">
        {/* Header Section */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {" "}
            {isEditMode ? "Edit Product" : "Add Product"}
          </h2>
          <div className="flex flex-col md:flex-row items-center justify-between gap-2">
            <p className="text-md font-medium text-gray-600">Product Listing</p>
            <Link to={"/admin/product/all-products"} className="group">
              <button className="addButton text-md font-medium text-gray-600 flex items-center gap-2 group-hover:gap-4 transition-all duration-300">
                <FaArrowLeftLong /> Back
              </button>
            </Link>
          </div>
        </div>

        <form onSubmit={handleSubmit} autoComplete="off">
          {/* Main Product Form Card */}
          <Card className="p-6 bg-white mb-6 shadow-sm rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              </div>

              {/* Product Style */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Product Style
                </label>
                <Select
                  value={formData.productStyle}
                  onValueChange={(value) =>
                    handleSelectChange("productStyle", value)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select product style" />
                  </SelectTrigger>
                  <SelectContent>
                    {filterOptions.productStyle.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Category */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Category
                </label>
                <Select
                  value={formData.category}
                  onValueChange={(value) =>
                    handleSelectChange("category", value)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {filterOptions.metalTypeOptions.map((type) => (
                      <SelectItem key={type.id} value={type.id}>
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Jewellery Type */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Jewellery Type
                </label>
                <Select
                  value={formData.jewelleryType}
                  onValueChange={(value) =>
                    handleSelectChange("jewelleryType", value)
                  }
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
              </div>

              {/* Collection */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Collection
                </label>
                <Select
                  value={formData.collection}
                  onValueChange={(value) =>
                    handleSelectChange("collection", value)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select collection" />
                  </SelectTrigger>
                  <SelectContent>
                    {filterOptions.collection.map((collection) => (
                      <SelectItem key={collection.id} value={collection.id}>
                        {collection.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Description */}
              <div className=" space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <Textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your Product"
                  className="min-h-[100px]"
                />
              </div>

              {/* Occasion */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Occasion
                </label>
                <Select
                  value={formData.occasion}
                  onValueChange={(value) =>
                    handleSelectChange("occasion", value)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select occasion" />
                  </SelectTrigger>
                  <SelectContent>
                    {filterOptions.occasion.map((occ) => (
                      <SelectItem key={occ.id} value={occ.id}>
                        {occ.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>

          {/* Variants Section */}
          {formData.productVariantData.map((variant, index) => (
            <Card
              key={index}
              className="p-6 bg-white shadow-sm mb-6 rounded-lg"
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Variant {index + 1}
                </h2>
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Variant Fields */}
                <div className="space-y-2">
                  <Label className="text-gray-700">Metal</Label>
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
                      {filterOptions.metalVariant.map((metal) => (
                        <SelectItem key={metal.id} value={metal.id}>
                          {metal?.metalType?.name} - {metal?.purityLabel}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700">Gemstone</Label>
                  <Select
                    value={variant.gemstone}
                    onValueChange={(value) =>
                      handleVariantChange(index, "gemstone", value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select gemstone" />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.gemstoneVariant.map((gemstone) => (
                        <SelectItem key={gemstone.id} value={gemstone.id}>
                          {gemstone?.gemstoneType?.name} - {gemstone?.clarity}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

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
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700">Gemstone Color</Label>
                  <Input
                    value={variant.gemstoneColor}
                    onChange={(e) =>
                      handleVariantChange(
                        index,
                        "gemstoneColor",
                        e.target.value
                      )
                    }
                    placeholder="Gemstone color"
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700">Product Size</Label>
                  <Select
                    value={variant.productSize}
                    onValueChange={(value) =>
                      handleVariantChange(index, "productSize", value)
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select size" />
                    </SelectTrigger>
                    <SelectContent>
                      {filterOptions.productSize.map((size) => (
                        <SelectItem key={size.id} value={size.id}>
                          {size.label} - {size.unit}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700">
                    Making Charge Weight Range
                  </Label>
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
                      {filterOptions.makingChargeWeightRangeOptions.map(
                        (option) => (
                          <SelectItem key={option.id} value={option.id}>
                            Weight Min-{option.minWeight} - Weight Max-
                            {option.maxWeight}
                          </SelectItem>
                        )
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700">Karigar</Label>
                  <Select
                    value={variant.karigar}
                    onValueChange={(value) =>
                      handleVariantChange(index, "karigar", value)
                    }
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
                    </SelectContent>
                  </Select>
                </div>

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
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700">
                    Gemstone Weight in Carat
                  </Label>
                  <Input
                    type="number"
                    value={variant.gemstoneWeightCarat}
                    onChange={(e) =>
                      handleVariantChange(
                        index,
                        "gemstoneWeightCarat",
                        e.target.value
                      )
                    }
                    placeholder="Gemstone weight"
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700">Stock</Label>
                  <Input
                    type="number"
                    value={variant.stock}
                    onChange={(e) =>
                      handleVariantChange(index, "stock", e.target.value)
                    }
                    placeholder="Stock quantity"
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-700">GST</Label>
                  <Input
                    type="text"
                    value={variant.gst}
                    onChange={(e) =>
                      handleVariantChange(index, "gst", e.target.value)
                    }
                    placeholder="GST percentage"
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor={`isFeatured-${index}`}
                    className="text-gray-700"
                  >
                    Is Featured
                  </Label>
                  <Select
                    value={variant.isFeatured ? "true" : "false"}
                    onValueChange={(value) =>
                      handleVariantChange(index, "isFeatured", value === "true")
                    }
                  >
                    <SelectTrigger className="">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">True</SelectItem>
                      <SelectItem value="false">False</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor={`isNewArrival-${index}`}
                    className="text-gray-700"
                  >
                    Is New Arrival
                  </Label>
                  <Select
                    value={variant.isNewArrival ? "true" : "false"}
                    onValueChange={(value) =>
                      handleVariantChange(
                        index,
                        "isNewArrival",
                        value === "true"
                      )
                    }
                  >
                    <SelectTrigger className="">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">True</SelectItem>
                      <SelectItem value="false">False</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {variant.isNewArrival && (
                  <div className="space-y-2">
                    <Label className="text-gray-700">New Arrival Until</Label>
                    <Input
                      type="date"
                      value={variant.newArrivalUntil}
                      onChange={(e) =>
                        handleVariantChange(
                          index,
                          "newArrivalUntil",
                          e.target.value
                        )
                      }
                      className="w-full"
                    />
                  </div>
                )}

                <div className="space-y-2">
                  <Label className="text-gray-700">Return Policy Text</Label>
                  <Input
                    type="text"
                    value={variant.returnPolicy}
                    onChange={(e) =>
                      handleVariantChange(index, "returnPolicy", e.target.value)
                    }
                    placeholder="Return policy"
                    className="w-full"
                  />
                </div>

                {/* Checkbox */}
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

                {/* Image Upload */}
                <div className="md:col-span-2 space-y-2">
                  <Label className="text-gray-700 block mb-2">
                    Upload Media
                  </Label>
                  <div className="w-full border-2 border-dashed border-gray-300 rounded-lg bg-gray-50 flex flex-col justify-center items-center relative hover:border-gray-400 transition-colors p-4">
                    {variant.imagePreviews.length > 0 ? (
                      <div className="w-full">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
                          {variant.imagePreviews.map((preview, imgIndex) => (
                            <div
                              key={imgIndex}
                              className="relative h-32 rounded-md overflow-hidden"
                            >
                              <img
                                src={preview}
                                alt={`Variant preview ${imgIndex + 1}`}
                                className="h-full w-full object-cover"
                              />
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                className="absolute top-1 right-1 p-1 rounded-full shadow-md h-6 w-6"
                                onClick={() =>
                                  removeVariantImage(index, imgIndex)
                                }
                              >
                                <FiTrash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                        <Label
                          htmlFor={`variant-image-${index}`}
                          className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors cursor-pointer inline-block"
                        >
                          Add More Images
                        </Label>
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="w-10 h-10 text-gray-400 mb-3" />
                        <p className="text-gray-500 text-sm mb-3">
                          Drag & drop images or click to browse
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
                      accept="image/*"
                      onChange={(e) => handleVariantImageChange(index, e)}
                      className="hidden"
                      id={`variant-image-${index}`}
                      multiple
                    />
                  </div>
                </div>
              </div>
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

          {/* Shipping Section */}
          <Card className="p-6 bg-white mb-6 shadow-sm rounded-lg">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Shipping
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-gray-700">Length</Label>
                <Input
                  name="length"
                  value={formData.length}
                  onChange={handleInputChange}
                  placeholder="Mention Length"
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-700">Weight</Label>
                <Input
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="Mention Weight"
                  className="w-full"
                />
              </div>
              <div className="space-y-2 md:col-span-2 md:w-1/2">
                <Label className="text-gray-700">Height</Label>
                <Input
                  name="height"
                  value={formData.height}
                  onChange={handleInputChange}
                  placeholder="Mention Height"
                  className="w-full"
                />
              </div>
            </div>
          </Card>

          {/* Karigar Section */}
          <Card className="p-6 bg-white mb-6 shadow-sm rounded-lg">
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

          {/* SEO Section */}
          <Card className="p-6 bg-white mb-6 shadow-sm rounded-lg">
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
              </div>

              {/* Meta Keywords (array) */}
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
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addArrayFieldItem("metaKeywords", "")}
                  className="gap-2 rounded-md mt-2"
                >
                  <FiPlus className="w-4 h-4" /> Add Keyword
                </Button>
              </div>

              {/* Tags (array) */}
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
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addArrayFieldItem("tags", "")}
                  className="gap-2 rounded-md mt-2"
                >
                  <FiPlus className="w-4 h-4" /> Add Tag
                </Button>
              </div>
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-start pb-8">
            <Button
              type="button"
              variant="edit"
              className="border-gray-300 hover:bg-gray-50 rounded-md px-8"
              onClick={() =>
                setFormData({
                  title: "",
                  productStyle: "",
                  category: "",
                  collection: "",
                  description: "",
                  occasion: "",
                  length: "",
                  weight: "",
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
                  productVariantData: [
                    {
                      metal: "",
                      gemstone: "",
                      metalColor: "",
                      gemstoneColor: "",
                      productSize: "",
                      makingChargeCategorySetId: "",
                      makingChargeWeightRangeId: "",
                      karigar: "",
                      metalWeightGram: "",
                      gemstoneWeightCarat: "",
                      stock: "",
                      gst: "",
                      isFeatured: false,
                      isNewArrival: false,
                      newArrivalUntil: "",
                      returnPolicy: "",
                      continueSelling: false,
                      image: null,
                      imagePreview: null,
                    },
                  ],
                })
              }
            >
              Reset
            </Button>
            <Button
              type="submit"
              className="bg-gray-900 text-white hover:bg-gray-800 rounded-md px-8"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  {isEditMode ? "Updating..." : "Creating..."}
                </span>
              ) : isEditMode ? (
                "Update"
              ) : (
                "Create"
              )}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
};

export default AddProduct;

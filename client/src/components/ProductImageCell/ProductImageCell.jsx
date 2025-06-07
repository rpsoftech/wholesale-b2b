import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogHeader,
} from "../ui/dialog";
import { TableCell } from "../ui/table";
import { Button } from "../ui/button";
import { FiTrash2, FiPlus, FiX, FiImage } from "react-icons/fi";
import { toast } from "sonner";
import {
  removeProductVariantImage,
  addProductVariantImage,
} from "../../api/Admin/ProductApi";

const ImageGalleryDialog = ({
  images: initialImages,
  productName,
  variantId,
  refreshData,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [images, setImages] = useState(initialImages);
  const [newImages, setNewImages] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleDeleteImage = async (imageId) => {
    setIsDeleting(true);
    try {
      const response = await removeProductVariantImage(imageId);
      if (response.status === 200) {
        toast.success(response.data.message || "Image deleted successfully");
        setImages(images.filter((img) => img.id !== imageId));
        refreshData();
      } else {
        toast.error(response.data.message || "Failed to delete image");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(error.response?.data?.message || "Failed to delete image");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddImages = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    // Combine with existing new images if any
    setNewImages((prev) => [...prev, ...files]);

    // Create preview URLs
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviewUrls((prev) => [...prev, ...urls]);
  };

  const removePreviewImage = (index) => {
    const updatedFiles = [...newImages];
    updatedFiles.splice(index, 1);
    setNewImages(updatedFiles);

    const updatedUrls = [...previewUrls];
    URL.revokeObjectURL(updatedUrls[index]); // Clean up memory
    updatedUrls.splice(index, 1);
    setPreviewUrls(updatedUrls);
  };

  const uploadImages = async () => {
    if (newImages.length === 0) {
      toast.warning("Please select at least one image to upload");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      newImages.forEach((file) => {
        formData.append("files", file);
      });

      const response = await addProductVariantImage(variantId, formData);

      if (response.status === 200) {
        toast.success(response.data.message || "Images added successfully");
        setNewImages([]);
        setPreviewUrls([]);
        refreshData();
      } else {
        toast.error(response.data.message || "Failed to add images");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error.response?.data?.message || "Failed to add images");
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    setImages(initialImages);
  }, [initialImages]);

  // Clean up preview URLs when component unmounts
  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  return (
    <div>
      <DialogHeader>
        <DialogTitle className="tracking-wider leading-normal">
          Manage Images for {productName}
        </DialogTitle>
      </DialogHeader>

      {/* Image upload section */}
      <div className="my-4">
        <div className="flex items-center justify-between gap-4 mb-4">
          <label className="cursor-pointer">
            <span className="inline-flex items-center text-xs px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90">
              <FiPlus className="mr-2" /> Select Images
            </span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleAddImages}
            />
          </label>

          {(previewUrls.length > 0 || images.length === 0) && (
            <Button
              variant="edit"
              className="text-[10px] rounded border-2"
              onClick={uploadImages}
              disabled={isUploading || previewUrls.length === 0}
            >
              {isUploading
                ? "Uploading..."
                : `Upload ${previewUrls.length} Image(s)`}
            </Button>
          )}
        </div>

        {/* Preview new images */}
        {previewUrls.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            {previewUrls.map((url, index) => (
              <div key={index} className="aspect-square relative group">
                <img
                  src={url}
                  alt={`Preview ${index + 1}`}
                  loading="lazy"
                  className="w-full h-full object-fit rounded-lg bg-gray-100"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 p-1 h-8 w-8 rounded-full bg-red-500 hover:bg-red-600 text-white"
                  onClick={() => removePreviewImage(index)}
                >
                  <FiX className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {/* Empty state when no images exist */}
        {images.length === 0 && previewUrls.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed rounded-lg">
            <FiImage className="h-12 w-12 text-gray-400 mb-4" />
            <p className="text-gray-500 mb-4">
              No images available for this variant
            </p>
            <label className="cursor-pointer">
              <span className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
                <FiPlus className="mr-2" /> Add Images
              </span>
              <input
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={handleAddImages}
              />
            </label>
          </div>
        )}
      </div>

      {/* Existing images */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-4 ">
          {images.map((image, index) => (
            <div key={image.id} className="aspect-square cp relative group">
              <img
                src={image.imageUrl}
                alt={`${productName} - ${index + 1}`}
                loading="lazy"
                className="w-full h-full object-fit rounded-lg cursor-pointer bg-gray-100"
                onClick={() => setCurrentIndex(index)}
              />
              <div className="absolute top-2 right-2 hover:bg-black/30 bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded-lg flex items-end justify-end">
                <Button
                  variant="edit"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 rounded transition-opacity duration-200"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteImage(image.id);
                  }}
                  disabled={isDeleting}
                >
                  <FiTrash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ProductImageCell = ({ item, refreshData }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const hasImages = item?.productVariantImage?.length > 0;

  return (
    <TableCell className="min-w-[80px]">
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        {hasImages ? (
          <div className="relative aspect-square w-16">
            <img
              src={item.productVariantImage[0].imageUrl}
              alt={item.products?.name}
              loading="lazy"
              className="w-full h-full object-fit rounded bg-gray-100"
            />
            {item.productVariantImage.length > 0 && (
              <DialogTrigger asChild>
                <button
                  className="absolute bottom-0 right-0 bg-black bg-opacity-70 hover:bg-opacity-90 text-white text-xs rounded size-5 flex items-center justify-center cursor-pointer transition-all"
                  onClick={(e) => e.stopPropagation()}
                >
                  +{item.productVariantImage.length - 1}
                </button>
              </DialogTrigger>
            )}
          </div>
        ) : (
          <DialogTrigger asChild>
            <div className="relative aspect-square w-16 border border-dashed rounded flex items-center justify-center cursor-pointer hover:bg-gray-50">
              <FiImage className="h-6 w-6 text-gray-400" />
            </div>
          </DialogTrigger>
        )}

        <DialogContent className="sm:max-w-[625px] max-h-[73vh] overflow-y-auto">
          <ImageGalleryDialog
            images={item.productVariantImage || []}
            productName={item.products?.name}
            variantId={item.id}
            refreshData={refreshData}
          />
        </DialogContent>
      </Dialog>
    </TableCell>
  );
};

export default ProductImageCell;

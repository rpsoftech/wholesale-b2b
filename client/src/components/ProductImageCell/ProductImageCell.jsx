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
import { FiTrash2, FiPlus, FiX, FiImage, FiVideo } from "react-icons/fi";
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
  const [mediaItems, setMediaItems] = useState(initialImages);
  const [newMedia, setNewMedia] = useState([]);
  const [previewItems, setPreviewItems] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleDeleteMedia = async (mediaId) => {
    setIsDeleting(true);
    try {
      const response = await removeProductVariantImage(mediaId);
      if (response.status === 200) {
        toast.success(response.data.message || "Media deleted successfully");
        setMediaItems(mediaItems.filter((item) => item.id !== mediaId));
        // setTimeout(refreshData, 1000);
      } else {
        toast.error(response.data.message || "Failed to delete media");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(error.response?.data?.message || "Failed to delete media");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddMedia = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const newItems = files.map((file) => {
      const isVideo = file.type.startsWith("video/");
      return {
        file,
        url: URL.createObjectURL(file),
        type: isVideo ? "video" : "image",
        isNew: true,
      };
    });

    setNewMedia((prev) => [...prev, ...files]);
    setPreviewItems((prev) => [...prev, ...newItems]);
  };

  const removePreviewItem = (index) => {
    const updatedFiles = [...newMedia];
    updatedFiles.splice(index, 1);
    setNewMedia(updatedFiles);

    const updatedPreviews = [...previewItems];
    URL.revokeObjectURL(updatedPreviews[index].url); // Clean up memory
    updatedPreviews.splice(index, 1);
    setPreviewItems(updatedPreviews);
  };

  const uploadMedia = async () => {
    if (newMedia.length === 0) {
      toast.warning("Please select at least one file to upload");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      newMedia.forEach((file) => {
        formData.append("files", file);
      });

      const response = await addProductVariantImage(variantId, formData);

      if (response.status === 200) {
        toast.success(response.data.message || "Media added successfully");
        setNewMedia([]);
        setPreviewItems([]);
         if (response.data.media) {
          setMediaItems(response.data.media.map(item => ({
            ...item,
            url: item.imageUrl,
            type: item.imageUrl.match(/\.(mp4|mov|avi|webm)$/i) ? "video" : "image",
          })));
        } else {
          
          setTimeout(refreshData, 1000);
        }
      } else {
        toast.error(response.data.message || "Failed to add media");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error.response?.data?.message || "Failed to add media");
    } finally {
      setIsUploading(false);
    }
  };

  useEffect(() => {
    // Map existing media items to include type information
    const mappedItems = initialImages.map((item) => ({
      ...item,
      url: item.imageUrl,
      type: item.imageUrl.match(/\.(mp4|mov|avi|webm)$/i) ? "video" : "image",
    }));
    setMediaItems(mappedItems);
  }, [initialImages]);

  useEffect(() => {
    return () => {
      previewItems.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [previewItems]);

  return (
    <div>
      <DialogHeader>
        <DialogTitle className="tracking-wider leading-normal">
          Manage Media for {productName}
        </DialogTitle>
      </DialogHeader>

      <div className="my-4">
        <div className="flex items-center justify-between gap-4 mb-4">
          <label className="cursor-pointer">
            <span className="inline-flex items-center text-xs px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90">
              <FiPlus className="mr-2" /> Select Media
            </span>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              className="hidden"
              onChange={handleAddMedia}
            />
          </label>

          {(previewItems.length > 0 || mediaItems.length === 0) && (
            <Button
              variant="edit"
              className="text-[10px] rounded border-2"
              onClick={uploadMedia}
              disabled={isUploading || previewItems.length === 0}
            >
              {isUploading
                ? "Uploading..."
                : `Upload ${previewItems.length} File(s)`}
            </Button>
          )}
        </div>

        {previewItems.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            {previewItems.map((item, index) => (
              <div key={index} className="aspect-square relative group">
                {item.type === "video" ? (
                  <video
                    controls
                    className="w-full h-full object-cover rounded-lg bg-gray-100"
                  >
                    <source src={item.url} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                ) : (
                  <img
                    src={item.url}
                    alt={`Preview ${index + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover rounded-lg bg-gray-100"
                  />
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-2 right-2 p-1 h-8 w-8 rounded-full bg-red-500 hover:bg-red-600 text-white"
                  onClick={() => removePreviewItem(index)}
                >
                  <FiX className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {mediaItems.length === 0 && previewItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed rounded-lg">
            <div className="flex gap-2 mb-4">
              <FiImage className="h-12 w-12 text-gray-400" />
            </div>
            <p className="text-gray-500 mb-4">
              No media available for this variant
            </p>
            <label className="cursor-pointer">
              <span className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90">
                <FiPlus className="mr-2" /> Add Media
              </span>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                className="hidden"
                onChange={handleAddMedia}
              />
            </label>
          </div>
        )}
      </div>

      {/* Existing media */}
      {mediaItems.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {mediaItems.map((item, index) => (
            <div key={item.id} className="aspect-square cp relative group">
              {item.type === "video" ? (
                <video
                  controls
                  className="w-full h-full object-cover rounded-lg cursor-pointer bg-gray-100"
                  onClick={() => setCurrentIndex(index)}
                >
                  <source src={item.url} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              ) : (
                <img
                  src={item.url}
                  alt={`${productName} - ${index + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover rounded-lg cursor-pointer bg-gray-100"
                  onClick={() => setCurrentIndex(index)}
                />
              )}
              <div className="absolute top-2 right-2 hover:bg-black/30 bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded-lg flex items-end justify-end">
                <Button
                  variant="edit"
                  size="sm"
                  className="opacity-0 group-hover:opacity-100 rounded transition-opacity duration-200"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteMedia(item.id);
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

const ProductImageCell = ({ item, refreshData  }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const hasMedia = item?.productVariantImage?.length > 0;

  const firstMedia = hasMedia ? item.productVariantImage[0] : null;
  const isVideo = firstMedia?.imageUrl?.match(/\.(mp4|mov|avi|webm)$/i);

  return (
    <TableCell className="min-w-[80px]">
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        {hasMedia ? (
          <div className="relative aspect-square w-16">
            {isVideo ? (
              <video className="w-full h-full object-cover rounded bg-gray-100">
                <source src={firstMedia.imageUrl} type="video/mp4" />
              </video>
            ) : (
              <img
                src={firstMedia.imageUrl}
                alt={item.products?.name}
                loading="lazy"
                className="w-full h-full object-cover rounded bg-gray-100"
              />
            )}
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
              <div className="flex gap-1">
                <FiImage className="h-4 w-4 text-gray-400" />
              </div>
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
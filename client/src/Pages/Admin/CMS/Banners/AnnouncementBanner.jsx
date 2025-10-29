import { useEffect, useState, useRef } from "react";
import { Label } from "../../../../components/ui/label";
import DataLoading from "../../../../components/Loaders/DataLoading";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../../components/ui/dialog";
import { FiImage, FiEdit, FiX } from "react-icons/fi";
import { useForm } from "react-hook-form";
import { Switch } from "../../../../components/ui/switch";
import { Input } from "../../../../components/ui/input";
import { toast } from "sonner";
import {
  updateAnnouncementBanner,
  toggleAnnouncementBanner,
  getAnnouncementBanner,
} from "../../../../api/Admin/BannerApi";
import { Button } from "../../../../components/ui/button";
import { Textarea } from "../../../../components/ui/textarea";

const AnnouncementBanner = () => {
  const [announcementData, setAnnouncementData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedDesktopFile, setSelectedDesktopFile] = useState(null);
  const [selectedMobileFile, setSelectedMobileFile] = useState(null);
  const [desktopFilePreview, setDesktopFilePreview] = useState(null);
  const [mobileFilePreview, setMobileFilePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toggling, setToggling] = useState(false);
  const desktopFileInputRef = useRef(null);
  const mobileFileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm();

  const fetchAnnouncementData = async () => {
    setLoading(true);
    try {
      const response = await getAnnouncementBanner();
      setAnnouncementData(response.data.data);
      
      // Set form values if data exists
      if (response.data.data) {
        setValue("redirectUrl", response.data.data.redirectUrl || "");
        setValue("title", response.data.data.title || "");
        setValue("content", response.data.data.content || "");
        // Set previews for existing images
        if (response.data.data.imageDesktopUrl) {
          setDesktopFilePreview({
            url: response.data.data.imageDesktopUrl,
            type: "image/jpeg",
            isNew: false,
          });
        }
        if (response.data.data.imageMobileUrl) {
          setMobileFilePreview({
            url: response.data.data.imageMobileUrl,
            type: "image/jpeg",
            isNew: false,
          });
        }
      }
    } catch (err) {
      console.log(err.message);
      toast.error("Failed to fetch announcement banner");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncementData();
  }, []);

  const triggerDesktopFileInput = () => {
    desktopFileInputRef.current.click();
  };

  const triggerMobileFileInput = () => {
    mobileFileInputRef.current.click();
  };

  const handleDesktopFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validImageTypes.includes(file.type)) {
      toast.error("Please select a valid image file (JPEG, PNG, WebP)");
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedDesktopFile(file);
      setDesktopFilePreview({
        url: reader.result,
        type: file.type,
        isNew: true,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleMobileFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validImageTypes.includes(file.type)) {
      toast.error("Please select a valid image file (JPEG, PNG, WebP)");
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedMobileFile(file);
      setMobileFilePreview({
        url: reader.result,
        type: file.type,
        isNew: true,
      });
    };
    reader.readAsDataURL(file);
  };

  const removeDesktopFile = () => {
    setSelectedDesktopFile(null);
    setDesktopFilePreview(null);
    if (desktopFileInputRef.current) {
      desktopFileInputRef.current.value = "";
    }
  };

  const removeMobileFile = () => {
    setSelectedMobileFile(null);
    setMobileFilePreview(null);
    if (mobileFileInputRef.current) {
      mobileFileInputRef.current.value = "";
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("redirectUrl", data.redirectUrl || "");
      formData.append("title", data.title || "");
      formData.append("content", data.content || "");

      if (selectedDesktopFile) {
        formData.append("desktopImg", selectedDesktopFile);
      }
      if (selectedMobileFile) {
        formData.append("mobileImg", selectedMobileFile);
      }

      const response = await updateAnnouncementBanner(formData);
      
      if (response.data.success) {
        toast.success("Announcement banner updated successfully");
        resetForm();
        fetchAnnouncementData();
      } else {
        toast.error(response.data.message || "Failed to update announcement banner");
      }
    } catch (error) {
      console.log("Update error:", error);
      toast.error(
        error.response?.data?.message || "Failed to update announcement banner"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    reset();
    setSelectedDesktopFile(null);
    setSelectedMobileFile(null);
    setDesktopFilePreview(announcementData?.imageDesktopUrl ? {
      url: announcementData.imageDesktopUrl,
      type: "image/jpeg",
      isNew: false,
    } : null);
    setMobileFilePreview(announcementData?.imageMobileUrl ? {
      url: announcementData.imageMobileUrl,
      type: "image/jpeg",
      isNew: false,
    } : null);
    setIsDialogOpen(false);
  };

  const handleToggleStatus = async () => {
    setToggling(true);
    try {
      const response = await toggleAnnouncementBanner();
      if (response.data.success) {
        toast.success("Announcement banner status updated successfully");
        setAnnouncementData(prev => ({
          ...prev,
          isActive: !prev.isActive
        }));
      } else {
        toast.error(response.data.message || "Failed to update status");
      }
    } catch (error) {
      console.log("Toggle failed:", error);
      toast.error("Failed to update status");
    } finally {
      setToggling(false);
    }
  };

  const openEditDialog = () => {
    setIsDialogOpen(true);
  };

  if (loading && !announcementData) {
    return (
      <div className="flex justify-center items-center h-40">
        <DataLoading />
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-md font-semibold">Announcement Banner</p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label htmlFor="announcement-status" className="text-sm font-medium">
                Status: {announcementData?.isActive ? "Active" : "Inactive"}
              </Label>
              <Switch
                id="announcement-status"
                checked={announcementData?.isActive || false}
                onCheckedChange={handleToggleStatus}
                disabled={toggling}
              />
            </div>
            
            <Button
              className="bg-Lime flex items-center gap-2 text-black"
              onClick={openEditDialog}
            >
              <FiEdit /> Edit Banner
            </Button>
          </div>
        </div>
      </div>

      {/* Current Banner Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-3">Desktop Preview</h3>
          {announcementData?.imageDesktopUrl ? (
            <img
              src={announcementData.imageDesktopUrl}
              alt="Desktop announcement banner"
              className="w-full h-48 object-contain bg-gray-100 rounded"
            />
          ) : (
            <div className="w-full h-48 bg-gray-100 rounded flex items-center justify-center">
              <p className="text-gray-500">No desktop image set</p>
            </div>
          )}
        </div>

        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-3">Mobile Preview</h3>
          {announcementData?.imageMobileUrl ? (
            <img
              src={announcementData.imageMobileUrl}
              alt="Mobile announcement banner"
              className="w-full h-48 object-contain bg-gray-100 rounded"
            />
          ) : (
            <div className="w-full h-48 bg-gray-100 rounded flex items-center justify-center">
              <p className="text-gray-500">No mobile image set</p>
            </div>
          )}
        </div>
      </div>

       {announcementData?.title && (
      <div className="border rounded-lg p-4 mb-6">
        <h3 className="font-semibold mb-2">Title</h3>
        <p className="text-sm text-gray-600">{announcementData?.title || "No title set"}</p>
      </div>
      )}
      {announcementData?.content && (
      <div className="border rounded-lg p-4 mb-6">
        <h3 className="font-semibold mb-2">Content</h3>
        <p className="text-sm text-gray-600">{announcementData?.content || "No content set"}</p>
      </div>
      )}

      {/* Redirect URL Display */}
      {announcementData?.redirectUrl && (
        <div className="border rounded-lg p-4 mb-6">
          <h3 className="font-semibold mb-2">Redirect URL</h3>
          <p className="text-sm text-gray-600 break-all">{announcementData.redirectUrl}</p>
        </div>
      )}

     

      {/* Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[625px] h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Announcement Banner</DialogTitle>
            <DialogDescription>
              Update the announcement banner images ,title , content and redirect URL.

            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} autoComplete="off">
            <div className="grid gap-6 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  {...register("title")}
                  placeholder="Enter title (optional)"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  {...register("content")}
                  placeholder="Enter content (optional)"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="redirectUrl">Redirect URL</Label>
                <Input
                  id="redirectUrl"
                  {...register("redirectUrl")}
                  placeholder="Enter redirect URL (optional)"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Desktop Image Upload */}
                <div className="grid gap-2">
                  <Label className="block mb-2 font-medium">
                    Desktop Image
                  </Label>
                  <input
                    type="file"
                    ref={desktopFileInputRef}
                    onChange={handleDesktopFileChange}
                    accept="image/*"
                    className="hidden"
                  />

                  {!desktopFilePreview ? (
                    <div
                      onClick={triggerDesktopFileInput}
                      className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 cursor-pointer hover:border-primary transition-colors"
                    >
                      <FiImage className="h-10 w-10 text-gray-400 mb-3" />
                      <p className="text-xs text-gray-500 mb-1 text-center">
                        Click to upload desktop image
                      </p>
                      <p className="text-xs text-gray-400 text-center">
                        PNG, JPG, WebP (Max. 5MB)
                      </p>
                    </div>
                  ) : (
                    <div className="relative group">
                      <div className="border rounded-lg overflow-hidden">
                        <img
                          src={desktopFilePreview.url}
                          alt="Desktop preview"
                          className="w-full h-48 object-contain bg-gray-100"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={removeDesktopFile}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors"
                      >
                        <FiX className="h-4 w-4" />
                      </button>
                      <p className="text-xs text-gray-500 mt-1 truncate">
                        {selectedDesktopFile?.name || "Current image"}
                      </p>
                    </div>
                  )}
                </div>

                {/* Mobile Image Upload */}
                <div className="grid gap-2">
                  <Label className="block mb-2 font-medium">
                    Mobile Image
                  </Label>
                  <input
                    type="file"
                    ref={mobileFileInputRef}
                    onChange={handleMobileFileChange}
                    accept="image/*"
                    className="hidden"
                  />

                  {!mobileFilePreview ? (
                    <div
                      onClick={triggerMobileFileInput}
                      className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 cursor-pointer hover:border-primary transition-colors"
                    >
                      <FiImage className="h-10 w-10 text-gray-400 mb-3" />
                      <p className="text-xs text-gray-500 mb-1 text-center">
                        Click to upload mobile image
                      </p>
                      <p className="text-xs text-gray-400 text-center">
                        PNG, JPG, WebP (Max. 5MB)
                      </p>
                    </div>
                  ) : (
                    <div className="relative group">
                      <div className="border rounded-lg overflow-hidden">
                        <img
                          src={mobileFilePreview.url}
                          alt="Mobile preview"
                          className="w-full h-48 object-contain bg-gray-100"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={removeMobileFile}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 hover:bg-red-600 transition-colors"
                      >
                        <FiX className="h-4 w-4" />
                      </button>
                      <p className="text-xs text-gray-500 mt-1 truncate">
                        {selectedMobileFile?.name || "Current image"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Updating..." : "Update Banner"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AnnouncementBanner;
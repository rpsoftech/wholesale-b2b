import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import DataLoading from '../../../components/Loaders/DataLoading';
import { updateCaratWeightImage ,getCaratWeightImage } from '../../../api/Admin/HeaderImageApi';

const CaratWeightImage = () => {
  const [caratWeightData, setCaratWeightData] = useState(null);
  const [originalData, setOriginalData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [files, setFiles] = useState({});

  const categories = [
    { key: '1', defaultName: '1 Carat Diamond Rings' },
    { key: '2', defaultName: '2 Carat Diamond Rings' },
    { key: '3', defaultName: '3 Carat Diamond Rings' },
    { key: '4', defaultName: '4 Carat Diamond Rings' },
    { key: '5', defaultName: '5 Carat Diamond Rings' }
  ];

  useEffect(() => {
    fetchCaratWeightImage();
  }, []);

  const fetchCaratWeightImage = async () => {
    try {
      setLoading(true);
      const response = await getCaratWeightImage();
      setCaratWeightData(response.data.data);
      setOriginalData(response.data.data);
    } catch (error) {
      console.error('Error fetching carat weight image:', error);
      toast.error('Failed to fetch carat weight data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (categoryKey, field, value) => {
    setCaratWeightData(prev => ({
      ...prev,
      [`name${categoryKey}`]: field === 'name' ? value : prev[`name${categoryKey}`],
      [`imageUrl${categoryKey}`]: field === 'image' ? value : prev[`imageUrl${categoryKey}`]
    }));
  };

  const handleFileChange = (categoryKey, event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Store the file object for later upload
    const fieldName = `imageUrl${categoryKey}`;
    setFiles(prev => ({
      ...prev,
      [fieldName]: file
    }));

    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setCaratWeightData(prev => ({
      ...prev,
      [fieldName]: previewUrl
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      
      const formData = new FormData();
      
      // Add text fields
      categories.forEach(category => {
        const nameValue = caratWeightData[`name${category.key}`] || category.defaultName;
        formData.append(`name${category.key}`, nameValue);
      });

      // Add files to FormData
      Object.keys(files).forEach(fieldName => {
        formData.append(fieldName, files[fieldName]);
      });

      await updateCaratWeightImage(formData);
      toast.success('Carat weight images updated successfully!');
      
      // Clear files state after successful upload
      setFiles({});
      
      // Update original data with new data
      setOriginalData({...caratWeightData});
      
      // Refresh data
      setTimeout(() => fetchCaratWeightImage(), 1000);
    } catch (error) {
      console.error('Error updating carat weight image:', error);
      toast.error('Failed to update carat weight images');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset to original data
    setCaratWeightData({...originalData});
    // Clear any selected files
    setFiles({});
    // Revoke object URLs for file previews to avoid memory leaks
    Object.keys(files).forEach(fieldName => {
      if (files[fieldName] instanceof File) {
        const currentUrl = caratWeightData[fieldName];
        if (currentUrl && currentUrl.startsWith('blob:')) {
          URL.revokeObjectURL(currentUrl);
        }
      }
    });
    toast.info('Changes cancelled');
  };

  // Check if there are any changes to enable/disable cancel button
  const hasChanges = () => {
    if (!originalData || !caratWeightData) return false;
    
    // Check if any files have been selected
    if (Object.keys(files).length > 0) return true;
    
    // Check if any text fields have changed
    for (let category of categories) {
      const nameField = `name${category.key}`;
      if (caratWeightData[nameField] !== originalData[nameField]) {
        return true;
      }
    }
    
    return false;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <DataLoading />
      </div>
    );
  }

  if (!caratWeightData) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-gray-500">No carat weight data found</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-xl font-semibold text-gray-900">Carat Weight Images </h1>
        <p className="mt-2 text-sm text-gray-600">
          Manage the carat weight images for different diamond ring categories
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map(category => (
            <div key={category.key} className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
              
              {/* Category Name */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                   Name
                </label>
                <input
                  type="text"
                  value={caratWeightData[`name${category.key}`] || category.defaultName}
                  onChange={(e) => handleInputChange(category.key, 'name', e.target.value)}
                  className="w-full px-3 py-2 border text-sm border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                  placeholder={category.defaultName}
                  readOnly
                />
              </div>

              {/* Image Upload */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                   Image
                </label>
                <div className="space-y-2 aspect-square">
                  {caratWeightData[`imageUrl${category.key}`] && (
                    <div className="w-full h-auto bg-gray-100 rounded-md overflow-hidden">
                      <img
                        src={caratWeightData[`imageUrl${category.key}`]}
                        alt={`${caratWeightData[`name${category.key}`]} - Image`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(category.key, e)}
                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-lime-50 file:text-lime-700 hover:file:bg-lime-100"
                  />
                </div>
              </div>

            
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end pt-6 border-t border-gray-200 gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={!hasChanges() || saving}
            className={`px-6 py-2 text-sm bg-gray-500 text-white font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors ${
              !hasChanges() || saving ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-600'
            }`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !hasChanges()}
            className={`px-6 py-2 text-sm bg-black text-white font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 transition-colors ${
              saving || !hasChanges() ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-800'
            }`}
          >
            {saving ? (
              <div className="flex items-center">
                Saving...
              </div>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CaratWeightImage;
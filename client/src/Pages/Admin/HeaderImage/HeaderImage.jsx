import React, { useState, useEffect } from 'react';
import { updateHeaderImage, getHeaderImage } from '../../../api/Admin/HeaderImageApi';
import { toast } from 'sonner';
import DataLoading from '../../../components/Loaders/DataLoading';

const HeaderImage = () => {
  const [headerData, setHeaderData] = useState(null);
  const [originalData, setOriginalData] = useState(null); // Store original data for cancel
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [files, setFiles] = useState({}); // Store file objects separately

  const categories = [
    { key: '1', defaultName: 'Rings' },
    { key: '2', defaultName: 'Earrings' },
    { key: '3', defaultName: 'Necklaces' },
    { key: '4', defaultName: 'Bracelets' },
    { key: '5', defaultName: "Men's Collection" },
    { key: '6', defaultName: 'Gifts' }
  ];

  useEffect(() => {
    fetchHeaderImage();
  }, []);

  const fetchHeaderImage = async () => {
    try {
      setLoading(true);
      const response = await getHeaderImage();
      setHeaderData(response.data.data);
      setOriginalData(response.data.data); // Store original data
    } catch (error) {
      console.error('Error fetching header image:', error);
      setMessage({ type: 'error', text: 'Failed to fetch header data' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (categoryKey, field, value) => {
    setHeaderData(prev => ({
      ...prev,
      [`name${categoryKey}`]: field === 'name' ? value : prev[`name${categoryKey}`],
      [`image${categoryKey}Url1`]: field === 'image1' ? value : prev[`image${categoryKey}Url1`],
      [`image${categoryKey}Url2`]: field === 'image2' ? value : prev[`image${categoryKey}Url2`]
    }));
  };

  const handleFileChange = (categoryKey, imageField, event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Store the file object for later upload
    const fieldName = `image${categoryKey}Url${imageField}`;
    setFiles(prev => ({
      ...prev,
      [fieldName]: file
    }));

    // Create preview URL
    const previewUrl = URL.createObjectURL(file);
    setHeaderData(prev => ({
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
        const nameValue = headerData[`name${category.key}`] || category.defaultName;
        formData.append(`name${category.key}`, nameValue);
      });

      // Add files to FormData
      Object.keys(files).forEach(fieldName => {
        formData.append(fieldName, files[fieldName]);
      });

      // Set proper content type for multipart/form-data
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };

      await updateHeaderImage(formData, config);
      toast.success('Header images updated successfully!');
      
      // Clear files state after successful upload
      setFiles({});
      
      // Update original data with new data
      setOriginalData({...headerData});
      
      // Refresh data
      setTimeout(() => fetchHeaderImage(), 1000);
    } catch (error) {
      console.error('Error updating header image:', error);
      toast.error('Failed to update header images');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset to original data
    setHeaderData({...originalData});
    // Clear any selected files
    setFiles({});
    // Revoke object URLs for file previews to avoid memory leaks
    Object.keys(files).forEach(fieldName => {
      if (files[fieldName] instanceof File) {
        const currentUrl = headerData[fieldName];
        if (currentUrl && currentUrl.startsWith('blob:')) {
          URL.revokeObjectURL(currentUrl);
        }
      }
    });
    toast.info('Changes cancelled');
  };

  // Check if there are any changes to enable/disable cancel button
  const hasChanges = () => {
    if (!originalData || !headerData) return false;
    
    // Check if any files have been selected
    if (Object.keys(files).length > 0) return true;
    
    // Check if any text fields have changed
    for (let category of categories) {
      const nameField = `name${category.key}`;
      if (headerData[nameField] !== originalData[nameField]) {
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

  if (!headerData) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="text-gray-500">No header data found</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto ">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Navbar Images Management</h1>
        <p className="mt-2 text-sm text-gray-600">
          Manage the navbar images for different jewelry type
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
                  value={headerData[`name${category.key}`] || category.defaultName}
                  onChange={(e) => handleInputChange(category.key, 'name', e.target.value)}
                  className="w-full px-3 py-2 border text-sm border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-lime-500 focus:border-transparent"
                  placeholder={category.defaultName}
                  readOnly
                />
              </div>

           <div className='flex gap-2'>
               {/* Image 1 */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image 1
                </label>
                <div className="space-y-2">
                  {headerData[`image${category.key}Url1`] && (
                    <div className="w-full h-32 bg-gray-100 rounded-md overflow-hidden">
                      <img
                        src={headerData[`image${category.key}Url1`]}
                        alt={`${headerData[`name${category.key}`]} - Image 1`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(category.key, 1, e)}
                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-lime-50 file:text-lime-700 hover:file:bg-lime-100"
                  />
                </div>
              </div>

              {/* Image 2 */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image 2
                </label>
                <div className="space-y-2">
                  {headerData[`image${category.key}Url2`] && (
                    <div className="w-full h-32 bg-gray-100 rounded-md overflow-hidden">
                      <img
                        src={headerData[`image${category.key}Url2`]}
                        alt={`${headerData[`name${category.key}`]} - Image 2`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileChange(category.key, 2, e)}
                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-lime-50 file:text-lime-700 hover:file:bg-lime-100"
                  />
                </div>
              </div>
           </div>

          
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end pt-2 border-t border-gray-200 gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={!hasChanges() || saving}
            className={`px-6 py-3 text-sm bg-gray-500 text-white font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors ${
              !hasChanges() || saving ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-600 cp'
            }`}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !hasChanges()}
            className={`px-6 py-3 text-sm  bg-black text-white font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 transition-colors ${
              saving || !hasChanges() ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-800 cp'
            }`}
          >
            {saving ? (
              <div className="flex items-center">
                Saving...
              </div>
            ) : (
              'Save All Changes'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default HeaderImage;
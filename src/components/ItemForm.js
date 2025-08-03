import React, { useState } from 'react';
import { Plus, Package } from 'lucide-react';

const ItemForm = ({ onAddItem }) => {
  const [formData, setFormData] = useState({
    name: '',
    length: '',
    width: '',
    height: '',
    weight: '',
    quantity: 1,
    stackable: true,
    group: 'Default',
    description: '',
    maxStackWeight: ''
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Item name is required';
    }
    
    if (!formData.length || formData.length <= 0) {
      newErrors.length = 'Length must be greater than 0';
    }
    
    if (!formData.width || formData.width <= 0) {
      newErrors.width = 'Width must be greater than 0';
    }
    
    if (!formData.height || formData.height <= 0) {
      newErrors.height = 'Height must be greater than 0';
    }
    
    if (!formData.weight || formData.weight <= 0) {
      newErrors.weight = 'Weight must be greater than 0';
    }
    
    if (!formData.quantity || formData.quantity <= 0 || !Number.isInteger(Number(formData.quantity))) {
      newErrors.quantity = 'Quantity must be a positive integer';
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const item = {
      name: formData.name.trim(),
      length: parseFloat(formData.length),
      width: parseFloat(formData.width),
      height: parseFloat(formData.height),
      weight: parseFloat(formData.weight),
      quantity: parseInt(formData.quantity),
      stackable: formData.stackable,
      group: formData.group.trim() || 'Default',
      description: formData.description.trim(),
      maxStackWeight: formData.maxStackWeight ? parseFloat(formData.maxStackWeight) : null
    };

    onAddItem(item);
    
    // Reset form
    setFormData({
      name: '',
      length: '',
      width: '',
      height: '',
      weight: '',
      quantity: 1,
      stackable: true,
      group: 'Default',
      description: '',
      maxStackWeight: ''
    });
    setErrors({});
  };

  const presetItems = [
    { name: 'Standard Pallet', length: 120, width: 100, height: 15, weight: 25 },
    { name: 'Euro Pallet', length: 120, width: 80, height: 15, weight: 25 },
    { name: 'Small Box', length: 40, width: 30, height: 30, weight: 10 },
    { name: 'Medium Box', length: 60, width: 40, height: 40, weight: 20 },
    { name: 'Large Box', length: 80, width: 60, height: 60, weight: 35 }
  ];

  const loadPreset = (preset) => {
    setFormData(prev => ({
      ...prev,
      name: preset.name,
      length: preset.length.toString(),
      width: preset.width.toString(),
      height: preset.height.toString(),
      weight: preset.weight.toString()
    }));
  };

  return (
    <div className="space-y-4">
      {/* Quick Presets */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Quick Presets
        </label>
        <div className="flex flex-wrap gap-2">
          {presetItems.map((preset, index) => (
            <button
              key={index}
              type="button"
              onClick={() => loadPreset(preset)}
              className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Item Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Item Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter item name"
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
              errors.name ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        {/* Dimensions */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Length (cm) *
            </label>
            <input
              type="number"
              name="length"
              value={formData.length}
              onChange={handleChange}
              placeholder="0"
              step="0.1"
              min="0.1"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                errors.length ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.length && <p className="text-red-500 text-xs mt-1">{errors.length}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Width (cm) *
            </label>
            <input
              type="number"
              name="width"
              value={formData.width}
              onChange={handleChange}
              placeholder="0"
              step="0.1"
              min="0.1"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                errors.width ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.width && <p className="text-red-500 text-xs mt-1">{errors.width}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Height (cm) *
            </label>
            <input
              type="number"
              name="height"
              value={formData.height}
              onChange={handleChange}
              placeholder="0"
              step="0.1"
              min="0.1"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                errors.height ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.height && <p className="text-red-500 text-xs mt-1">{errors.height}</p>}
          </div>
        </div>

        {/* Weight and Quantity */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Weight (kg) *
            </label>
            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              placeholder="0"
              step="0.1"
              min="0.1"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                errors.weight ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.weight && <p className="text-red-500 text-xs mt-1">{errors.weight}</p>}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity *
            </label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              placeholder="1"
              min="1"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                errors.quantity ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
          </div>
        </div>

        {/* Additional Properties */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Group/Category
            </label>
            <input
              type="text"
              name="group"
              value={formData.group}
              onChange={handleChange}
              placeholder="Default"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Stack Weight (kg)
            </label>
            <input
              type="number"
              name="maxStackWeight"
              value={formData.maxStackWeight}
              onChange={handleChange}
              placeholder="Optional"
              step="0.1"
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            />
          </div>
        </div>

        {/* Stackable Checkbox */}
        <div className="flex items-center">
          <input
            type="checkbox"
            name="stackable"
            id="stackable"
            checked={formData.stackable}
            onChange={handleChange}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="stackable" className="ml-2 block text-sm text-gray-700">
            Item is stackable
          </label>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Optional description"
            rows="2"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full btn-primary flex items-center justify-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Item
        </button>
      </form>
      
      {/* Volume Calculator Helper */}
      {formData.length && formData.width && formData.height && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Package className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">Item Calculations</span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-blue-700">Volume per item:</span>
              <span className="font-medium text-blue-900 ml-2">
                {((formData.length * formData.width * formData.height) / 1000000).toFixed(3)} m³
              </span>
            </div>
            <div>
              <span className="text-blue-700">Total volume:</span>
              <span className="font-medium text-blue-900 ml-2">
                {((formData.length * formData.width * formData.height * formData.quantity) / 1000000).toFixed(3)} m³
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ItemForm;
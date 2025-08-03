import React, { useState } from 'react';
import { Edit2, Trash2, Copy, Package, Eye, EyeOff } from 'lucide-react';

const ItemsList = ({ items, onUpdateItem, onRemoveItem, onDuplicateItem }) => {
  const [editingItem, setEditingItem] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [expandedItems, setExpandedItems] = useState(new Set());

  const handleEditStart = (item) => {
    setEditingItem(item.id);
    setEditFormData({
      name: item.name,
      length: item.length.toString(),
      width: item.width.toString(),
      height: item.height.toString(),
      weight: item.weight.toString(),
      quantity: item.quantity.toString(),
      stackable: item.stackable,
      group: item.group || 'Default',
      description: item.description || '',
      maxStackWeight: item.maxStackWeight?.toString() || ''
    });
  };

  const handleEditCancel = () => {
    setEditingItem(null);
    setEditFormData({});
  };

  const handleEditSave = () => {
    const updates = {
      name: editFormData.name.trim(),
      length: parseFloat(editFormData.length),
      width: parseFloat(editFormData.width),
      height: parseFloat(editFormData.height),
      weight: parseFloat(editFormData.weight),
      quantity: parseInt(editFormData.quantity),
      stackable: editFormData.stackable,
      group: editFormData.group.trim() || 'Default',
      description: editFormData.description.trim(),
      maxStackWeight: editFormData.maxStackWeight ? parseFloat(editFormData.maxStackWeight) : null
    };

    onUpdateItem(editingItem, updates);
    setEditingItem(null);
    setEditFormData({});
  };

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const toggleItemExpansion = (itemId) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const getItemColor = (index) => {
    const colors = [
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-purple-100 text-purple-800',
      'bg-yellow-100 text-yellow-800',
      'bg-pink-100 text-pink-800',
      'bg-indigo-100 text-indigo-800'
    ];
    return colors[index % colors.length];
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">No items added yet</p>
        <p className="text-sm text-gray-400 mt-1">Add your first item using the form above</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto">
      {items.map((item, index) => (
        <div key={item.id} className="border border-gray-200 rounded-lg overflow-hidden">
          {editingItem === item.id ? (
            // Edit Mode
            <div className="p-4 bg-gray-50">
              <div className="grid grid-cols-2 gap-3 mb-3">
                <input
                  type="text"
                  name="name"
                  value={editFormData.name}
                  onChange={handleEditChange}
                  placeholder="Item name"
                  className="px-2 py-1 text-sm border border-gray-300 rounded"
                />
                <input
                  type="text"
                  name="group"
                  value={editFormData.group}
                  onChange={handleEditChange}
                  placeholder="Group"
                  className="px-2 py-1 text-sm border border-gray-300 rounded"
                />
              </div>
              
              <div className="grid grid-cols-3 gap-2 mb-3">
                <input
                  type="number"
                  name="length"
                  value={editFormData.length}
                  onChange={handleEditChange}
                  placeholder="Length"
                  className="px-2 py-1 text-sm border border-gray-300 rounded"
                  step="0.1"
                />
                <input
                  type="number"
                  name="width"
                  value={editFormData.width}
                  onChange={handleEditChange}
                  placeholder="Width"
                  className="px-2 py-1 text-sm border border-gray-300 rounded"
                  step="0.1"
                />
                <input
                  type="number"
                  name="height"
                  value={editFormData.height}
                  onChange={handleEditChange}
                  placeholder="Height"
                  className="px-2 py-1 text-sm border border-gray-300 rounded"
                  step="0.1"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-2 mb-3">
                <input
                  type="number"
                  name="weight"
                  value={editFormData.weight}
                  onChange={handleEditChange}
                  placeholder="Weight"
                  className="px-2 py-1 text-sm border border-gray-300 rounded"
                  step="0.1"
                />
                <input
                  type="number"
                  name="quantity"
                  value={editFormData.quantity}
                  onChange={handleEditChange}
                  placeholder="Quantity"
                  className="px-2 py-1 text-sm border border-gray-300 rounded"
                  min="1"
                />
              </div>
              
              <div className="flex items-center mb-3">
                <input
                  type="checkbox"
                  name="stackable"
                  id={`stackable-${item.id}`}
                  checked={editFormData.stackable}
                  onChange={handleEditChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor={`stackable-${item.id}`} className="ml-2 text-sm text-gray-700">
                  Stackable
                </label>
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={handleEditSave}
                  className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                >
                  Save
                </button>
                <button
                  onClick={handleEditCancel}
                  className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            // View Mode
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${getItemColor(index)}`}>
                    #{index + 1}
                  </span>
                  <h3 className="font-medium text-gray-900">{item.name}</h3>
                  {item.group && item.group !== 'Default' && (
                    <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                      {item.group}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => toggleItemExpansion(item.id)}
                    className="p-1 text-gray-400 hover:text-gray-600 rounded"
                    title={expandedItems.has(item.id) ? 'Collapse' : 'Expand'}
                  >
                    {expandedItems.has(item.id) ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    onClick={() => handleEditStart(item)}
                    className="p-1 text-gray-400 hover:text-blue-600 rounded"
                    title="Edit"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDuplicateItem(item.id)}
                    className="p-1 text-gray-400 hover:text-green-600 rounded"
                    title="Duplicate"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="p-1 text-gray-400 hover:text-red-600 rounded"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                <div>
                  <span className="font-medium">Dimensions:</span>
                  <div>{item.length} × {item.width} × {item.height} cm</div>
                </div>
                <div>
                  <span className="font-medium">Weight:</span>
                  <div>{item.weight} kg × {item.quantity} = {(item.weight * item.quantity).toFixed(1)} kg</div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedItems.has(item.id) && (
                <div className="mt-3 pt-3 border-t border-gray-200 space-y-2">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Volume per item:</span>
                      <div className="text-gray-600">
                        {((item.length * item.width * item.height) / 1000000).toFixed(3)} m³
                      </div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Total volume:</span>
                      <div className="text-gray-600">
                        {((item.length * item.width * item.height * item.quantity) / 1000000).toFixed(3)} m³
                      </div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Stackable:</span>
                      <div className={`font-medium ${item.stackable ? 'text-green-600' : 'text-red-600'}`}>
                        {item.stackable ? 'Yes' : 'No'}
                      </div>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Quantity:</span>
                      <div className="text-gray-600">{item.quantity} items</div>
                    </div>
                  </div>
                  
                  {item.maxStackWeight && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Max stack weight:</span>
                      <span className="text-gray-600 ml-2">{item.maxStackWeight} kg</span>
                    </div>
                  )}
                  
                  {item.description && (
                    <div className="text-sm">
                      <span className="font-medium text-gray-700">Description:</span>
                      <div className="text-gray-600 mt-1">{item.description}</div>
                    </div>
                  )}
                  
                  <div className="text-xs text-gray-500">
                    Added: {new Date(item.createdAt).toLocaleString()}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ItemsList;
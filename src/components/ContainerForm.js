import React from 'react';
import { CONTAINER_TYPES } from '../utils/containerTypes';

const ContainerForm = ({ containerType, setContainerType, containerSpecs }) => {
  return (
    <div className="space-y-4">
      {/* Container Type Selection */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Container Type
        </label>
        <select
          value={containerType}
          onChange={(e) => setContainerType(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
        >
          {Object.entries(CONTAINER_TYPES).map(([key, container]) => (
            <option key={key} value={key}>
              {container.name}
            </option>
          ))}
        </select>
      </div>

      {/* Container Specifications Display */}
      {containerSpecs && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Container Specifications</h3>
          
          <div className="grid grid-cols-1 gap-3">
            {/* Internal Dimensions */}
            <div>
              <div className="text-xs text-gray-600 mb-1">Internal Dimensions (L × W × H)</div>
              <div className="text-sm font-medium text-gray-800">
                {containerSpecs.internal.length.toFixed(0)} × {containerSpecs.internal.width.toFixed(0)} × {containerSpecs.internal.height.toFixed(0)} cm
              </div>
            </div>

            {/* Volume */}
            <div>
              <div className="text-xs text-gray-600 mb-1">Internal Volume</div>
              <div className="text-sm font-medium text-gray-800">
                {((containerSpecs.internal.length * containerSpecs.internal.width * containerSpecs.internal.height) / 1000000).toFixed(1)} m³
              </div>
            </div>

            {/* Weight Specifications */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-gray-600 mb-1">Max Weight</div>
                <div className="text-sm font-medium text-gray-800">
                  {containerSpecs.maxWeight.toLocaleString()} kg
                </div>
              </div>
              <div>
                <div className="text-xs text-gray-600 mb-1">Max Payload</div>
                <div className="text-sm font-medium text-green-600">
                  {containerSpecs.maxPayload.toLocaleString()} kg
                </div>
              </div>
            </div>

            {/* Tare Weight */}
            <div>
              <div className="text-xs text-gray-600 mb-1">Tare Weight</div>
              <div className="text-sm font-medium text-gray-800">
                {containerSpecs.tareWeight.toLocaleString()} kg
              </div>
            </div>
          </div>

          {/* Visual Representation */}
          <div className="mt-4 p-3 bg-white rounded border-2 border-dashed border-gray-300">
            <div className="text-center text-xs text-gray-500 mb-2">Container Dimensions</div>
            <div className="relative bg-blue-50 rounded" style={{ paddingBottom: '30%' }}>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-xs font-medium text-blue-800">
                    {(containerSpecs.internal.length / 100).toFixed(1)}m
                  </div>
                  <div className="text-xs text-blue-600">Length</div>
                </div>
              </div>
              <div className="absolute left-2 top-1/2 transform -translate-y-1/2 -rotate-90">
                <div className="text-center">
                  <div className="text-xs font-medium text-blue-800">
                    {(containerSpecs.internal.width / 100).toFixed(1)}m
                  </div>
                  <div className="text-xs text-blue-600">Width</div>
                </div>
              </div>
              <div className="absolute right-2 top-2">
                <div className="text-center">
                  <div className="text-xs font-medium text-blue-800">
                    {(containerSpecs.internal.height / 100).toFixed(1)}m
                  </div>
                  <div className="text-xs text-blue-600">Height</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContainerForm;
import React from 'react';
import { Calculator, Truck, Package } from 'lucide-react';
import logoThai from '../images/Logo/logo-thai.jpg';

const Header = () => {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center">
                <img 
                  src={logoThai} 
                  alt="Company Logo" 
                  className="h-16 w-auto object-contain rounded-lg shadow-sm"
                />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Loading Calculator Pro</h1>
                <p className="text-gray-600">Advanced Container Loading Optimization</p>
              </div>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2 text-gray-600">
              <Package className="h-5 w-5" />
              <span className="text-sm font-medium">3D Bin Packing</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Truck className="h-5 w-5" />
              <span className="text-sm font-medium">Weight Distribution</span>
            </div>
          </div>
        </div>
        
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="text-sm font-medium text-blue-900">Supported Containers</div>
            <div className="text-xs text-blue-700 mt-1">20ft, 40ft, 40HC, 40RF</div>
          </div>
          <div className="p-3 bg-green-50 rounded-lg">
            <div className="text-sm font-medium text-green-900">Advanced Algorithm</div>
            <div className="text-xs text-green-700 mt-1">First-Fit Decreasing with Constraints</div>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg">
            <div className="text-sm font-medium text-purple-900">3D Visualization</div>
            <div className="text-xs text-purple-700 mt-1">Interactive Three.js Rendering</div>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg">
            <div className="text-sm font-medium text-orange-900">Export Options</div>
            <div className="text-xs text-orange-700 mt-1">PDF Reports & Excel Files</div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
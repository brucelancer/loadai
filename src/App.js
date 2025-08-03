import React from 'react';
import { useLoadingCalculator } from './hooks/useLoadingCalculator';
import ContainerForm from './components/ContainerForm';
import ItemForm from './components/ItemForm';
import ItemsList from './components/ItemsList';
import ResultsDisplay from './components/ResultsDisplay';
import CanvasContainer from './components/CanvasContainer';
import Header from './components/Header';
import ImportExportPanel from './components/ImportExportPanel';
import { Container, Calculator, Package, BarChart3 } from 'lucide-react';

function App() {
  const calculator = useLoadingCalculator();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* Left Panel - Input Forms */}
          <div className="xl:col-span-4 space-y-6">
            
            {/* Container Selection */}
            <div className="bg-white rounded-xl shadow-lg p-6 fade-in">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Container className="h-5 w-5 text-blue-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-800">Container Setup</h2>
              </div>
              <ContainerForm 
                containerType={calculator.containerType}
                setContainerType={calculator.setContainerType}
                containerSpecs={calculator.containerSpecs}
              />
            </div>

            {/* Item Form */}
            <div className="bg-white rounded-xl shadow-lg p-6 fade-in">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Package className="h-5 w-5 text-green-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-800">Add Items</h2>
              </div>
              <ItemForm onAddItem={calculator.addItem} />
            </div>

            {/* Import/Export Panel */}
            <div className="bg-white rounded-xl shadow-lg p-6 fade-in">
              <ImportExportPanel 
                onImport={calculator.importItems}
                onExport={calculator.exportItems}
                packingResult={calculator.packingResult}
                containerSpecs={calculator.containerSpecs}
                items={calculator.items}
              />
            </div>

          </div>

          {/* Center Panel - Items List and Controls */}
          <div className="xl:col-span-4 space-y-6">
            
            {/* Summary Stats */}
            <div className="bg-white rounded-xl shadow-lg p-6 fade-in">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <BarChart3 className="h-5 w-5 text-purple-600" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-800">Summary</h2>
                </div>
                
                {calculator.canCalculate && (
                  <button
                    onClick={calculator.calculatePacking}
                    disabled={calculator.isCalculating}
                    className="btn-primary flex items-center gap-2"
                  >
                    <Calculator className="h-4 w-4" />
                    {calculator.isCalculating ? 'Calculating...' : 'Calculate'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-800">
                    {calculator.summary.totalItems}
                  </div>
                  <div className="text-sm text-gray-600">Total Items</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-800">
                    {calculator.summary.totalWeight.toFixed(0)}
                  </div>
                  <div className="text-sm text-gray-600">Total Weight (kg)</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-800">
                    {calculator.summary.totalVolume.toFixed(1)}
                  </div>
                  <div className="text-sm text-gray-600">Volume (m³)</div>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <div className={`text-2xl font-bold ${
                    calculator.summary.canFitWeight ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {(calculator.summary.weightUtilization * 100).toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-600">Weight Usage</div>
                </div>
              </div>

              {calculator.error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-700 text-sm">{calculator.error}</p>
                </div>
              )}
            </div>

            {/* Items List */}
            <div className="bg-white rounded-xl shadow-lg p-6 fade-in">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Items List</h2>
                {calculator.hasItems && (
                  <button
                    onClick={calculator.clearItems}
                    className="text-red-600 hover:text-red-700 text-sm font-medium"
                  >
                    Clear All
                  </button>
                )}
              </div>
              
              <ItemsList
                items={calculator.items}
                onUpdateItem={calculator.updateItem}
                onRemoveItem={calculator.removeItem}
                onDuplicateItem={calculator.duplicateItem}
              />
            </div>

          </div>

          {/* Right Panel - 3D Visualization and Results */}
          <div className="xl:col-span-4 space-y-6">
            
            {/* 3D Visualization */}
            <div className="bg-white rounded-xl shadow-lg p-6 fade-in">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">3D Visualization</h2>
              <CanvasContainer 
                packingResult={calculator.packingResult}
                containerSpecs={calculator.containerSpecs}
                isCalculating={calculator.isCalculating}
              />
            </div>

            {/* Results Display */}
            {(calculator.hasResults || calculator.isCalculating) && (
              <div className="bg-white rounded-xl shadow-lg p-6 fade-in">
                <ResultsDisplay 
                  packingResult={calculator.packingResult}
                  isCalculating={calculator.isCalculating}
                  containerSpecs={calculator.containerSpecs}
                />
              </div>
            )}

          </div>
          
        </div>
      </div>
    </div>
  );
}

export default App;
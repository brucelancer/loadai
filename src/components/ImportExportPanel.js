import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Download, 
  FileText, 
  Table, 
  AlertCircle, 
  CheckCircle, 
  X,
  FileSpreadsheet,
  FileDown
} from 'lucide-react';
import { exportToPDF, exportToExcel, importFromExcel } from '../utils/exportUtils';

const ImportExportPanel = ({ 
  onImport, 
  onExport, 
  packingResult, 
  containerSpecs, 
  items 
}) => {
  const [importStatus, setImportStatus] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const fileInputRef = useRef(null);

  const handleExcelImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setImportStatus({ type: 'loading', message: 'Importing Excel file...' });

    try {
      const importedItems = await importFromExcel(file);
      const result = onImport(importedItems);
      
      if (result.success) {
        setImportStatus({
          type: 'success',
          message: `Successfully imported ${result.imported} items from Excel file.`
        });
      } else {
        setImportStatus({
          type: 'error',
          message: result.error || 'Failed to import Excel file.'
        });
      }
    } catch (error) {
      setImportStatus({
        type: 'error',
        message: error.message || 'Failed to import Excel file.'
      });
    }

    // Clear file input
    event.target.value = '';
    
    // Clear status after 5 seconds
    setTimeout(() => setImportStatus(null), 5000);
  };

  const handlePDFExport = async () => {
    if (!packingResult) {
      setImportStatus({
        type: 'error',
        message: 'Please calculate packing results before exporting to PDF.'
      });
      setTimeout(() => setImportStatus(null), 3000);
      return;
    }

    setIsExporting(true);
    try {
      exportToPDF(packingResult, containerSpecs, items);
      setImportStatus({
        type: 'success',
        message: 'PDF report exported successfully!'
      });
    } catch (error) {
      setImportStatus({
        type: 'error',
        message: 'Failed to export PDF report.'
      });
    }
    setIsExporting(false);
    setTimeout(() => setImportStatus(null), 3000);
  };

  const handleExcelExport = async () => {
    if (!packingResult) {
      setImportStatus({
        type: 'error',
        message: 'Please calculate packing results before exporting to Excel.'
      });
      setTimeout(() => setImportStatus(null), 3000);
      return;
    }

    setIsExporting(true);
    try {
      exportToExcel(packingResult, containerSpecs, items);
      setImportStatus({
        type: 'success',
        message: 'Excel file exported successfully!'
      });
    } catch (error) {
      setImportStatus({
        type: 'error',
        message: 'Failed to export Excel file.'
      });
    }
    setIsExporting(false);
    setTimeout(() => setImportStatus(null), 3000);
  };

  const handleItemsOnlyExport = () => {
    if (items.length === 0) {
      setImportStatus({
        type: 'error',
        message: 'No items to export.'
      });
      setTimeout(() => setImportStatus(null), 3000);
      return;
    }

    setIsExporting(true);
    try {
      const exportedItems = onExport();
      
      // Create CSV content
      const headers = ['Name', 'Length (cm)', 'Width (cm)', 'Height (cm)', 'Weight (kg)', 'Quantity', 'Stackable', 'Group', 'Description'];
      const csvContent = [
        headers.join(','),
        ...exportedItems.map(item => [
          `"${item.name}"`,
          item.length,
          item.width,
          item.height,
          item.weight,
          item.quantity,
          item.stackable ? 'Yes' : 'No',
          `"${item.group || ''}"`,
          `"${item.description || ''}"`
        ].join(','))
      ].join('\n');

      // Download CSV
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `items-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setImportStatus({
        type: 'success',
        message: 'Items exported to CSV successfully!'
      });
    } catch (error) {
      setImportStatus({
        type: 'error',
        message: 'Failed to export items.'
      });
    }
    setIsExporting(false);
    setTimeout(() => setImportStatus(null), 3000);
  };

  const clearStatus = () => {
    setImportStatus(null);
  };

  return (
    <div className="space-y-6">
      {/* Status Messages */}
      {importStatus && (
        <div className={`p-4 rounded-lg border ${
          importStatus.type === 'success' ? 'bg-green-50 border-green-200' :
          importStatus.type === 'error' ? 'bg-red-50 border-red-200' :
          'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              {importStatus.type === 'success' && <CheckCircle className="h-5 w-5 text-green-600" />}
              {importStatus.type === 'error' && <AlertCircle className="h-5 w-5 text-red-600" />}
              {importStatus.type === 'loading' && (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              )}
              <p className={`text-sm ${
                importStatus.type === 'success' ? 'text-green-700' :
                importStatus.type === 'error' ? 'text-red-700' :
                'text-blue-700'
              }`}>
                {importStatus.message}
              </p>
            </div>
            <button
              onClick={clearStatus}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Import Section */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Upload className="h-5 w-5 text-blue-600" />
          Import Data
        </h3>
        
        <div className="space-y-3">
          {/* Excel Import */}
          <div className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="h-5 w-5 text-green-600" />
                <div>
                  <h4 className="font-medium text-gray-900">Import from Excel</h4>
                  <p className="text-sm text-gray-600">Load items from an Excel (.xlsx) file</p>
                </div>
              </div>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn-primary text-sm"
              >
                Choose File
              </button>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleExcelImport}
              className="hidden"
            />
            
            <div className="text-xs text-gray-500 mt-2">
              <p className="font-medium mb-1">Expected columns:</p>
              <p>Name, Length, Width, Height, Weight, Quantity, Stackable, Group, Description</p>
            </div>
          </div>

          {/* Import Template */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Table className="h-4 w-4 text-gray-600" />
                <span className="text-sm text-gray-700">Need a template?</span>
              </div>
              <button
                onClick={() => {
                  // Create template data
                  const templateData = [
                    ['Name', 'Length', 'Width', 'Height', 'Weight', 'Quantity', 'Stackable', 'Group', 'Description'],
                    ['Sample Box', '50', '40', '30', '15', '1', 'Yes', 'Default', 'Sample item for template'],
                    ['Pallet', '120', '100', '15', '25', '2', 'Yes', 'Pallets', 'Standard wooden pallet']
                  ];
                  
                  const csvContent = templateData.map(row => 
                    row.map(cell => `"${cell}"`).join(',')
                  ).join('\n');
                  
                  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                  const link = document.createElement('a');
                  const url = URL.createObjectURL(blob);
                  link.setAttribute('href', url);
                  link.setAttribute('download', 'loading-calculator-template.csv');
                  link.style.visibility = 'hidden';
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Download Template
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Export Section */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Download className="h-5 w-5 text-green-600" />
          Export Results
        </h3>
        
        <div className="grid grid-cols-1 gap-3">
          {/* PDF Export */}
          <button
            onClick={handlePDFExport}
            disabled={isExporting || !packingResult}
            className={`p-4 border rounded-lg text-left transition-colors ${
              packingResult 
                ? 'border-gray-200 hover:border-gray-300 hover:bg-gray-50' 
                : 'border-gray-100 bg-gray-50 cursor-not-allowed'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className={`h-5 w-5 ${packingResult ? 'text-red-600' : 'text-gray-400'}`} />
                <div>
                  <h4 className={`font-medium ${packingResult ? 'text-gray-900' : 'text-gray-500'}`}>
                    Export PDF Report
                  </h4>
                  <p className={`text-sm ${packingResult ? 'text-gray-600' : 'text-gray-400'}`}>
                    Complete report with calculations and analysis
                  </p>
                </div>
              </div>
              {isExporting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-600"></div>
              ) : (
                <FileDown className={`h-5 w-5 ${packingResult ? 'text-gray-400' : 'text-gray-300'}`} />
              )}
            </div>
          </button>

          {/* Excel Export */}
          <button
            onClick={handleExcelExport}
            disabled={isExporting || !packingResult}
            className={`p-4 border rounded-lg text-left transition-colors ${
              packingResult 
                ? 'border-gray-200 hover:border-gray-300 hover:bg-gray-50' 
                : 'border-gray-100 bg-gray-50 cursor-not-allowed'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className={`h-5 w-5 ${packingResult ? 'text-green-600' : 'text-gray-400'}`} />
                <div>
                  <h4 className={`font-medium ${packingResult ? 'text-gray-900' : 'text-gray-500'}`}>
                    Export Excel Workbook
                  </h4>
                  <p className={`text-sm ${packingResult ? 'text-gray-600' : 'text-gray-400'}`}>
                    Detailed data in multiple sheets for analysis
                  </p>
                </div>
              </div>
              {isExporting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-green-600"></div>
              ) : (
                <FileDown className={`h-5 w-5 ${packingResult ? 'text-gray-400' : 'text-gray-300'}`} />
              )}
            </div>
          </button>

          {/* Items Only Export */}
          <button
            onClick={handleItemsOnlyExport}
            disabled={isExporting || items.length === 0}
            className={`p-4 border rounded-lg text-left transition-colors ${
              items.length > 0 
                ? 'border-gray-200 hover:border-gray-300 hover:bg-gray-50' 
                : 'border-gray-100 bg-gray-50 cursor-not-allowed'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Table className={`h-5 w-5 ${items.length > 0 ? 'text-blue-600' : 'text-gray-400'}`} />
                <div>
                  <h4 className={`font-medium ${items.length > 0 ? 'text-gray-900' : 'text-gray-500'}`}>
                    Export Items List (CSV)
                  </h4>
                  <p className={`text-sm ${items.length > 0 ? 'text-gray-600' : 'text-gray-400'}`}>
                    Export only the items list without calculations
                  </p>
                </div>
              </div>
              {isExporting ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              ) : (
                <FileDown className={`h-5 w-5 ${items.length > 0 ? 'text-gray-400' : 'text-gray-300'}`} />
              )}
            </div>
          </button>
        </div>

        {/* Export Requirements Note */}
        {!packingResult && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <p className="text-sm text-yellow-700">
                PDF and Excel reports require calculation results. Add items and click "Calculate" first.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* API Integration Section */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <FileDown className="h-5 w-5 text-purple-600" />
          API Integration
        </h3>
        
        <div className="p-4 border border-gray-200 rounded-lg">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <FileDown className="h-4 w-4 text-purple-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">REST API Endpoint</h4>
              <p className="text-sm text-gray-600">Send data programmatically</p>
            </div>
          </div>
          
          <div className="bg-gray-50 rounded p-3">
            <code className="text-sm text-gray-700">
              POST /api/calculate-loading
            </code>
            <p className="text-xs text-gray-500 mt-1">
              Coming soon - API integration for automated calculations
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportExportPanel;
import { useState, useCallback, useMemo } from 'react';
import { BinPackingAlgorithm } from '../utils/binPacking';
import { CONTAINER_TYPES, getContainerSpecs } from '../utils/containerTypes';
import { 
  calculateAxleLoads, 
  calculateCenterOfGravity, 
  calculateLoadingMeter,
  calculateStabilityScore,
  calculateOptimizationSuggestions 
} from '../utils/calculations';

export const useLoadingCalculator = () => {
  // State
  const [containerType, setContainerType] = useState('40ft');
  const [items, setItems] = useState([]);
  const [packingResult, setPackingResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState(null);

  // Container specifications
  const containerSpecs = useMemo(() => getContainerSpecs(containerType), [containerType]);

  // Add item
  const addItem = useCallback((item) => {
    const newItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...item,
      createdAt: new Date().toISOString()
    };
    setItems(prev => [...prev, newItem]);
    setError(null);
  }, []);

  // Update item
  const updateItem = useCallback((itemId, updates) => {
    setItems(prev => prev.map(item => 
      item.id === itemId ? { ...item, ...updates } : item
    ));
    setError(null);
  }, []);

  // Remove item
  const removeItem = useCallback((itemId) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
    setError(null);
  }, []);

  // Clear all items
  const clearItems = useCallback(() => {
    setItems([]);
    setPackingResult(null);
    setError(null);
  }, []);

  // Duplicate item
  const duplicateItem = useCallback((itemId) => {
    const item = items.find(i => i.id === itemId);
    if (item) {
      const duplicatedItem = {
        ...item,
        id: `item_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: `${item.name} (Copy)`,
        createdAt: new Date().toISOString()
      };
      setItems(prev => [...prev, duplicatedItem]);
    }
  }, [items]);

  // Validate items
  const validateItems = useCallback((itemsToValidate) => {
    const errors = [];
    
    itemsToValidate.forEach((item, index) => {
      if (!item.name || item.name.trim() === '') {
        errors.push(`Item ${index + 1}: Name is required`);
      }
      if (!item.length || item.length <= 0) {
        errors.push(`Item ${index + 1}: Length must be greater than 0`);
      }
      if (!item.width || item.width <= 0) {
        errors.push(`Item ${index + 1}: Width must be greater than 0`);
      }
      if (!item.height || item.height <= 0) {
        errors.push(`Item ${index + 1}: Height must be greater than 0`);
      }
      if (!item.weight || item.weight <= 0) {
        errors.push(`Item ${index + 1}: Weight must be greater than 0`);
      }
      if (!item.quantity || item.quantity <= 0 || !Number.isInteger(item.quantity)) {
        errors.push(`Item ${index + 1}: Quantity must be a positive integer`);
      }
      
      // Check if item fits in container
      const maxDimension = Math.max(item.length, item.width, item.height);
      const containerMaxDimension = Math.max(
        containerSpecs.internal.length,
        containerSpecs.internal.width,
        containerSpecs.internal.height
      );
      
      if (maxDimension > containerMaxDimension) {
        errors.push(`Item ${index + 1}: Item is too large for selected container`);
      }
      
      // Check weight per item
      if (item.weight * item.quantity > containerSpecs.maxPayload) {
        errors.push(`Item ${index + 1}: Total weight exceeds container payload capacity`);
      }
    });

    return errors;
  }, [containerSpecs]);

  // Calculate packing
  const calculatePacking = useCallback(async () => {
    if (items.length === 0) {
      setError('Please add at least one item to calculate packing');
      return;
    }

    setIsCalculating(true);
    setError(null);

    try {
      // Validate items first
      const validationErrors = validateItems(items);
      if (validationErrors.length > 0) {
        throw new Error(validationErrors.join('; '));
      }

      // Simulate calculation delay for better UX
      await new Promise(resolve => setTimeout(resolve, 500));

      // Initialize bin packing algorithm
      const algorithm = new BinPackingAlgorithm(
        containerSpecs.internal,
        containerSpecs.maxPayload
      );

      // Pack items
      const result = algorithm.packItems(items);

      // Calculate additional metrics
      const axleLoads = calculateAxleLoads(result.totalWeight, containerType);
      const centerOfGravity = calculateCenterOfGravity(result.placedItems, containerSpecs.internal);
      const loadingMeter = calculateLoadingMeter(result.placedItems, containerSpecs.internal);
      const stability = calculateStabilityScore(result.placedItems, containerSpecs.internal);
      const suggestions = calculateOptimizationSuggestions(result, containerSpecs);

      const completeResult = {
        ...result,
        axleLoads,
        centerOfGravity,
        loadingMeter,
        stability,
        suggestions,
        containerSpecs,
        calculatedAt: new Date().toISOString()
      };

      setPackingResult(completeResult);
    } catch (err) {
      setError(err.message || 'Failed to calculate packing');
      console.error('Packing calculation error:', err);
    } finally {
      setIsCalculating(false);
    }
  }, [items, containerType, containerSpecs, validateItems]);

  // Reset calculation
  const resetCalculation = useCallback(() => {
    setPackingResult(null);
    setError(null);
  }, []);

  // Get summary statistics
  const summary = useMemo(() => {
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalWeight = items.reduce((sum, item) => sum + (item.weight * item.quantity), 0);
    const totalVolume = items.reduce((sum, item) => sum + (item.length * item.width * item.height * item.quantity / 1000000), 0);

    return {
      totalItems,
      totalWeight,
      totalVolume,
      weightUtilization: totalWeight / containerSpecs.maxPayload,
      itemTypes: items.length,
      canFitWeight: totalWeight <= containerSpecs.maxPayload,
      estimatedUtilization: packingResult ? packingResult.utilization.percentage : null
    };
  }, [items, containerSpecs, packingResult]);

  // Import items from array (for Excel import)
  const importItems = useCallback((importedItems) => {
    try {
      const validatedItems = importedItems.map((item, index) => ({
        id: `imported_${Date.now()}_${index}`,
        name: item.name || `Imported Item ${index + 1}`,
        length: parseFloat(item.length) || 0,
        width: parseFloat(item.width) || 0,
        height: parseFloat(item.height) || 0,
        weight: parseFloat(item.weight) || 0,
        quantity: parseInt(item.quantity) || 1,
        stackable: item.stackable !== false,
        group: item.group || 'Default',
        description: item.description || '',
        maxStackWeight: parseFloat(item.maxStackWeight) || null,
        createdAt: new Date().toISOString()
      }));

      const validationErrors = validateItems(validatedItems);
      if (validationErrors.length > 0) {
        throw new Error(`Import validation failed: ${validationErrors.join('; ')}`);
      }

      setItems(prev => [...prev, ...validatedItems]);
      return { success: true, imported: validatedItems.length };
    } catch (err) {
      setError(err.message || 'Failed to import items');
      return { success: false, error: err.message };
    }
  }, [validateItems]);

  // Export items to array (for Excel export)
  const exportItems = useCallback(() => {
    return items.map(item => ({
      name: item.name,
      length: item.length,
      width: item.width,
      height: item.height,
      weight: item.weight,
      quantity: item.quantity,
      stackable: item.stackable,
      group: item.group,
      description: item.description,
      maxStackWeight: item.maxStackWeight
    }));
  }, [items]);

  return {
    // State
    containerType,
    setContainerType,
    items,
    packingResult,
    isCalculating,
    error,
    
    // Container info
    containerSpecs,
    
    // Item management
    addItem,
    updateItem,
    removeItem,
    clearItems,
    duplicateItem,
    
    // Calculations
    calculatePacking,
    resetCalculation,
    
    // Import/Export
    importItems,
    exportItems,
    
    // Utils
    validateItems,
    summary,
    
    // Computed values
    availableContainerTypes: Object.keys(CONTAINER_TYPES),
    hasItems: items.length > 0,
    hasResults: packingResult !== null,
    canCalculate: items.length > 0 && !isCalculating
  };
};
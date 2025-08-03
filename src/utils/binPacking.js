// Advanced 3D Bin Packing Algorithm with Enhanced Space Optimization

export class BinPackingAlgorithm {
  constructor(containerDimensions, maxWeight) {
    this.container = containerDimensions;
    this.maxWeight = maxWeight;
    this.placedItems = [];
    this.freeSpaces = [{
      x: 0,
      y: 0,
      z: 0,
      width: containerDimensions.width,
      height: containerDimensions.height,
      length: containerDimensions.length,
      volume: containerDimensions.width * containerDimensions.height * containerDimensions.length
    }];
    this.totalWeight = 0;
    this.usedSpaces = []; // Track all used space regions
    this.gaps = []; // Track identified gaps for post-processing
    this.minGapSize = 5; // Minimum gap size to consider (5cm)
  }

  // Enhanced sorting with multiple criteria (First-Fit Decreasing Plus)
  sortItemsByVolume(items) {
    return [...items].sort((a, b) => {
      const volumeA = a.length * a.width * a.height * a.quantity;
      const volumeB = b.length * b.width * b.height * b.quantity;
      
      // Primary: Sort by volume (larger first)
      if (Math.abs(volumeB - volumeA) > 1000) {
        return volumeB - volumeA;
      }
      
      // Secondary: Sort by largest dimension (better for space utilization)
      const maxDimA = Math.max(a.length, a.width, a.height);
      const maxDimB = Math.max(b.length, b.width, b.height);
      if (Math.abs(maxDimB - maxDimA) > 5) {
        return maxDimB - maxDimA;
      }
      
      // Tertiary: Sort by aspect ratio (more cubic shapes first)
      const aspectRatioA = Math.max(a.length, a.width, a.height) / Math.min(a.length, a.width, a.height);
      const aspectRatioB = Math.max(b.length, b.width, b.height) / Math.min(b.length, b.width, b.height);
      return aspectRatioA - aspectRatioB;
    });
  }

  // Enhanced orientation generation with space efficiency scoring
  getOrientations(item, targetSpace = null) {
    const orientations = [
      { length: item.length, width: item.width, height: item.height },
      { length: item.width, width: item.length, height: item.height },
      { length: item.length, width: item.height, height: item.width },
      { length: item.height, width: item.width, height: item.length },
      { length: item.width, width: item.height, height: item.length },
      { length: item.height, width: item.length, height: item.width }
    ];

    // Remove duplicate orientations
    const unique = [];
    orientations.forEach(orientation => {
      const exists = unique.some(u => 
        u.length === orientation.length && 
        u.width === orientation.width && 
        u.height === orientation.height
      );
      if (!exists) {
        // Calculate space efficiency score if target space provided
        if (targetSpace) {
          const wastedSpace = (targetSpace.length - orientation.length) * 
                            (targetSpace.width - orientation.width) * 
                            (targetSpace.height - orientation.height);
          orientation.wastedSpace = Math.max(0, wastedSpace);
          orientation.efficiency = 1 - (orientation.wastedSpace / 
            (targetSpace.length * targetSpace.width * targetSpace.height));
        }
        unique.push(orientation);
      }
    });

    // Sort by efficiency if target space provided
    if (targetSpace) {
      unique.sort((a, b) => b.efficiency - a.efficiency);
    }

    return unique;
  }

  // Check if an item fits in a space with given orientation
  canFitInSpace(item, space, orientation) {
    return orientation.length <= space.length &&
           orientation.width <= space.width &&
           orientation.height <= space.height;
  }

  // Check weight constraints
  canSupportWeight(item, position) {
    const itemWeight = item.weight * item.quantity;
    
    // Check total weight constraint
    if (this.totalWeight + itemWeight > this.maxWeight) {
      return false;
    }

    // Check stackability
    if (!item.stackable && position.z > 0) {
      // Non-stackable items can only be placed on the ground
      return false;
    }

    // Check what's below this position
    const itemsBelow = this.placedItems.filter(placedItem => {
      return placedItem.position.z < position.z &&
             this.itemsOverlap(
               { position, dimensions: item },
               { position: placedItem.position, dimensions: placedItem }
             );
    });

    // Calculate weight on items below
    for (const itemBelow of itemsBelow) {
      if (!itemBelow.stackable) {
        return false; // Cannot stack on non-stackable items
      }
      
      // Check weight limit of item below
      const weightAbove = this.getWeightAbove(itemBelow.position, itemBelow);
      if (weightAbove + itemWeight > (itemBelow.maxStackWeight || Infinity)) {
        return false;
      }
    }

    return true;
  }

  // Check if two items overlap in 2D (x,y plane)
  itemsOverlap(item1, item2) {
    const pos1 = item1.position;
    const pos2 = item2.position;
    const dim1 = item1.dimensions;
    const dim2 = item2.dimensions;

    return !(pos1.x >= pos2.x + dim2.length ||
             pos2.x >= pos1.x + dim1.length ||
             pos1.y >= pos2.y + dim2.width ||
             pos2.y >= pos1.y + dim1.width);
  }

  // Get total weight above a given position
  getWeightAbove(position, itemBelow) {
    return this.placedItems
      .filter(placedItem => 
        placedItem.position.z > position.z &&
        this.itemsOverlap(
          { position, dimensions: itemBelow },
          { position: placedItem.position, dimensions: placedItem }
        )
      )
      .reduce((total, item) => total + (item.weight * item.quantity), 0);
  }

  // Enhanced item placement with precise space tracking
  placeItem(item, space, orientation, quantity = 1) {
    const placedItem = {
      ...item,
      id: `${item.id}_${this.placedItems.length}`,
      position: { x: space.x, y: space.y, z: space.z },
      length: orientation.length,
      width: orientation.width,
      height: orientation.height,
      quantity: quantity,
      originalItem: item,
      boundingBox: {
        minX: space.x,
        maxX: space.x + orientation.length,
        minY: space.y,
        maxY: space.y + orientation.width,
        minZ: space.z,
        maxZ: space.z + orientation.height
      }
    };

    // Validate no overlap before placing
    if (!this.validateNoOverlap(placedItem)) {
      console.warn('Overlap detected, skipping item placement');
      return null;
    }

    this.placedItems.push(placedItem);
    this.totalWeight += item.weight * quantity;

    // Track used space
    this.usedSpaces.push({
      x: space.x,
      y: space.y,
      z: space.z,
      length: orientation.length,
      width: orientation.width,
      height: orientation.height,
      volume: orientation.length * orientation.width * orientation.height
    });

    // Remove the used space
    const spaceIndex = this.freeSpaces.indexOf(space);
    this.freeSpaces.splice(spaceIndex, 1);

    // Generate new free spaces with enhanced subdivision
    this.generateEnhancedSpaces(space, orientation);

    return placedItem;
  }

  // Enhanced space generation with micro-subdivision for gap minimization
  generateEnhancedSpaces(usedSpace, itemDimensions) {
    const newSpaces = [];
    const tolerance = 0.1; // Very small tolerance for precision

    // Main subdivision spaces (larger remaining areas)
    const mainSpaces = [
      // Right space
      {
        x: usedSpace.x + itemDimensions.length,
        y: usedSpace.y,
        z: usedSpace.z,
        length: usedSpace.length - itemDimensions.length,
        width: usedSpace.width,
        height: usedSpace.height
      },
      // Back space
      {
        x: usedSpace.x,
        y: usedSpace.y + itemDimensions.width,
        z: usedSpace.z,
        length: itemDimensions.length,
        width: usedSpace.width - itemDimensions.width,
        height: usedSpace.height
      },
      // Top space
      {
        x: usedSpace.x,
        y: usedSpace.y,
        z: usedSpace.z + itemDimensions.height,
        length: itemDimensions.length,
        width: itemDimensions.width,
        height: usedSpace.height - itemDimensions.height
      }
    ];

    // Additional micro-spaces for better utilization
    const microSpaces = [
      // Corner spaces that might be missed
      {
        x: usedSpace.x + itemDimensions.length,
        y: usedSpace.y + itemDimensions.width,
        z: usedSpace.z,
        length: usedSpace.length - itemDimensions.length,
        width: usedSpace.width - itemDimensions.width,
        height: usedSpace.height
      },
      {
        x: usedSpace.x + itemDimensions.length,
        y: usedSpace.y,
        z: usedSpace.z + itemDimensions.height,
        length: usedSpace.length - itemDimensions.length,
        width: usedSpace.width,
        height: usedSpace.height - itemDimensions.height
      },
      {
        x: usedSpace.x,
        y: usedSpace.y + itemDimensions.width,
        z: usedSpace.z + itemDimensions.height,
        length: itemDimensions.length,
        width: usedSpace.width - itemDimensions.width,
        height: usedSpace.height - itemDimensions.height
      }
    ];

    // Combine and filter valid spaces
    [...mainSpaces, ...microSpaces].forEach(space => {
      if (space.length > tolerance && space.width > tolerance && space.height > tolerance) {
        space.volume = space.length * space.width * space.height;
        // Only add spaces larger than minimum gap size
        if (space.volume >= this.minGapSize * this.minGapSize * this.minGapSize) {
          newSpaces.push(space);
        } else if (space.volume >= 1) {
          // Track small gaps for post-processing
          this.gaps.push(space);
        }
      }
    });

    // Add new spaces and optimize
    this.freeSpaces.push(...newSpaces);
    this.optimizeFreeSpaces();
  }

  // Advanced space optimization with overlap detection and merging
  optimizeFreeSpaces() {
    // Remove overlapping spaces
    for (let i = this.freeSpaces.length - 1; i >= 0; i--) {
      for (let j = i - 1; j >= 0; j--) {
        if (this.spaceContainsSpace(this.freeSpaces[j], this.freeSpaces[i])) {
          this.freeSpaces.splice(i, 1);
          break;
        } else if (this.spaceContainsSpace(this.freeSpaces[i], this.freeSpaces[j])) {
          this.freeSpaces.splice(j, 1);
          i--;
        }
      }
    }

    // Merge adjacent spaces where possible
    this.mergeAdjacentSpaces();
    
    // Sort spaces by volume (largest first) and position (closest to origin)
    this.freeSpaces.sort((a, b) => {
      const volumeDiff = b.volume - a.volume;
      if (Math.abs(volumeDiff) > 1000) return volumeDiff;
      
      // If volumes are similar, prioritize spaces closer to origin
      const distanceA = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
      const distanceB = Math.sqrt(b.x * b.x + b.y * b.y + b.z * b.z);
      return distanceA - distanceB;
    });
  }

  // Merge adjacent spaces to reduce fragmentation
  mergeAdjacentSpaces() {
    let merged = true;
    while (merged) {
      merged = false;
      for (let i = 0; i < this.freeSpaces.length - 1; i++) {
        for (let j = i + 1; j < this.freeSpaces.length; j++) {
          const mergedSpace = this.tryMergeSpaces(this.freeSpaces[i], this.freeSpaces[j]);
          if (mergedSpace) {
            this.freeSpaces[i] = mergedSpace;
            this.freeSpaces.splice(j, 1);
            merged = true;
            break;
          }
        }
        if (merged) break;
      }
    }
  }

  // Try to merge two adjacent spaces
  tryMergeSpaces(space1, space2) {
    const tolerance = 0.1;
    
    // Check if spaces are adjacent and can be merged
    // Merge along X axis
    if (Math.abs(space1.y - space2.y) < tolerance && 
        Math.abs(space1.z - space2.z) < tolerance &&
        Math.abs(space1.width - space2.width) < tolerance &&
        Math.abs(space1.height - space2.height) < tolerance) {
      
      if (Math.abs(space1.x + space1.length - space2.x) < tolerance) {
        return {
          x: space1.x,
          y: space1.y,
          z: space1.z,
          length: space1.length + space2.length,
          width: space1.width,
          height: space1.height,
          volume: (space1.length + space2.length) * space1.width * space1.height
        };
      }
    }
    
    // Merge along Y axis
    if (Math.abs(space1.x - space2.x) < tolerance && 
        Math.abs(space1.z - space2.z) < tolerance &&
        Math.abs(space1.length - space2.length) < tolerance &&
        Math.abs(space1.height - space2.height) < tolerance) {
      
      if (Math.abs(space1.y + space1.width - space2.y) < tolerance) {
        return {
          x: space1.x,
          y: space1.y,
          z: space1.z,
          length: space1.length,
          width: space1.width + space2.width,
          height: space1.height,
          volume: space1.length * (space1.width + space2.width) * space1.height
        };
      }
    }
    
    // Merge along Z axis
    if (Math.abs(space1.x - space2.x) < tolerance && 
        Math.abs(space1.y - space2.y) < tolerance &&
        Math.abs(space1.length - space2.length) < tolerance &&
        Math.abs(space1.width - space2.width) < tolerance) {
      
      if (Math.abs(space1.z + space1.height - space2.z) < tolerance) {
        return {
          x: space1.x,
          y: space1.y,
          z: space1.z,
          length: space1.length,
          width: space1.width,
          height: space1.height + space2.height,
          volume: space1.length * space1.width * (space1.height + space2.height)
        };
      }
    }
    
    return null;
  }

  // Check if space1 contains space2
  spaceContainsSpace(space1, space2) {
    return space1.x <= space2.x &&
           space1.y <= space2.y &&
           space1.z <= space2.z &&
           space1.x + space1.length >= space2.x + space2.length &&
           space1.y + space1.width >= space2.y + space2.width &&
           space1.z + space1.height >= space2.z + space2.height;
  }

  // Validate no overlap between items
  validateNoOverlap(newItem) {
    for (const existingItem of this.placedItems) {
      if (this.itemsOverlap3D(newItem, existingItem)) {
        return false;
      }
    }
    return true;
  }

  // Check if two 3D items overlap
  itemsOverlap3D(item1, item2) {
    const tolerance = 0.01; // Very small tolerance for floating point precision
    
    return !(
      item1.boundingBox.maxX <= item2.boundingBox.minX + tolerance ||
      item2.boundingBox.maxX <= item1.boundingBox.minX + tolerance ||
      item1.boundingBox.maxY <= item2.boundingBox.minY + tolerance ||
      item2.boundingBox.maxY <= item1.boundingBox.minY + tolerance ||
      item1.boundingBox.maxZ <= item2.boundingBox.minZ + tolerance ||
      item2.boundingBox.maxZ <= item1.boundingBox.minZ + tolerance
    );
  }

  // Post-processing to fill remaining gaps with smaller items
  postProcessGapFilling(unplacedItems) {
    const filledItems = [];
    const remainingUnplaced = [...unplacedItems];

    // Sort gaps by volume (smallest first for gap filling)
    this.gaps.sort((a, b) => a.volume - b.volume);

    for (const gap of this.gaps) {
      for (let i = remainingUnplaced.length - 1; i >= 0; i--) {
        const item = remainingUnplaced[i];
        const orientations = this.getOrientations(item, gap);

        for (const orientation of orientations) {
          if (this.canFitInSpace(item, gap, orientation)) {
            // Try to place one item in this gap
            const placedItem = this.placeItem(item, gap, orientation, 1);
            if (placedItem) {
              filledItems.push(placedItem);
              
              // Reduce quantity or remove item if fully placed
              if (item.quantity <= 1) {
                remainingUnplaced.splice(i, 1);
              } else {
                item.quantity--;
              }
              break;
            }
          }
        }
      }
    }

    return {
      filledItems,
      remainingUnplaced
    };
  }

  // Enhanced main packing algorithm with gap filling
  packItems(items) {
    const sortedItems = this.sortItemsByVolume(items);
    const unplacedItems = [];

    // Primary packing phase
    for (const item of sortedItems) {
      let remainingQuantity = item.quantity;
      
      while (remainingQuantity > 0) {
        let placed = false;
        
        // Get best spaces for this item
        const candidateSpaces = [...this.freeSpaces]
          .filter(space => space.volume >= item.length * item.width * item.height)
          .sort((a, b) => {
            // Prioritize by efficiency and position
            const efficiencyDiff = (b.volume - a.volume) / Math.max(b.volume, a.volume);
            if (Math.abs(efficiencyDiff) > 0.1) return efficiencyDiff > 0 ? 1 : -1;
            
            // If similar efficiency, prioritize position (bottom-left-front)
            return (a.x + a.y + a.z) - (b.x + b.y + b.z);
          });

        for (const space of candidateSpaces) {
          const orientations = this.getOrientations(item, space);
          
          for (const orientation of orientations) {
            if (this.canFitInSpace(item, space, orientation) &&
                this.canSupportWeight(item, space)) {
              
              const placedItem = this.placeItem(item, space, orientation, 1);
              if (placedItem) {
                remainingQuantity--;
                placed = true;
                break;
              }
            }
          }
          if (placed) break;
        }

        // If we couldn't place any more of this item, add to unplaced
        if (!placed) {
          unplacedItems.push({
            ...item,
            quantity: remainingQuantity
          });
          break;
        }
      }
    }

    // Post-processing gap filling phase
    const gapFillingResult = this.postProcessGapFilling(unplacedItems);
    const finalUnplacedItems = gapFillingResult.remainingUnplaced;

    // Calculate final utilization including gaps
    const utilization = this.calculateEnhancedUtilization();

    return {
      placedItems: this.placedItems,
      unplacedItems: finalUnplacedItems,
      filledGaps: gapFillingResult.filledItems,
      gaps: this.gaps,
      freeSpaces: this.freeSpaces,
      utilization,
      weightUtilization: this.totalWeight / this.maxWeight,
      totalWeight: this.totalWeight,
      spaceEfficiency: utilization.spaceEfficiency
    };
  }

  // Enhanced utilization calculation with gap analysis
  calculateEnhancedUtilization() {
    const containerVolume = this.container.length * this.container.width * this.container.height;
    const usedVolume = this.placedItems.reduce((total, item) => {
      return total + (item.length * item.width * item.height * item.quantity);
    }, 0);
    
    const freeVolume = this.freeSpaces.reduce((total, space) => total + space.volume, 0);
    const gapVolume = this.gaps.reduce((total, gap) => total + gap.volume, 0);
    const unusableVolume = containerVolume - usedVolume - freeVolume - gapVolume;

    return {
      used: usedVolume,
      total: containerVolume,
      percentage: (usedVolume / containerVolume) * 100,
      freeSpaceVolume: freeVolume,
      gapVolume: gapVolume,
      unusableVolume: Math.max(0, unusableVolume),
      spaceEfficiency: ((usedVolume + gapVolume) / containerVolume) * 100,
      wastedSpace: freeVolume + unusableVolume
    };
  }

  // Legacy method for backward compatibility
  calculateUtilization() {
    const enhanced = this.calculateEnhancedUtilization();
    return {
      used: enhanced.used,
      total: enhanced.total,
      percentage: enhanced.percentage
    };
  }

  // Reset the algorithm
  reset() {
    this.placedItems = [];
    this.totalWeight = 0;
    this.freeSpaces = [{
      x: 0,
      y: 0,
      z: 0,
      width: this.container.width,
      height: this.container.height,
      length: this.container.length
    }];
  }
}
// Weight distribution and axle load calculations

export const calculateAxleLoads = (totalWeight, containerType) => {
  // Standard truck configurations
  const truckConfigs = {
    '20ft': {
      frontAxle: 0.35, // 35% of weight on front axle
      rearAxle: 0.65   // 65% of weight on rear axle
    },
    '40ft': {
      frontAxle: 0.25, // 25% of weight on front axle
      rearAxle: 0.75   // 75% of weight on rear axle
    },
    '40hc': {
      frontAxle: 0.25,
      rearAxle: 0.75
    },
    '40rf': {
      frontAxle: 0.25,
      rearAxle: 0.75
    }
  };

  const config = truckConfigs[containerType] || truckConfigs['40ft'];
  
  return {
    frontAxle: totalWeight * config.frontAxle,
    rearAxle: totalWeight * config.rearAxle,
    total: totalWeight,
    frontPercentage: config.frontAxle * 100,
    rearPercentage: config.rearAxle * 100
  };
};

export const calculateCenterOfGravity = (placedItems, containerDimensions) => {
  if (placedItems.length === 0) {
    return { x: 0, y: 0, z: 0 };
  }

  let totalWeight = 0;
  let weightedX = 0;
  let weightedY = 0;
  let weightedZ = 0;

  placedItems.forEach(item => {
    const itemWeight = item.weight * item.quantity;
    const centerX = item.position.x + item.length / 2;
    const centerY = item.position.y + item.width / 2;
    const centerZ = item.position.z + item.height / 2;

    totalWeight += itemWeight;
    weightedX += centerX * itemWeight;
    weightedY += centerY * itemWeight;
    weightedZ += centerZ * itemWeight;
  });

  return {
    x: weightedX / totalWeight,
    y: weightedY / totalWeight,
    z: weightedZ / totalWeight,
    xPercentage: (weightedX / totalWeight) / containerDimensions.length * 100,
    yPercentage: (weightedY / totalWeight) / containerDimensions.width * 100,
    zPercentage: (weightedZ / totalWeight) / containerDimensions.height * 100
  };
};

export const calculateLoadingMeter = (placedItems, containerDimensions) => {
  // Loading Meter (LDM) calculation for pallets and standard items
  const totalLength = containerDimensions.length;
  let usedLength = 0;

  // Group items by their position along the length (x-axis)
  const lengthPositions = placedItems.map(item => ({
    start: item.position.x,
    end: item.position.x + item.length,
    item
  })).sort((a, b) => a.start - b.start);

  // Calculate continuous length usage
  let currentPosition = 0;
  lengthPositions.forEach(pos => {
    if (pos.start >= currentPosition) {
      usedLength += pos.end - pos.start;
      currentPosition = pos.end;
    } else if (pos.end > currentPosition) {
      usedLength += pos.end - currentPosition;
      currentPosition = pos.end;
    }
  });

  return {
    used: usedLength / 100, // Convert to meters
    total: totalLength / 100, // Convert to meters
    percentage: (usedLength / totalLength) * 100,
    remaining: (totalLength - usedLength) / 100
  };
};

export const calculateStabilityScore = (placedItems, containerDimensions) => {
  const centerOfGravity = calculateCenterOfGravity(placedItems, containerDimensions);
  
  // Calculate stability based on center of gravity position
  const idealCenterX = containerDimensions.length / 2;
  const idealCenterY = containerDimensions.width / 2;
  const idealCenterZ = containerDimensions.height * 0.3; // Lower is more stable

  const deviationX = Math.abs(centerOfGravity.x - idealCenterX) / idealCenterX;
  const deviationY = Math.abs(centerOfGravity.y - idealCenterY) / idealCenterY;
  const deviationZ = Math.abs(centerOfGravity.z - idealCenterZ) / idealCenterZ;

  const stabilityScore = Math.max(0, 100 - (deviationX + deviationY + deviationZ) * 50);

  return {
    score: Math.round(stabilityScore),
    centerOfGravity,
    deviations: {
      x: deviationX,
      y: deviationY,
      z: deviationZ
    },
    recommendations: generateStabilityRecommendations(deviationX, deviationY, deviationZ)
  };
};

const generateStabilityRecommendations = (devX, devY, devZ) => {
  const recommendations = [];

  if (devX > 0.3) {
    recommendations.push('Consider redistributing weight along the length of the container');
  }
  if (devY > 0.3) {
    recommendations.push('Consider redistributing weight across the width of the container');
  }
  if (devZ > 0.5) {
    recommendations.push('Consider placing heavier items lower in the container');
  }
  if (devX < 0.1 && devY < 0.1 && devZ < 0.2) {
    recommendations.push('Excellent weight distribution - container is well balanced');
  }

  return recommendations;
};

export const calculateOptimizationSuggestions = (packingResult, containerSpecs) => {
  const suggestions = [];
  const { utilization, weightUtilization, unplacedItems } = packingResult;

  // Volume utilization suggestions
  if (utilization.percentage < 70) {
    suggestions.push({
      type: 'volume',
      severity: 'medium',
      message: `Volume utilization is ${utilization.percentage.toFixed(1)}%. Consider using smaller container or adding more items.`
    });
  }

  // Weight utilization suggestions
  if (weightUtilization < 0.5) {
    suggestions.push({
      type: 'weight',
      severity: 'low',
      message: `Weight utilization is ${(weightUtilization * 100).toFixed(1)}%. You can add heavier items.`
    });
  }

  // Unpacked items suggestions
  if (unplacedItems.length > 0) {
    const unplacedCount = unplacedItems.reduce((sum, item) => sum + item.quantity, 0);
    suggestions.push({
      type: 'unpacked',
      severity: 'high',
      message: `${unplacedCount} items could not be packed. Consider using a larger container or removing some items.`
    });
  }

  // Container type suggestions
  if (utilization.percentage > 90 && weightUtilization < 0.6) {
    suggestions.push({
      type: 'container',
      severity: 'medium',
      message: 'Volume is well utilized but weight capacity is underused. Consider using a smaller container with higher weight capacity.'
    });
  }

  return suggestions;
};
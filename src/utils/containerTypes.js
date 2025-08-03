// Container types with standard dimensions (in centimeters)
export const CONTAINER_TYPES = {
  '20ft': {
    name: '20 ft Standard',
    internal: {
      length: 589.8, // 19.33 ft
      width: 234.8,  // 7.70 ft
      height: 238.7  // 7.83 ft
    },
    maxWeight: 24000, // kg
    tareWeight: 2200, // kg
    maxPayload: 21800 // kg
  },
  '40ft': {
    name: '40 ft Standard',
    internal: {
      length: 1203.2, // 39.48 ft
      width: 234.8,   // 7.70 ft
      height: 238.7   // 7.83 ft
    },
    maxWeight: 32500, // kg
    tareWeight: 3700, // kg
    maxPayload: 26800 // kg
  },
  '40hc': {
    name: '40 ft High Cube',
    internal: {
      length: 1203.2, // 39.48 ft
      width: 234.8,   // 7.70 ft
      height: 269.2   // 8.83 ft
    },
    maxWeight: 32500, // kg
    tareWeight: 3900, // kg
    maxPayload: 26600 // kg
  },
  '40rf': {
    name: '40 ft Reefer',
    internal: {
      length: 1172.0, // 38.46 ft (reduced due to refrigeration unit)
      width: 230.0,   // 7.55 ft
      height: 215.0   // 7.05 ft
    },
    maxWeight: 32500, // kg
    tareWeight: 4800, // kg (heavier due to refrigeration unit)
    maxPayload: 25700 // kg
  }
};

export const getContainerVolume = (containerType) => {
  const dims = CONTAINER_TYPES[containerType]?.internal;
  if (!dims) return 0;
  return (dims.length * dims.width * dims.height) / 1000000; // Convert to cubic meters
};

export const getContainerSpecs = (containerType) => {
  return CONTAINER_TYPES[containerType] || null;
};
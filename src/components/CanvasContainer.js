import React, { useRef, useEffect, useState, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Box, Text, Html } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, ZoomIn, ZoomOut, Move3D, Eye } from 'lucide-react';

// Container wireframe component
const ContainerWireframe = ({ dimensions }) => {
  const meshRef = useRef();
  
  useEffect(() => {
    if (meshRef.current) {
      // Convert cm to scene units (divide by 100 for better visualization)
      const scaleX = dimensions.length / 100;
      const scaleY = dimensions.width / 100;
      const scaleZ = dimensions.height / 100;
      
      meshRef.current.scale.set(scaleX, scaleY, scaleZ);
      meshRef.current.position.set(scaleX / 2, scaleY / 2, scaleZ / 2);
    }
  }, [dimensions]);

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial wireframe color="#2563eb" transparent opacity={0.3} />
    </mesh>
  );
};

// Individual item component
const Item3D = ({ item, index, isSelected, onSelect, showLabels, rowIndex, itemInRow }) => {
  const meshRef = useRef();
  const edgesRef = useRef();
  const [hovered, setHovered] = useState(false);
  
  useEffect(() => {
    if (meshRef.current && edgesRef.current) {
      // Convert cm to scene units - use EXACT dimensions and positions for accuracy
      const scaleX = item.length / 100;
      const scaleY = item.width / 100;
      const scaleZ = item.height / 100;
      
      const posX = (item.position.x + item.length / 2) / 100;
      const posY = (item.position.y + item.width / 2) / 100;
      const posZ = (item.position.z + item.height / 2) / 100;
      
      meshRef.current.scale.set(scaleX, scaleY, scaleZ);
      meshRef.current.position.set(posX, posY, posZ);
      
      edgesRef.current.scale.set(scaleX, scaleY, scaleZ);
      edgesRef.current.position.set(posX, posY, posZ);
    }
  }, [item]);

  // Color based on unique product/item name
  const getItemColor = () => {
    const colors = [
      '#ef4444', // Red
      '#3b82f6', // Blue  
      '#22c55e', // Green
      '#f97316', // Orange
      '#8b5cf6', // Purple
      '#ec4899', // Pink
      '#eab308', // Yellow
      '#06b6d4', // Cyan
      '#f59e0b', // Amber
      '#10b981', // Emerald
      '#6366f1', // Indigo
      '#f472b6', // Fuchsia
      '#84cc16', // Lime
      '#14b8a6', // Teal
      '#f97316', // Orange (darker)
      '#7c3aed'  // Violet
    ];
    
    // Get the original item name for consistent coloring
    const itemName = item.originalItem?.name || item.name || 'Unknown';
    
    // Generate consistent hash from item name
    let hash = 0;
    for (let i = 0; i < itemName.length; i++) {
      hash = itemName.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Ensure positive hash and get color
    const colorIndex = Math.abs(hash) % colors.length;
    return colors[colorIndex];
  };

  const color = getItemColor();
  const opacity = isSelected ? 0.95 : hovered ? 0.85 : 0.75;

  return (
    <group>
      {/* Main item box */}
      <mesh
        ref={meshRef}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onClick={() => onSelect && onSelect(item)}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial 
          color={color} 
          transparent 
          opacity={opacity}
          emissive={hovered || isSelected ? color : '#000000'}
          emissiveIntensity={hovered || isSelected ? 0.2 : 0}
          roughness={0.3}
          metalness={0.15}
        />
      </mesh>
      
      {/* Item edges for better definition */}
      <lineSegments
        ref={edgesRef}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onClick={() => onSelect && onSelect(item)}
      >
        <edgesGeometry args={[new THREE.BoxGeometry(1, 1, 1)]} />
        <lineBasicMaterial 
          color={isSelected ? '#ffffff' : hovered ? '#000000' : '#1f2937'} 
          linewidth={isSelected ? 3 : hovered ? 2 : 1}
          transparent
          opacity={isSelected ? 1.0 : hovered ? 0.9 : 0.6}
        />
      </lineSegments>
      
      {/* Row and position indicator */}
      {showLabels && (
        <Html
          position={[
            (item.position.x + item.length / 2) / 100,
            (item.position.y + item.width / 2) / 100,
            (item.position.z + item.height + 10) / 100
          ]}
          center
        >
          <div className={`text-xs font-bold pointer-events-none px-1 py-0.5 rounded ${
            isSelected ? 'bg-white text-black' : 'bg-black text-white'
          }`}>
            {typeof rowIndex === 'number' && typeof itemInRow === 'number' 
              ? `R${rowIndex + 1}-${itemInRow + 1}` 
              : `#${index + 1}`}
          </div>
        </Html>
      )}
      
      {/* Item details on hover/select */}
      {showLabels && (hovered || isSelected) && (
        <Html
          position={[
            (item.position.x + item.length / 2) / 100,
            (item.position.y + item.width / 2) / 100,
            (item.position.z + item.height + 25) / 100
          ]}
          center
        >
          <div className="bg-black text-white px-2 py-1 rounded text-xs pointer-events-none max-w-32">
            <div className="font-semibold">{item.originalItem?.name || item.name}</div>
            <div>{item.length}×{item.width}×{item.height}cm</div>
            <div>{item.weight}kg</div>
            {typeof rowIndex === 'number' && (
              <div className="text-yellow-300">Row {rowIndex + 1}</div>
            )}
          </div>
        </Html>
      )}
    </group>
  );
};

// Camera controller
const CameraController = ({ resetTrigger }) => {
  const { camera, gl } = useThree();
  const controlsRef = useRef();

  useEffect(() => {
    if (resetTrigger && controlsRef.current) {
      // Reset camera to default position
      camera.position.set(8, 8, 8);
      camera.lookAt(0, 0, 0);
      controlsRef.current.reset();
    }
  }, [resetTrigger, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      args={[camera, gl.domElement]}
      enableDamping
      dampingFactor={0.05}
      minDistance={2}
      maxDistance={50}
      maxPolarAngle={Math.PI / 2}
    />
  );
};

// Loading animation
const LoadingSpinner = () => {
  const meshRef = useRef();
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += 0.01;
      meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <mesh ref={meshRef}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial wireframe color="#3b82f6" />
    </mesh>
  );
};

// Helper function to organize items by rows
const organizeItemsByRows = (placedItems, containerWidth) => {
  const rows = [];
  const tolerance = 5; // 5cm tolerance for same row detection
  
  // Group items by their Y position (width direction)
  const sortedItems = [...placedItems].sort((a, b) => a.position.y - b.position.y);
  
  let currentRow = [];
  let currentRowY = null;
  
  sortedItems.forEach((item, index) => {
    if (currentRowY === null || Math.abs(item.position.y - currentRowY) <= tolerance) {
      // Same row
      if (currentRowY === null) currentRowY = item.position.y;
      currentRow.push({ ...item, originalIndex: index });
    } else {
      // New row
      if (currentRow.length > 0) {
        // Sort current row by X position (length direction)
        currentRow.sort((a, b) => a.position.x - b.position.x);
        rows.push(currentRow);
      }
      currentRow = [{ ...item, originalIndex: index }];
      currentRowY = item.position.y;
    }
  });
  
  // Add the last row
  if (currentRow.length > 0) {
    currentRow.sort((a, b) => a.position.x - b.position.x);
    rows.push(currentRow);
  }
  
  return rows;
};

// Unused space visualization component
const UnusedSpaceVisualization = ({ freeSpaces, gaps, showUnusedAreas }) => {
  if (!showUnusedAreas) return null;

  return (
    <group>
      {/* Free spaces - larger unused areas */}
      {freeSpaces?.map((space, index) => (
        <mesh
          key={`free-${index}`}
          position={[
            (space.x + space.length / 2) / 100,
            (space.y + space.width / 2) / 100,
            (space.z + space.height / 2) / 100
          ]}
        >
          <boxGeometry args={[
            space.length / 100,
            space.width / 100,
            space.height / 100
          ]} />
          <meshBasicMaterial 
            color="#fbbf24" 
            transparent 
            opacity={0.15}
            wireframe={false}
          />
          {/* Wireframe overlay for better definition */}
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(
              space.length / 100,
              space.width / 100,
              space.height / 100
            )]} />
            <lineBasicMaterial 
              color="#f59e0b" 
              transparent 
              opacity={0.4}
              linewidth={1}
            />
          </lineSegments>
        </mesh>
      ))}

      {/* Gaps - smaller unused areas */}
      {gaps?.map((gap, index) => (
        <mesh
          key={`gap-${index}`}
          position={[
            (gap.x + gap.length / 2) / 100,
            (gap.y + gap.width / 2) / 100,
            (gap.z + gap.height / 2) / 100
          ]}
        >
          <boxGeometry args={[
            gap.length / 100,
            gap.width / 100,
            gap.height / 100
          ]} />
          <meshBasicMaterial 
            color="#ef4444" 
            transparent 
            opacity={0.25}
            wireframe={false}
          />
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(
              gap.length / 100,
              gap.width / 100,
              gap.height / 100
            )]} />
            <lineBasicMaterial 
              color="#dc2626" 
              transparent 
              opacity={0.6}
              linewidth={2}
            />
          </lineSegments>
        </mesh>
      ))}
    </group>
  );
};

// Main 3D scene component
const Scene3D = ({ 
  packingResult, 
  containerSpecs, 
  selectedItem, 
  onItemSelect, 
  showLabels,
  resetTrigger,
  showUnusedAreas = false
}) => {
  // Organize items by rows for better visualization
  const itemRows = packingResult ? organizeItemsByRows(packingResult.placedItems, containerSpecs.internal.width) : [];
  
  return (
    <>
      <CameraController resetTrigger={resetTrigger} />
      
      {/* Enhanced Lighting for better visibility */}
      <ambientLight intensity={0.4} />
      <directionalLight 
        position={[15, 15, 10]} 
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.1}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <directionalLight 
        position={[-10, 10, 5]} 
        intensity={0.6}
      />
      <pointLight position={[0, 0, 10]} intensity={0.4} />
      
      {/* Container wireframe with enhanced visibility */}
      <ContainerWireframe dimensions={containerSpecs.internal} />
      
      {/* Grid lines for better spatial reference */}
      <group>
        {/* Length grid lines (X direction) */}
        {Array.from({ length: Math.floor(containerSpecs.internal.length / 100) + 1 }, (_, i) => (
          <line key={`length-${i}`}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                array={new Float32Array([
                  i, 0, 0,
                  i, containerSpecs.internal.width / 100, 0,
                ])}
                count={2}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial color="#e5e7eb" transparent opacity={0.3} />
          </line>
        ))}
        
        {/* Width grid lines (Y direction) */}
        {Array.from({ length: Math.floor(containerSpecs.internal.width / 100) + 1 }, (_, i) => (
          <line key={`width-${i}`}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                array={new Float32Array([
                  0, i, 0,
                  containerSpecs.internal.length / 100, i, 0,
                ])}
                count={2}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial color="#e5e7eb" transparent opacity={0.3} />
          </line>
        ))}
      </group>
      
      {/* Ground plane with better visibility */}
      <mesh position={[
        containerSpecs.internal.length / 200,
        containerSpecs.internal.width / 200,
        -0.02
      ]} receiveShadow>
        <planeGeometry args={[
          containerSpecs.internal.length / 100,
          containerSpecs.internal.width / 100
        ]} />
        <meshStandardMaterial color="#f9fafb" transparent opacity={0.8} />
      </mesh>
      
      {/* Row separators for visual clarity */}
      {itemRows.map((row, rowIndex) => {
        if (rowIndex === 0) return null; // Skip first row
        const prevRow = itemRows[rowIndex - 1];
        const currentRow = row;
        
        // Calculate separator position between rows
        const prevRowMaxY = Math.max(...prevRow.map(item => item.position.y + item.width));
        const currentRowMinY = Math.min(...currentRow.map(item => item.position.y));
        const separatorY = (prevRowMaxY + currentRowMinY) / 2 / 100;
        
        return (
          <mesh key={`separator-${rowIndex}`} position={[
            containerSpecs.internal.length / 200,
            separatorY,
            0.01
          ]}>
            <planeGeometry args={[
              containerSpecs.internal.length / 100,
              0.02
            ]} />
            <meshBasicMaterial color="#3b82f6" transparent opacity={0.3} />
          </mesh>
        );
      })}
      
      {/* Packed items organized by rows */}
      {itemRows.map((row, rowIndex) => 
        row.map((item, itemInRowIndex) => (
          <Item3D
            key={item.id}
            item={item}
            index={item.originalIndex}
            isSelected={selectedItem?.id === item.id}
            onSelect={onItemSelect}
            showLabels={showLabels}
            rowIndex={rowIndex}
            itemInRow={itemInRowIndex}
          />
        ))
      )}
      
      {/* Enhanced coordinate system indicator */}
      <group position={[-0.5, -0.5, -0.1]}>
        {/* X axis - Red */}
        <mesh position={[0.25, 0, 0]}>
          <boxGeometry args={[0.5, 0.02, 0.02]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
        
        {/* Y axis - Green */}
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.02, 0.5, 0.02]} />
          <meshBasicMaterial color="#22c55e" />
        </mesh>
        
        {/* Z axis - Blue */}
        <mesh position={[0, 0, 0.25]}>
          <boxGeometry args={[0.02, 0.02, 0.5]} />
          <meshBasicMaterial color="#3b82f6" />
        </mesh>
      </group>
      
      {/* Unused space visualization */}
      <UnusedSpaceVisualization 
        freeSpaces={packingResult?.freeSpaces}
        gaps={packingResult?.gaps}
        showUnusedAreas={showUnusedAreas}
      />

      {/* Row information display */}
      {itemRows.length > 0 && showLabels && (
        <Html position={[
          containerSpecs.internal.length / 100 + 0.5,
          containerSpecs.internal.width / 200,
          containerSpecs.internal.height / 200
        ]}>
          <div className="bg-white border border-gray-300 rounded-lg p-3 shadow-lg">
            <h4 className="font-semibold text-gray-800 mb-2">Row Information</h4>
            {itemRows.map((row, rowIndex) => (
              <div key={rowIndex} className="text-xs text-gray-600 mb-1">
                <span className="font-medium">Row {rowIndex + 1}:</span> {row.length} items
              </div>
            ))}
            <div className="text-xs text-gray-500 mt-2 pt-2 border-t">
              Total: {itemRows.reduce((sum, row) => sum + row.length, 0)} items
            </div>
          </div>
        </Html>
      )}

      {/* Space utilization info */}
      {packingResult && showUnusedAreas && (
        <Html position={[
          -0.5,
          containerSpecs.internal.width / 200,
          containerSpecs.internal.height / 100 + 0.5
        ]}>
          <div className="bg-white border border-gray-300 rounded-lg p-3 shadow-lg">
            <h4 className="font-semibold text-gray-800 mb-2">Space Analysis</h4>
            <div className="text-xs space-y-1">
              {packingResult.freeSpaces && (
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-400 border rounded opacity-30"></div>
                  <span>Free Spaces: {packingResult.freeSpaces.length}</span>
                </div>
              )}
              {packingResult.gaps && (
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 border rounded opacity-40"></div>
                  <span>Small Gaps: {packingResult.gaps.length}</span>
                </div>
              )}
              {packingResult.utilization?.spaceEfficiency && (
                <div className="text-gray-600 pt-1 border-t">
                  Space Efficiency: {packingResult.utilization.spaceEfficiency.toFixed(1)}%
                </div>
              )}
            </div>
          </div>
        </Html>
      )}
    </>
  );
};

// Main Canvas Container component
const CanvasContainer = ({ packingResult, containerSpecs, isCalculating }) => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [showLabels, setShowLabels] = useState(false); // Start with labels OFF
  const [showUnusedAreas, setShowUnusedAreas] = useState(false); // New state for unused areas
  const [resetTrigger, setResetTrigger] = useState(0);
  const [viewMode, setViewMode] = useState('perspective'); // perspective, top, front, side

  const handleResetView = () => {
    setResetTrigger(prev => prev + 1);
    setSelectedItem(null);
  };

  const cameraPositions = {
    perspective: [8, 8, 8],
    top: [0, 0, 15],
    front: [0, 15, 0],
    side: [15, 0, 0]
  };

  if (isCalculating) {
    return (
      <div className="relative w-full h-80 bg-gray-100 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Generating 3D visualization...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Controls */}
      <div className="absolute top-2 right-2 z-10 flex gap-2">
        <button
          onClick={() => setShowLabels(!showLabels)}
          className={`p-2 rounded-lg shadow-lg transition-colors ${
            showLabels 
              ? 'bg-blue-600 text-white' 
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
          title="Toggle Labels"
        >
          <Eye className="h-4 w-4" />
        </button>

        <button
          onClick={() => setShowUnusedAreas(!showUnusedAreas)}
          className={`p-2 rounded-lg shadow-lg transition-colors ${
            showUnusedAreas 
              ? 'bg-yellow-600 text-white' 
              : 'bg-white text-gray-600 hover:bg-gray-50'
          }`}
          title="Toggle Unused Areas"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        
        <button
          onClick={handleResetView}
          className="p-2 bg-white text-gray-600 rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
          title="Reset View"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      {/* View Mode Selector */}
      <div className="absolute top-2 left-2 z-10">
        <select
          value={viewMode}
          onChange={(e) => setViewMode(e.target.value)}
          className="px-3 py-1 bg-white border border-gray-300 rounded-lg shadow-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="perspective">Perspective</option>
          <option value="top">Top View</option>
          <option value="front">Front View</option>
          <option value="side">Side View</option>
        </select>
      </div>

      {/* Selected Item Info */}
      {selectedItem && (
        <div className="absolute bottom-2 left-2 z-10 bg-white p-3 rounded-lg shadow-lg max-w-xs">
          <h4 className="font-medium text-gray-900 mb-1">
            {selectedItem.originalItem?.name || selectedItem.name}
          </h4>
          <div className="text-sm text-gray-600 space-y-1">
            <div>Dimensions: {selectedItem.length}×{selectedItem.width}×{selectedItem.height}cm</div>
            <div>Weight: {selectedItem.weight}kg</div>
            <div>Position: ({selectedItem.position.x}, {selectedItem.position.y}, {selectedItem.position.z})</div>
            {selectedItem.originalItem?.group && (
              <div>Group: {selectedItem.originalItem.group}</div>
            )}
          </div>
        </div>
      )}

      {/* 3D Canvas */}
      <div className="w-full h-80 bg-gradient-to-b from-gray-50 to-gray-100 rounded-lg overflow-hidden">
        {packingResult ? (
          <Canvas
            camera={{ 
              position: cameraPositions[viewMode], 
              fov: 50 
            }}
            gl={{ antialias: true, alpha: true }}
            shadows
          >
            <Suspense fallback={<LoadingSpinner />}>
                          <Scene3D
              packingResult={packingResult}
              containerSpecs={containerSpecs}
              selectedItem={selectedItem}
              onItemSelect={setSelectedItem}
              showLabels={showLabels}
              showUnusedAreas={showUnusedAreas}
              resetTrigger={resetTrigger}
            />
            </Suspense>
          </Canvas>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <Move3D className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-500">3D visualization will appear here</p>
              <p className="text-sm text-gray-400 mt-1">Add items and calculate to see the 3D layout</p>
            </div>
          </div>
        )}
      </div>

      {/* Enhanced Legend */}
      {packingResult && packingResult.placedItems.length > 0 && (
        <div className="mt-4 space-y-4">
          {/* Controls */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-800 mb-2">3D Controls</h4>
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
              <div>• Left click and drag to rotate</div>
              <div>• Right click and drag to pan</div>
              <div>• Scroll to zoom in/out</div>
              <div>• Click items to select and view details</div>
            </div>
          </div>

          {/* Row Information */}
          {(() => {
            const itemRows = organizeItemsByRows(packingResult.placedItems, containerSpecs.internal.width);
            return itemRows.length > 1 && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <h4 className="text-sm font-medium text-blue-800 mb-2">Row Layout Summary</h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="font-medium text-blue-700">Total Rows:</span>
                    <span className="ml-2 text-blue-900">{itemRows.length}</span>
                  </div>
                  <div>
                    <span className="font-medium text-blue-700">Items per Row:</span>
                  </div>
                </div>
                <div className="mt-2 space-y-1">
                  {itemRows.map((row, rowIndex) => (
                    <div key={rowIndex} className="flex justify-between text-xs">
                      <span className="text-blue-700">Row {rowIndex + 1}:</span>
                      <span className="font-medium text-blue-900">{row.length} items</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Visual Indicators */}
          <div className="p-3 bg-green-50 rounded-lg">
            <h4 className="text-sm font-medium text-green-800 mb-2">Visual Indicators</h4>
            <div className="space-y-1 text-xs text-green-700">
              <div>• Items show exact calculated positions (no gaps)</div>
              <div>• Each product type has a unique color</div>
              <div>• Dark edges separate touching items for clarity</div>
              <div>• Labels show row and position (R1-1, R1-2, etc.) when enabled</div>
              <div>• Blue separators divide rows</div>
              <div>• Grid lines show 1-meter intervals</div>
              {showUnusedAreas && (
                <>
                  <div>• Yellow areas show large unused spaces</div>
                  <div>• Red areas show small gaps that could be optimized</div>
                </>
              )}
            </div>
          </div>

          {/* Product Color Legend */}
          {(() => {
            // Get unique products with their colors
            const uniqueProducts = [];
            const seenProducts = new Set();
            
            packingResult.placedItems.forEach(item => {
              const itemName = item.originalItem?.name || item.name || 'Unknown';
              if (!seenProducts.has(itemName)) {
                seenProducts.add(itemName);
                
                // Calculate color using same logic as in getItemColor
                let hash = 0;
                for (let i = 0; i < itemName.length; i++) {
                  hash = itemName.charCodeAt(i) + ((hash << 5) - hash);
                }
                const colors = [
                  '#ef4444', '#3b82f6', '#22c55e', '#f97316', '#8b5cf6', '#ec4899',
                  '#eab308', '#06b6d4', '#f59e0b', '#10b981', '#6366f1', '#f472b6',
                  '#84cc16', '#14b8a6', '#f97316', '#7c3aed'
                ];
                const colorIndex = Math.abs(hash) % colors.length;
                const color = colors[colorIndex];
                
                uniqueProducts.push({ name: itemName, color });
              }
            });
            
            return uniqueProducts.length > 1 && (
              <div className="p-3 bg-purple-50 rounded-lg">
                <h4 className="text-sm font-medium text-purple-800 mb-2">Product Colors</h4>
                <div className="space-y-1">
                  {uniqueProducts.map((product, index) => (
                    <div key={index} className="flex items-center gap-2 text-xs">
                      <div 
                        className="w-3 h-3 rounded border border-gray-300"
                        style={{ backgroundColor: product.color }}
                      ></div>
                      <span className="text-purple-700 truncate">{product.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Unpacked Items Warning */}
          {packingResult.unplacedItems.length > 0 && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <h4 className="text-sm font-medium text-red-800 mb-1">Unpacked Items</h4>
              <p className="text-red-700 text-sm">
                <strong>{packingResult.unplacedItems.reduce((sum, item) => sum + item.quantity, 0)} items</strong> 
                {' '}could not be packed and are not shown in the visualization.
              </p>
              <div className="mt-2 text-xs text-red-600">
                Consider using a larger container or reducing item quantities.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CanvasContainer;
import React, { useState } from 'react';
import { 
  TrendingUp, 
  Weight, 
  Package, 
  AlertTriangle, 
  CheckCircle, 
  BarChart3, 
  Target,
  Truck,
  Activity,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

const ResultsDisplay = ({ packingResult, isCalculating, containerSpecs }) => {
  const [expandedSections, setExpandedSections] = useState(new Set(['utilization', 'weight']));

  const toggleSection = (section) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  };

  if (isCalculating) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Calculating Optimal Load...</h3>
        <p className="text-gray-600">Running advanced bin-packing algorithm</p>
        <div className="mt-4 bg-gray-200 rounded-full h-2 max-w-xs mx-auto">
          <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
        </div>
      </div>
    );
  }

  if (!packingResult) {
    return (
      <div className="text-center py-12">
        <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">No calculation results yet</p>
        <p className="text-sm text-gray-400 mt-1">Add items and click Calculate to see results</p>
      </div>
    );
  }

  const SectionHeader = ({ icon: Icon, title, section, badge = null }) => (
    <div
      className="flex items-center justify-between cursor-pointer p-3 -m-3 rounded-lg hover:bg-gray-50"
      onClick={() => toggleSection(section)}
    >
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
        {badge && (
          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
            {badge}
          </span>
        )}
      </div>
      {expandedSections.has(section) ? (
        <ChevronDown className="h-5 w-5 text-gray-400" />
      ) : (
        <ChevronRight className="h-5 w-5 text-gray-400" />
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700">Items Packed</p>
              <p className="text-2xl font-bold text-green-900">
                {packingResult.placedItems.length}
              </p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
        </div>
        
        <div className={`p-4 rounded-lg ${
          packingResult.unplacedItems.length > 0 ? 'bg-red-50' : 'bg-gray-50'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${
                packingResult.unplacedItems.length > 0 ? 'text-red-700' : 'text-gray-700'
              }`}>
                Unpacked Items
              </p>
              <p className={`text-2xl font-bold ${
                packingResult.unplacedItems.length > 0 ? 'text-red-900' : 'text-gray-900'
              }`}>
                {packingResult.unplacedItems.reduce((sum, item) => sum + item.quantity, 0)}
              </p>
            </div>
            {packingResult.unplacedItems.length > 0 ? (
              <AlertTriangle className="h-8 w-8 text-red-600" />
            ) : (
              <CheckCircle className="h-8 w-8 text-gray-600" />
            )}
          </div>
        </div>
      </div>

      {/* Volume Utilization */}
      <div className="space-y-3">
        <SectionHeader
          icon={BarChart3}
          title="Volume Utilization"
          section="utilization"
          badge={`${packingResult.utilization.percentage.toFixed(1)}%`}
        />
        
        {expandedSections.has('utilization') && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
              <div className="flex justify-between items-center mb-2">
                <span className="text-blue-100">Volume Efficiency</span>
                <span className="text-2xl font-bold">
                  {packingResult.utilization.percentage.toFixed(1)}%
                </span>
              </div>
              <div className="bg-blue-400 rounded-full h-3">
                <div
                  className="bg-white rounded-full h-3 transition-all duration-500"
                  style={{ width: `${Math.min(packingResult.utilization.percentage, 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Enhanced space efficiency display */}
            {packingResult.utilization.spaceEfficiency && (
              <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-green-100">Space Efficiency (Including Gaps)</span>
                  <span className="text-2xl font-bold">
                    {packingResult.utilization.spaceEfficiency.toFixed(1)}%
                  </span>
                </div>
                <div className="bg-green-400 rounded-full h-3">
                  <div
                    className="bg-white rounded-full h-3 transition-all duration-500"
                    style={{ width: `${Math.min(packingResult.utilization.spaceEfficiency, 100)}%` }}
                  ></div>
                </div>
              </div>
            )}
            
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-800">
                  {(packingResult.utilization.used / 1000000).toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">Used (m³)</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-800">
                  {((packingResult.utilization.total - packingResult.utilization.used) / 1000000).toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">Remaining (m³)</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-800">
                  {(packingResult.utilization.total / 1000000).toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">Total (m³)</div>
              </div>
            </div>

            {/* Space breakdown details */}
            {(packingResult.utilization.freeSpaceVolume || packingResult.utilization.gapVolume) && (
              <div className="grid grid-cols-2 gap-4 text-center">
                {packingResult.utilization.freeSpaceVolume > 0 && (
                  <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <div className="text-lg font-semibold text-yellow-800">
                      {(packingResult.utilization.freeSpaceVolume / 1000000).toFixed(2)}
                    </div>
                    <div className="text-sm text-yellow-600">Free Spaces (m³)</div>
                  </div>
                )}
                {packingResult.utilization.gapVolume > 0 && (
                  <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                    <div className="text-lg font-semibold text-red-800">
                      {(packingResult.utilization.gapVolume / 1000000).toFixed(3)}
                    </div>
                    <div className="text-sm text-red-600">Small Gaps (m³)</div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Weight Analysis */}
      <div className="space-y-3">
        <SectionHeader
          icon={Weight}
          title="Weight Analysis"
          section="weight"
          badge={`${(packingResult.weightUtilization * 100).toFixed(1)}%`}
        />
        
        {expandedSections.has('weight') && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-sm text-blue-700 mb-1">Total Weight</div>
                <div className="text-xl font-bold text-blue-900">
                  {packingResult.totalWeight.toLocaleString()} kg
                </div>
                <div className="text-sm text-blue-600">
                  {(packingResult.weightUtilization * 100).toFixed(1)}% of capacity
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="text-sm text-gray-700 mb-1">Remaining Capacity</div>
                <div className="text-xl font-bold text-gray-900">
                  {(containerSpecs.maxPayload - packingResult.totalWeight).toLocaleString()} kg
                </div>
                <div className="text-sm text-gray-600">Available payload</div>
              </div>
            </div>
            
            <div className="bg-gray-100 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-green-500 to-blue-500 rounded-full h-3 transition-all duration-500"
                style={{ width: `${Math.min(packingResult.weightUtilization * 100, 100)}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Axle Load Distribution */}
      <div className="space-y-3">
        <SectionHeader
          icon={Truck}
          title="Axle Load Distribution"
          section="axle"
        />
        
        {expandedSections.has('axle') && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-orange-50 rounded-lg">
                <div className="text-sm text-orange-700 mb-1">Front Axle</div>
                <div className="text-xl font-bold text-orange-900">
                  {packingResult.axleLoads.frontAxle.toFixed(0)} kg
                </div>
                <div className="text-sm text-orange-600">
                  {packingResult.axleLoads.frontPercentage}% of total weight
                </div>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="text-sm text-purple-700 mb-1">Rear Axle</div>
                <div className="text-xl font-bold text-purple-900">
                  {packingResult.axleLoads.rearAxle.toFixed(0)} kg
                </div>
                <div className="text-sm text-purple-600">
                  {packingResult.axleLoads.rearPercentage}% of total weight
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="flex">
                <div
                  className="bg-orange-500 h-4 rounded-l-lg"
                  style={{ width: `${packingResult.axleLoads.frontPercentage}%` }}
                ></div>
                <div
                  className="bg-purple-500 h-4 rounded-r-lg"
                  style={{ width: `${packingResult.axleLoads.rearPercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between mt-2 text-sm text-gray-600">
                <span>Front</span>
                <span>Rear</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Stability Score */}
      <div className="space-y-3">
        <SectionHeader
          icon={Activity}
          title="Stability Analysis"
          section="stability"
          badge={`${packingResult.stability.score}/100`}
        />
        
        {expandedSections.has('stability') && (
          <div className="space-y-4">
            <div className="flex items-center justify-center">
              <div className="relative w-24 h-24">
                <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-gray-200"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - packingResult.stability.score / 100)}`}
                    className={`transition-all duration-500 ${
                      packingResult.stability.score >= 80 ? 'text-green-500' :
                      packingResult.stability.score >= 60 ? 'text-yellow-500' : 'text-red-500'
                    }`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-lg font-bold text-gray-800">
                      {packingResult.stability.score}
                    </div>
                    <div className="text-xs text-gray-600">Score</div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <h4 className="font-medium text-gray-800">Center of Gravity</h4>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="text-center p-2 bg-gray-50 rounded">
                  <div className="font-medium">X: {packingResult.centerOfGravity.x.toFixed(1)}cm</div>
                  <div className="text-gray-600">{packingResult.centerOfGravity.xPercentage.toFixed(1)}%</div>
                </div>
                <div className="text-center p-2 bg-gray-50 rounded">
                  <div className="font-medium">Y: {packingResult.centerOfGravity.y.toFixed(1)}cm</div>
                  <div className="text-gray-600">{packingResult.centerOfGravity.yPercentage.toFixed(1)}%</div>
                </div>
                <div className="text-center p-2 bg-gray-50 rounded">
                  <div className="font-medium">Z: {packingResult.centerOfGravity.z.toFixed(1)}cm</div>
                  <div className="text-gray-600">{packingResult.centerOfGravity.zPercentage.toFixed(1)}%</div>
                </div>
              </div>
            </div>
            
            {packingResult.stability.recommendations.length > 0 && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Recommendations:</h4>
                <ul className="space-y-1">
                  {packingResult.stability.recommendations.map((rec, index) => (
                    <li key={index} className="text-sm text-blue-800 flex items-start gap-2">
                      <Target className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Loading Meter */}
      <div className="space-y-3">
        <SectionHeader
          icon={TrendingUp}
          title="Loading Meter (LDM)"
          section="ldm"
          badge={`${packingResult.loadingMeter.percentage.toFixed(1)}%`}
        />
        
        {expandedSections.has('ldm') && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="text-lg font-semibold text-green-800">
                  {packingResult.loadingMeter.used.toFixed(2)}m
                </div>
                <div className="text-sm text-green-600">Used Length</div>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-semibold text-gray-800">
                  {packingResult.loadingMeter.remaining.toFixed(2)}m
                </div>
                <div className="text-sm text-gray-600">Remaining</div>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-lg font-semibold text-blue-800">
                  {packingResult.loadingMeter.total.toFixed(2)}m
                </div>
                <div className="text-sm text-blue-600">Total Length</div>
              </div>
            </div>
            
            <div className="bg-gray-200 rounded-full h-3">
              <div
                className="bg-green-500 rounded-full h-3 transition-all duration-500"
                style={{ width: `${Math.min(packingResult.loadingMeter.percentage, 100)}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Optimization Suggestions */}
      {packingResult.suggestions.length > 0 && (
        <div className="space-y-3">
          <SectionHeader
            icon={AlertTriangle}
            title="Optimization Suggestions"
            section="suggestions"
            badge={packingResult.suggestions.length}
          />
          
          {expandedSections.has('suggestions') && (
            <div className="space-y-3">
              {packingResult.suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-l-4 ${
                    suggestion.severity === 'high' ? 'bg-red-50 border-red-500' :
                    suggestion.severity === 'medium' ? 'bg-yellow-50 border-yellow-500' :
                    'bg-blue-50 border-blue-500'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className={`h-5 w-5 mt-0.5 ${
                      suggestion.severity === 'high' ? 'text-red-600' :
                      suggestion.severity === 'medium' ? 'text-yellow-600' :
                      'text-blue-600'
                    }`} />
                    <div>
                      <div className={`font-medium ${
                        suggestion.severity === 'high' ? 'text-red-900' :
                        suggestion.severity === 'medium' ? 'text-yellow-900' :
                        'text-blue-900'
                      }`}>
                        {suggestion.type.charAt(0).toUpperCase() + suggestion.type.slice(1)} Optimization
                      </div>
                      <div className={`text-sm mt-1 ${
                        suggestion.severity === 'high' ? 'text-red-700' :
                        suggestion.severity === 'medium' ? 'text-yellow-700' :
                        'text-blue-700'
                      }`}>
                        {suggestion.message}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResultsDisplay;
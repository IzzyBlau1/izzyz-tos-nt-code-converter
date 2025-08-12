'use client';

import { useState } from 'react';
import { Button } from './Button';
import { RotateCcw, Settings } from 'lucide-react';

interface Modifications {
  period: number;
  showSignal: boolean;
  showHistogram: boolean;
  colorScheme: string;
}

interface ModificationPanelProps {
  modifications: Modifications;
  onChange: (modifications: Modifications) => void;
  onReset: () => void;
}

export function ModificationPanel({ 
  modifications, 
  onChange, 
  onReset 
}: ModificationPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handlePeriodChange = (value: number) => {
    onChange({ ...modifications, period: value });
  };

  const handleToggleSignal = () => {
    onChange({ ...modifications, showSignal: !modifications.showSignal });
  };

  const handleToggleHistogram = () => {
    onChange({ ...modifications, showHistogram: !modifications.showHistogram });
  };

  const handleColorSchemeChange = (scheme: string) => {
    onChange({ ...modifications, colorScheme: scheme });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-gray-500" />
            <h3 className="text-lg font-medium text-gray-900">
              Customize Your Script
            </h3>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              onClick={onReset}
              variant="outline"
              size="sm"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Reset
            </Button>
            <Button
              onClick={() => setIsExpanded(!isExpanded)}
              variant="outline"
              size="sm"
            >
              {isExpanded ? 'Hide' : 'Show'} Options
            </Button>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 py-4 space-y-6">
          {/* Period Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">
                Period Length
              </label>
              <span className="text-sm text-gray-500">
                {modifications.period}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={modifications.period}
              onChange={(e) => handlePeriodChange(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>1</span>
              <span>25</span>
              <span>50</span>
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">
                Show Signal Line
              </label>
              <button
                onClick={handleToggleSignal}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  modifications.showSignal ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    modifications.showSignal ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">
                Show Histogram
              </label>
              <button
                onClick={handleToggleHistogram}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  modifications.showHistogram ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    modifications.showHistogram ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Color Scheme */}
          <div>
            <label className="text-sm font-medium text-gray-700 mb-2 block">
              Color Scheme
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['default', 'dark', 'light'].map((scheme) => (
                <button
                  key={scheme}
                  onClick={() => handleColorSchemeChange(scheme)}
                  className={`px-3 py-2 text-sm rounded-md border transition-colors ${
                    modifications.colorScheme === scheme
                      ? 'bg-blue-50 border-blue-200 text-blue-700'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {scheme.charAt(0).toUpperCase() + scheme.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


import React from 'react';
import { motion } from 'framer-motion';

const ColorPicker = ({ colors, onColorsChange }) => {
  const colorOptions = [
    { name: 'Violet', primary: '#8b5cf6', secondary: '#06b6d4', accent: '#f59e0b' },
    { name: 'Blue', primary: '#3b82f6', secondary: '#10b981', accent: '#f59e0b' },
    { name: 'Green', primary: '#10b981', secondary: '#3b82f6', accent: '#f59e0b' },
    { name: 'Pink', primary: '#ec4899', secondary: '#06b6d4', accent: '#f59e0b' },
    { name: 'Orange', primary: '#f97316', secondary: '#8b5cf6', accent: '#06b6d4' },
    { name: 'Red', primary: '#ef4444', secondary: '#10b981', accent: '#f59e0b' },
  ];

  const handleColorChange = (colorSet) => {
    onColorsChange(colorSet);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {colorOptions.map((colorSet, index) => (
          <motion.div
            key={colorSet.name}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
              colors.primary === colorSet.primary
                ? 'border-gray-400 bg-gray-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
            onClick={() => handleColorChange(colorSet)}
          >
            <div className="flex space-x-2 mb-2">
              <div 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: colorSet.primary }}
              />
              <div 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: colorSet.secondary }}
              />
              <div 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: colorSet.accent }}
              />
            </div>
            <p className="text-xs font-medium text-gray-700">{colorSet.name}</p>
          </motion.div>
        ))}
      </div>

      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Primary Color</label>
          <input
            type="color"
            value={colors.primary}
            onChange={(e) => onColorsChange({ ...colors, primary: e.target.value })}
            className="w-full h-10 rounded-lg border border-gray-300 cursor-pointer"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Secondary Color</label>
          <input
            type="color"
            value={colors.secondary}
            onChange={(e) => onColorsChange({ ...colors, secondary: e.target.value })}
            className="w-full h-10 rounded-lg border border-gray-300 cursor-pointer"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">Accent Color</label>
          <input
            type="color"
            value={colors.accent}
            onChange={(e) => onColorsChange({ ...colors, accent: e.target.value })}
            className="w-full h-10 rounded-lg border border-gray-300 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;
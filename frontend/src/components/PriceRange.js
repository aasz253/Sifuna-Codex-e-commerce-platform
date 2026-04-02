import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setPriceRange, selectFilters } from '../store/productsSlice';

const PriceRange = ({ onPriceChange }) => {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  
  const [minPrice, setMinPrice] = useState(filters.minPrice || '');
  const [maxPrice, setMaxPrice] = useState(filters.maxPrice || '');

  useEffect(() => {
    setMinPrice(filters.minPrice || '');
    setMaxPrice(filters.maxPrice || '');
  }, [filters.minPrice, filters.maxPrice]);

  const handleApply = () => {
    const min = minPrice ? parseFloat(minPrice) : null;
    const max = maxPrice ? parseFloat(maxPrice) : null;
    
    if (onPriceChange) {
      onPriceChange({ minPrice: min, maxPrice: max });
    } else {
      dispatch(setPriceRange({ minPrice: min, maxPrice: max }));
    }
  };

  const handleClear = () => {
    setMinPrice('');
    setMaxPrice('');
    
    if (onPriceChange) {
      onPriceChange({ minPrice: null, maxPrice: null });
    } else {
      dispatch(setPriceRange({ minPrice: null, maxPrice: null }));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleApply();
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Range</h3>
      
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label className="text-sm text-gray-600">Min</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="0"
                min="0"
                className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
          
          <span className="text-gray-400 mt-5">-</span>
          
          <div className="flex-1">
            <label className="text-sm text-gray-600">Max</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Any"
                min="0"
                className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleApply}
            className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            Apply
          </button>
          {(minPrice || maxPrice || filters.minPrice || filters.maxPrice) && (
            <button
              onClick={handleClear}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Quick Price Ranges */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-sm text-gray-600 mb-2">Quick Select:</p>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Under $25', min: 0, max: 25 },
            { label: '$25 - $50', min: 25, max: 50 },
            { label: '$50 - $100', min: 50, max: 100 },
            { label: '$100 - $200', min: 100, max: 200 },
            { label: 'Over $200', min: 200, max: null },
          ].map((range) => (
            <button
              key={range.label}
              onClick={() => {
                setMinPrice(range.min.toString());
                setMaxPrice(range.max ? range.max.toString() : '');
                if (onPriceChange) {
                  onPriceChange({ minPrice: range.min, maxPrice: range.max });
                } else {
                  dispatch(setPriceRange({ minPrice: range.min, maxPrice: range.max }));
                }
              }}
              className={`px-3 py-1 text-sm rounded-full transition-colors ${
                filters.minPrice === range.min && filters.maxPrice === range.max
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PriceRange;

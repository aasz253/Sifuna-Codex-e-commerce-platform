import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setCategory, selectFilters } from '../store/productsSlice';
import { Filter, X } from 'lucide-react';

const categories = [
  { id: 'Electronics', name: 'Electronics', icon: '📱' },
  { id: 'Clothing', name: 'Clothing', icon: '👕' },
  { id: 'Books', name: 'Books', icon: '📚' },
  { id: 'Home & Garden', name: 'Home & Garden', icon: '🏠' },
  { id: 'Sports', name: 'Sports', icon: '⚽' },
];

const CategoryFilter = ({ variant = 'sidebar', onCategoryChange }) => {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);

  const handleCategoryClick = (categoryId) => {
    const newCategory = filters.category === categoryId ? null : categoryId;
    
    if (onCategoryChange) {
      onCategoryChange(newCategory);
    } else {
      dispatch(setCategory(newCategory));
    }
  };

  if (variant === 'dropdown') {
    return (
      <div className="relative">
        <select
          value={filters.category || ''}
          onChange={(e) => handleCategoryClick(e.target.value || null)}
          className="appearance-none w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.icon} {category.name}
            </option>
          ))}
        </select>
        <Filter className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
      </div>
    );
  }

  if (variant === 'tags') {
    return (
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => handleCategoryClick(null)}
          className={`px-3 py-1 rounded-full text-sm transition-colors ${
            !filters.category
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => handleCategoryClick(category.id)}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              filters.category === category.id
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category.icon} {category.name}
          </button>
        ))}
      </div>
    );
  }

  // Default sidebar variant
  return (
    <div className="bg-white rounded-lg shadow-sm p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Categories</h3>
        {filters.category && (
          <button
            onClick={() => handleCategoryClick(null)}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center"
          >
            <X className="w-4 h-4 mr-1" />
            Clear
          </button>
        )}
      </div>

      <ul className="space-y-1">
        <li>
          <button
            onClick={() => handleCategoryClick(null)}
            className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
              !filters.category
                ? 'bg-primary-100 text-primary-700'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            All Categories
          </button>
        </li>
        {categories.map((category) => (
          <li key={category.id}>
            <button
              onClick={() => handleCategoryClick(category.id)}
              className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center ${
                filters.category === category.id
                  ? 'bg-primary-100 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span className="mr-2">{category.icon}</span>
              {category.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CategoryFilter;

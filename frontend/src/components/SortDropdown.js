import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSortBy, setSortOrder, selectFilters } from '../store/productsSlice';
import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

const sortOptions = [
  { value: 'created_at', label: 'Newest' },
  { value: 'price', label: 'Price' },
  { value: 'name', label: 'Name' },
  { value: 'stock', label: 'Stock' },
];

const SortDropdown = ({ onSortChange }) => {
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);

  const handleSortChange = (e) => {
    const newSortBy = e.target.value;
    
    if (onSortChange) {
      onSortChange({ sortBy: newSortBy, sortOrder: filters.sortOrder });
    } else {
      dispatch(setSortBy(newSortBy));
    }
  };

  const toggleSortOrder = () => {
    const newOrder = filters.sortOrder === 'asc' ? 'desc' : 'asc';
    
    if (onSortChange) {
      onSortChange({ sortBy: filters.sortBy, sortOrder: newOrder });
    } else {
      dispatch(setSortOrder(newOrder));
    }
  };

  return (
    <div className="flex items-center gap-2">
      <label className="text-sm text-gray-600">Sort by:</label>
      
      <select
        value={filters.sortBy}
        onChange={handleSortChange}
        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
      >
        {sortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      
      <button
        onClick={toggleSortOrder}
        className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        title={filters.sortOrder === 'asc' ? 'Ascending' : 'Descending'}
      >
        {filters.sortOrder === 'asc' ? (
          <ArrowUp className="w-5 h-5 text-gray-600" />
        ) : (
          <ArrowDown className="w-5 h-5 text-gray-600" />
        )}
      </button>
    </div>
  );
};

export default SortDropdown;

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  selectedProduct: null,
  filters: {
    category: null,
    search: '',
    minPrice: null,
    maxPrice: null,
    sortBy: 'created_at',
    sortOrder: 'desc',
  },
  pagination: {
    page: 1,
    limit: 20,
  },
  loading: false,
  error: null,
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSelectedProduct: (state, action) => {
      state.selectedProduct = action.payload;
    },

    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
    },

    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      // Reset to page 1 when filters change
      state.pagination.page = 1;
    },

    clearFilters: (state) => {
      state.filters = initialState.filters;
      state.pagination.page = 1;
    },

    setPage: (state, action) => {
      state.pagination.page = action.payload;
    },

    setLimit: (state, action) => {
      state.pagination.limit = action.payload;
      state.pagination.page = 1;
    },

    setSortBy: (state, action) => {
      state.filters.sortBy = action.payload;
    },

    setSortOrder: (state, action) => {
      state.filters.sortOrder = action.payload;
    },

    setSearch: (state, action) => {
      state.filters.search = action.payload;
      state.pagination.page = 1;
    },

    setCategory: (state, action) => {
      state.filters.category = action.payload;
      state.pagination.page = 1;
    },

    setPriceRange: (state, action) => {
      const { minPrice, maxPrice } = action.payload;
      state.filters.minPrice = minPrice;
      state.filters.maxPrice = maxPrice;
      state.pagination.page = 1;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },

    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setSelectedProduct,
  clearSelectedProduct,
  setFilters,
  clearFilters,
  setPage,
  setLimit,
  setSortBy,
  setSortOrder,
  setSearch,
  setCategory,
  setPriceRange,
  setLoading,
  setError,
  clearError,
} = productsSlice.actions;

// Selectors
export const selectSelectedProduct = (state) => state.products.selectedProduct;
export const selectFilters = (state) => state.products.filters;
export const selectPagination = (state) => state.products.pagination;
export const selectProductsLoading = (state) => state.products.loading;
export const selectProductsError = (state) => state.products.error;

export default productsSlice.reducer;

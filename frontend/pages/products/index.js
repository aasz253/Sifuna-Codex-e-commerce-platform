import React, { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSelector, useDispatch } from 'react-redux';
import { useGetProductsQuery } from '../../src/services/api';
import { 
  Header, 
  ProductCard, 
  CategoryFilter, 
  PriceRange, 
  SortDropdown, 
  Pagination,
  ProductListSkeleton,
  EmptyState
} from '../../src/components';
import { selectFilters, selectPagination, setSearch } from '../../src/store/productsSlice';
import { ShoppingBag } from 'lucide-react';

const ProductsPage = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const filters = useSelector(selectFilters);
  const pagination = useSelector(selectPagination);

  // Get search query from URL
  const { search: urlSearch } = router.query;

  // Sync URL search with Redux
  useEffect(() => {
    if (urlSearch && urlSearch !== filters.search) {
      dispatch(setSearch(urlSearch));
    }
  }, [urlSearch, dispatch]);

  // Build query params
  const queryParams = {
    page: pagination.page,
    limit: pagination.limit,
    ...(filters.search && { search: filters.search }),
    ...(filters.category && { category: filters.category }),
    ...(filters.minPrice && { min_price: filters.minPrice }),
    ...(filters.maxPrice && { max_price: filters.maxPrice }),
    sort_by: filters.sortBy,
    sort_order: filters.sortOrder,
  };

  const { data, isLoading, error } = useGetProductsQuery(queryParams);

  const products = data?.products || [];
  const paginationData = data?.pagination || { total: 0, pages: 1 };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          {filters.search && (
            <p className="text-gray-600 mt-2">
              Showing results for "{filters.search}"
            </p>
          )}
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 flex-shrink-0">
            <div className="sticky top-24 space-y-6">
              <CategoryFilter variant="sidebar" />
              <PriceRange />
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="bg-white rounded-lg shadow-sm p-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="text-gray-600">
                  {isLoading ? 'Loading...' : `${paginationData.total} products`}
                </span>
              </div>
              
              <div className="flex items-center gap-4">
                {/* Mobile Category Filter */}
                <div className="lg:hidden">
                  <CategoryFilter variant="dropdown" />
                </div>
                
                <SortDropdown />
              </div>
            </div>

            {/* Mobile Category Tags */}
            <div className="lg:hidden mb-6">
              <CategoryFilter variant="tags" />
            </div>

            {/* Products Grid */}
            {isLoading ? (
              <ProductListSkeleton count={8} />
            ) : error ? (
              <div className="text-center py-12">
                <p className="text-red-600">Error loading products. Please try again.</p>
              </div>
            ) : products.length === 0 ? (
              <EmptyState
                title="No products found"
                message="Try adjusting your filters or search terms."
                icon={ShoppingBag}
              />
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard key={product.product_id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                <Pagination
                  totalItems={paginationData.total}
                  itemsPerPage={pagination.limit}
                  currentPage={pagination.page}
                />
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProductsPage;

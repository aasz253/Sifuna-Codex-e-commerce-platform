import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
    headers: {
      'Content-Type': 'application/json',
    },
  }),
  tagTypes: ['Products', 'Auth', 'Orders'],
  endpoints: (builder) => ({
    // Auth endpoints
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Auth'],
    }),

    register: builder.mutation({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
      invalidatesTags: ['Auth'],
    }),

    getProfile: builder.query({
      query: () => ({
        url: '/auth/profile',
        method: 'GET',
      }),
      providesTags: ['Auth'],
    }),

    // Product endpoints
    getProducts: builder.query({
      query: (params) => ({
        url: '/products',
        method: 'GET',
        params,
      }),
      providesTags: (result, error, params) => [
        { type: 'Products', id: 'LIST' },
      ],
    }),

    getProduct: builder.query({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'GET',
      }),
      providesTags: (result, error, id) => [{ type: 'Products', id }],
    }),

    createProduct: builder.mutation({
      query: (product) => ({
        url: '/products',
        method: 'POST',
        body: product,
      }),
      invalidatesTags: ['Products'],
    }),

    updateProduct: builder.mutation({
      query: (product) => ({
        url: `/products/${product.product_id}`,
        method: 'PUT',
        body: product,
      }),
      invalidatesTags: (result, error, product) => [{ type: 'Products', id: product.product_id }],
    }),

    deleteProduct: builder.mutation({
      query: (id) => ({
        url: `/products/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Products', id }],
    }),

    // Recommendation endpoints
    getRecommendations: builder.query({
      query: (params) => ({
        baseUrl: process.env.NEXT_PUBLIC_RECOMMENDATION_API_URL || 'http://localhost:3003',
        url: '/recommendations/personalized',
        method: 'GET',
        params,
      }),
    }),

    getPopularRecommendations: builder.query({
      query: (params) => ({
        baseUrl: process.env.NEXT_PUBLIC_RECOMMENDATION_API_URL || 'http://localhost:3003',
        url: '/recommendations/popular',
        method: 'GET',
        params,
      }),
    }),

    trackBehavior: builder.mutation({
      query: (data) => ({
        baseUrl: process.env.NEXT_PUBLIC_RECOMMENDATION_API_URL || 'http://localhost:3003',
        url: '/recommendations/track',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

// Export auto-generated hooks
export const {
  useLoginMutation,
  useRegisterMutation,
  useGetProfileQuery,
  useGetProductsQuery,
  useGetProductQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useGetRecommendationsQuery,
  useGetPopularRecommendationsQuery,
  useTrackBehaviorMutation,
} = api;
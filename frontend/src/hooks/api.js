import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { 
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
  useTrackBehaviorMutation
} from '../services/api';
import { toast } from 'react-hot-toast';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const dispatch = useDispatch();
  
  const [loginMutation] = useLoginMutation();
  const [registerMutation] = useRegisterMutation();

  const handleLogin = async (credentials) => {
    setLoading(true);
    setError(null);

    try {
      const response = await loginMutation(credentials).unwrap();
      toast.success('Login successful!');
      // Store token in localStorage
      if (response.token) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
      }
      return response;
    } catch (err) {
      const errorMessage = err.data?.error || 'Login failed';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (userData) => {
    setLoading(true);
    setError(null);

    try {
      const response = await registerMutation(userData).unwrap();
      toast.success('Registration successful!');
      // Store token in localStorage
      if (response.token) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
      }
      return response;
    } catch (err) {
      const errorMessage = err.data?.error || 'Registration failed';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully!');
  };

  const getUser = () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  };

  const getToken = () => {
    return localStorage.getItem('token');
  };

  const isAuthenticated = () => {
    return !!getToken();
  };

  return {
    loading,
    error,
    handleLogin,
    handleRegister,
    logout,
    getUser,
    getToken,
    isAuthenticated,
  };
};

export const useProducts = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [createProductMutation] = useCreateProductMutation();
  const [updateProductMutation] = useUpdateProductMutation();
  const [deleteProductMutation] = useDeleteProductMutation();

  const createProductAction = async (product) => {
    setLoading(true);
    setError(null);

    try {
      const response = await createProductMutation(product).unwrap();
      toast.success('Product created successfully!');
      return response.product;
    } catch (err) {
      const errorMessage = err.data?.error || 'Failed to create product';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateProductAction = async (product) => {
    setLoading(true);
    setError(null);

    try {
      const response = await updateProductMutation(product).unwrap();
      toast.success('Product updated successfully!');
      return response.product;
    } catch (err) {
      const errorMessage = err.data?.error || 'Failed to update product';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteProductAction = async (id) => {
    setLoading(true);
    setError(null);

    try {
      await deleteProductMutation(id).unwrap();
      toast.success('Product deleted successfully!');
      return { success: true };
    } catch (err) {
      const errorMessage = err.data?.error || 'Failed to delete product';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createProductAction,
    updateProductAction,
    deleteProductAction,
  };
};

export const useRecommendations = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [trackBehaviorMutation] = useTrackBehaviorMutation();

  const trackUserBehavior = async (data) => {
    setLoading(true);
    setError(null);

    try {
      await trackBehaviorMutation(data).unwrap();
      toast.success('Behavior tracked successfully!');
      return { success: true };
    } catch (err) {
      const errorMessage = err.data?.error || 'Failed to track behavior';
      setError(errorMessage);
      toast.error(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    trackUserBehavior,
  };
};

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  total: 0,
  itemCount: 0,
};

const calculateTotals = (items) => {
  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { total, itemCount };
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { product_id, name, price, image_url, quantity = 1 } = action.payload;
      const existingItem = state.items.find(item => item.product_id === product_id);

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({
          product_id,
          name,
          price,
          image_url,
          quantity,
        });
      }

      const { total, itemCount } = calculateTotals(state.items);
      state.total = total;
      state.itemCount = itemCount;
    },

    removeFromCart: (state, action) => {
      const product_id = action.payload;
      state.items = state.items.filter(item => item.product_id !== product_id);

      const { total, itemCount } = calculateTotals(state.items);
      state.total = total;
      state.itemCount = itemCount;
    },

    updateQuantity: (state, action) => {
      const { product_id, quantity } = action.payload;
      const item = state.items.find(item => item.product_id === product_id);

      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter(i => i.product_id !== product_id);
        } else {
          item.quantity = quantity;
        }
      }

      const { total, itemCount } = calculateTotals(state.items);
      state.total = total;
      state.itemCount = itemCount;
    },

    clearCart: (state) => {
      state.items = [];
      state.total = 0;
      state.itemCount = 0;
    },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;

// Selectors
export const selectCartItems = (state) => state.cart.items;
export const selectCartTotal = (state) => state.cart.total;
export const selectCartItemCount = (state) => state.cart.itemCount;
export const selectIsInCart = (product_id) => (state) => 
  state.cart.items.some(item => item.product_id === product_id);

export default cartSlice.reducer;

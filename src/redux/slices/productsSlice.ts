import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { InitialState, Product, CartItem } from "../../types/productsType";

const initialState: InitialState = {
  products: [],
  cart: [],
};

const productSlice = createSlice({
  name: "productsSlice",
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
    },
    setCart: (state, action: PayloadAction<CartItem>) => {
      state.cart = [...state.cart, action.payload];
    },
    removeCartItem: (state, action: PayloadAction<string>) => {
      state.cart = state.cart.filter((item) => item.docId !== action.payload);
    },
    clearCart: (state) => {
      state.cart = [];
    },
  },
});

export const { setProducts, setCart, removeCartItem, clearCart } = productSlice.actions;
export default productSlice.reducer;

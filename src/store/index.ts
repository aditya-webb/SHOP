import { configureStore, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { AuthState, CartItem, UserProfile } from "../types.js";

// Safe localStorage checks
const initialToken = typeof window !== "undefined" ? localStorage.getItem("shopsphere_token") : null;
const initialUserJson = typeof window !== "undefined" ? localStorage.getItem("shopsphere_user") : null;
let parsedUser: UserProfile | null = null;
if (initialUserJson) {
  try {
    parsedUser = JSON.parse(initialUserJson);
  } catch {
    parsedUser = null;
  }
}

const initialCartItemsJson = typeof window !== "undefined" ? localStorage.getItem("shopsphere_cart") : null;
let parsedCart: CartItem[] = [];
if (initialCartItemsJson) {
  try {
    parsedCart = JSON.parse(initialCartItemsJson);
  } catch {
    parsedCart = [];
  }
}

const initialAuth: AuthState = {
  token: initialToken,
  user: parsedUser,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState: initialAuth,
  reducers: {
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    loginSuccess(state, action: PayloadAction<{ token: string; user: UserProfile }>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.error = null;
      localStorage.setItem("shopsphere_token", action.payload.token);
      localStorage.setItem("shopsphere_user", JSON.stringify(action.payload.user));
    },
    updateProfileSuccess(state, action: PayloadAction<UserProfile>) {
      state.user = action.payload;
      localStorage.setItem("shopsphere_user", JSON.stringify(action.payload));
    },
    updateWishlistSuccess(state, action: PayloadAction<string[]>) {
      if (state.user) {
        state.user.wishlist = action.payload;
        localStorage.setItem("shopsphere_user", JSON.stringify(state.user));
      }
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.error = null;
      localStorage.removeItem("shopsphere_token");
      localStorage.removeItem("shopsphere_user");
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export interface CartState {
  items: CartItem[];
  couponCode: string;
  isCouponApplied: boolean;
}

const initialCart: CartState = {
  items: parsedCart,
  couponCode: "",
  isCouponApplied: false,
};

const cartSlice = createSlice({
  name: "cart",
  initialState: initialCart,
  reducers: {
    addToCart(state, action: PayloadAction<Omit<CartItem, "quantity"> & { quantity?: number }>) {
      const existing = state.items.find((item) => item.productId === action.payload.productId);
      const addedQuantity = action.payload.quantity || 1;

      if (existing) {
        const potentialQty = existing.quantity + addedQuantity;
        if (potentialQty <= action.payload.stock) {
          existing.quantity = potentialQty;
        } else {
          existing.quantity = action.payload.stock; // Cap at max stock
        }
      } else {
        state.items.push({
          productId: action.payload.productId,
          title: action.payload.title,
          price: action.payload.price,
          discount: action.payload.discount,
          image: action.payload.image,
          quantity: Math.min(addedQuantity, action.payload.stock),
          stock: action.payload.stock,
        });
      }
      localStorage.setItem("shopsphere_cart", JSON.stringify(state.items));
    },
    changeQuantity(state, action: PayloadAction<{ productId: string; quantity: number }>) {
      const existing = state.items.find((i) => i.productId === action.payload.productId);
      if (existing) {
        if (action.payload.quantity <= 0) {
          state.items = state.items.filter((i) => i.productId !== action.payload.productId);
        } else if (action.payload.quantity <= existing.stock) {
          existing.quantity = action.payload.quantity;
        } else {
          existing.quantity = existing.stock;
        }
      }
      localStorage.setItem("shopsphere_cart", JSON.stringify(state.items));
    },
    removeFromCart(state, action: PayloadAction<string>) {
      state.items = state.items.filter((i) => i.productId !== action.payload);
      localStorage.setItem("shopsphere_cart", JSON.stringify(state.items));
    },
    applyCoupon(state, action: PayloadAction<string>) {
      const code = action.payload.trim().toUpperCase();
      if (code === "SHOPSPHERENEW") {
        state.couponCode = "SHOPSPHERENEW";
        state.isCouponApplied = true;
      } else {
        state.couponCode = "";
        state.isCouponApplied = false;
      }
    },
    removeCoupon(state) {
      state.couponCode = "";
      state.isCouponApplied = false;
    },
    clearCart(state) {
      state.items = [];
      state.couponCode = "";
      state.isCouponApplied = false;
      localStorage.removeItem("shopsphere_cart");
    },
  },
});

export const {
  setLoading,
  loginSuccess,
  updateProfileSuccess,
  updateWishlistSuccess,
  logout,
  setError,
} = authSlice.actions;

export const {
  addToCart,
  changeQuantity,
  removeFromCart,
  applyCoupon,
  removeCoupon,
  clearCart,
} = cartSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    cart: cartSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

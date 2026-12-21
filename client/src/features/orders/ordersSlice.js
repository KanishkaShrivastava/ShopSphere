import { createSlice } from "@reduxjs/toolkit";

const ORDERS_STORAGE_KEY = "shopsphere_orders";

const loadOrders = () => {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveOrders = (orders) => {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage errors
  }
};

const ordersSlice = createSlice({
  name: "orders",
  initialState: {
    list: loadOrders(),
  },
  reducers: {
    placeOrder: (state, action) => {
      const order = {
        id: `ORD-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: "Confirmed",
        ...action.payload,
      };
      state.list.unshift(order);
      saveOrders(state.list);
    },
  },
});

export const { placeOrder } = ordersSlice.actions;
export const selectOrders = (state) => state.orders.list;

export default ordersSlice.reducer;

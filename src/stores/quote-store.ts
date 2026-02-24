import { create } from "zustand";
import type { CurrencyCode, PackageType } from "@/lib/supabase/types";

export interface QuoteItemDraft {
  id: string;
  item_type: string;
  item_name: string;
  unit_cost: number;
  quantity: number;
  subtotal: number;
}

interface QuoteFormState {
  packageId: string | null;
  packageType: PackageType | null;
  clientName: string;
  clientCompany: string;
  pax: number;
  travelDate: string;
  currency: CurrencyCode;
  customMarginRate: number | null;
  items: QuoteItemDraft[];
  totalCost: number;
  totalPrice: number;
  marginAmount: number;
  marginRate: number;

  setField: (field: string, value: unknown) => void;
  addItem: () => void;
  updateItem: (id: string, field: string, value: unknown) => void;
  removeItem: (id: string) => void;
  setCalculation: (data: {
    total_cost: number;
    total_price: number;
    margin_amount: number;
    margin_rate: number;
    items_subtotals: number[];
  }) => void;
  reset: () => void;
}

let itemCounter = 0;

export const useQuoteStore = create<QuoteFormState>((set, get) => ({
  packageId: null,
  packageType: null,
  clientName: "",
  clientCompany: "",
  pax: 1,
  travelDate: "",
  currency: "KRW",
  customMarginRate: null,
  items: [],
  totalCost: 0,
  totalPrice: 0,
  marginAmount: 0,
  marginRate: 0,

  setField: (field, value) => set({ [field]: value }),

  addItem: () => {
    const id = `item-${++itemCounter}`;
    set((state) => ({
      items: [
        ...state.items,
        { id, item_type: "accommodation", item_name: "", unit_cost: 0, quantity: 1, subtotal: 0 },
      ],
    }));
  },

  updateItem: (id, field, value) => {
    set((state) => ({
      items: state.items.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, [field]: value };
        updated.subtotal = updated.unit_cost * updated.quantity;
        return updated;
      }),
    }));
  },

  removeItem: (id) => {
    set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
  },

  setCalculation: (data) => {
    set((state) => {
      const items = state.items.map((item, i) => ({
        ...item,
        subtotal: data.items_subtotals[i] ?? item.subtotal,
      }));
      return {
        items,
        totalCost: data.total_cost,
        totalPrice: data.total_price,
        marginAmount: data.margin_amount,
        marginRate: data.margin_rate,
      };
    });
  },

  reset: () =>
    set({
      packageId: null,
      packageType: null,
      clientName: "",
      clientCompany: "",
      pax: 1,
      travelDate: "",
      currency: "KRW",
      customMarginRate: null,
      items: [],
      totalCost: 0,
      totalPrice: 0,
      marginAmount: 0,
      marginRate: 0,
    }),
}));

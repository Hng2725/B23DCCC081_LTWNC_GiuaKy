import { create } from 'zustand';
import type { FilterState, CategoryFilter } from '../types';

export const useFilterStore = create<FilterState>((set) => ({
  keyword: '',
  category: 'Tất cả',
  setKeyword: (keyword) => set({ keyword }),
  setCategory: (category: CategoryFilter) => set({ category }),
  reset: () => set({ keyword: '', category: 'Tất cả' }),
}));

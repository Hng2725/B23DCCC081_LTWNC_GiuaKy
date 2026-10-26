export type BookCategory = 'CNTT' | 'Kinh tế' | 'Ngoại ngữ';

export interface Book {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  year: number;
  availableCopies: number;
  totalCopies: number;
  coverColor: string;
}

export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function isApiSuccess<T>(res: ApiResponse<T>): res is { ok: true; data: T } {
  return res.ok === true;
}

export function isApiError<T>(res: ApiResponse<T>): res is { ok: false; error: string } {
  return res.ok === false;
}

export type BookSummary = Pick<Book, 'id' | 'title' | 'author' | 'category'>;
export type BookUpdate = Partial<Pick<Book, 'availableCopies'>>;

export type LoadingStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export type CategoryFilter = 'Tất cả' | BookCategory;

export interface FilterState {
  keyword: string;
  category: CategoryFilter;
  setKeyword: (keyword: string) => void;
  setCategory: (category: CategoryFilter) => void;
  reset: () => void;
}

export type ThemeMode = 'light' | 'dark';

export interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
}

export interface BorrowRecord {
  bookId: string;
  borrowedAt: string;
}

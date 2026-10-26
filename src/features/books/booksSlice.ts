import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { Book, BorrowRecord, LoadingStatus } from '../../types';
import { fetchBooks } from '../../api/booksApi';
import { isApiSuccess, isApiError } from '../../types';

export interface BooksState {
  books: Book[];
  borrowedBooks: BorrowRecord[];
  status: LoadingStatus;
  error: string | null;
  borrowLimitWarning: string | null;
}

const initialState: BooksState = {
  books: [],
  borrowedBooks: [],
  status: 'idle',
  error: null,
  borrowLimitWarning: null,
};
export const loadBooks = createAsyncThunk<Book[], void, { rejectValue: string }>(
  'books/loadBooks',
  async (_, { rejectWithValue }) => {
    const response = await fetchBooks();
    if (isApiSuccess(response)) {
      return response.data;
    }
    if (isApiError(response)) {
      return rejectWithValue(response.error);
    }
    return rejectWithValue('Lỗi không xác định');
  }
);

const booksSlice = createSlice({
  name: 'books',
  initialState,
  reducers: {
    borrowBook(state, action: PayloadAction<string>) {
      const bookId = action.payload;
      const book = state.books.find((b) => b.id === bookId);
      if (book && book.availableCopies > 0) {
        book.availableCopies -= 1;
        state.borrowedBooks.push({
          bookId,
          borrowedAt: new Date().toISOString(),
        });
      }
      state.borrowLimitWarning = null;
    },
    returnBook(state, action: PayloadAction<string>) {
      const bookId = action.payload;
      const book = state.books.find((b) => b.id === bookId);
      const idx = state.borrowedBooks.findIndex((r) => r.bookId === bookId);
      if (idx !== -1 && book) {
        book.availableCopies += 1;
        state.borrowedBooks.splice(idx, 1);
      }
      state.borrowLimitWarning = null;
    },
    setBorrowLimitWarning(state, action: PayloadAction<string>) {
      state.borrowLimitWarning = action.payload;
    },
    clearBorrowLimitWarning(state) {
      state.borrowLimitWarning = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadBooks.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loadBooks.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.books = action.payload;
      })
      .addCase(loadBooks.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Đã xảy ra lỗi';
      });
  },
});

export const { borrowBook, returnBook, setBorrowLimitWarning, clearBorrowLimitWarning } =
  booksSlice.actions;

export default booksSlice.reducer;

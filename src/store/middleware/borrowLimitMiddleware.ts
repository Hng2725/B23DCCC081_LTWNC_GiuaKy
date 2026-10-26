import type { Middleware } from '@reduxjs/toolkit';
import type { BooksState } from '../../features/books/booksSlice';

export const MAX_BORROW_LIMIT = 3;

interface BorrowMiddlewareState {
  books: BooksState;
}

export const borrowLimitMiddleware: Middleware<object, BorrowMiddlewareState> =
  (storeAPI) => (next) => (action) => {
    if (
      typeof action === 'object' &&
      action !== null &&
      'type' in action &&
      (action as { type: string }).type === 'books/borrowBook'
    ) {
      const state = storeAPI.getState();
      const borrowedCount = state.books.borrowedBooks.length;

      if (borrowedCount >= MAX_BORROW_LIMIT) {
        next({
          type: 'books/setBorrowLimitWarning',
          payload: `Bạn chỉ được mượn tối đa ${MAX_BORROW_LIMIT} cuốn cùng lúc!`,
        });
        return;
      }
    }
    return next(action);
  };

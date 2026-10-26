import booksReducer, {
  borrowBook,
  returnBook,
  loadBooks,
  setBorrowLimitWarning,
  clearBorrowLimitWarning,
} from '../features/books/booksSlice';
import type { Book, BorrowRecord } from '../types';

const sampleBook: Book = {
  id: 'book-1',
  title: 'Giải thuật và lập trình',
  author: 'Nguyễn Văn A',
  category: 'CNTT',
  year: 2021,
  availableCopies: 3,
  totalCopies: 5,
  coverColor: '#3B82F6',
};

const initialState = {
  books: [sampleBook],
  borrowedBooks: [] as BorrowRecord[],
  status: 'idle' as const,
  error: null,
  borrowLimitWarning: null,
};

describe('booksSlice reducer', () => {
  test('borrowBook: giảm availableCopies và thêm vào borrowedBooks', () => {
    const state = booksReducer(initialState, borrowBook('book-1'));
    expect(state.books[0].availableCopies).toBe(2);
    expect(state.borrowedBooks).toHaveLength(1);
    expect(state.borrowedBooks[0].bookId).toBe('book-1');
  });

  test('returnBook: tăng availableCopies và xóa khỏi borrowedBooks', () => {
    const stateAfterBorrow = booksReducer(initialState, borrowBook('book-1'));
    const stateAfterReturn = booksReducer(stateAfterBorrow, returnBook('book-1'));
    expect(stateAfterReturn.books[0].availableCopies).toBe(3);
    expect(stateAfterReturn.borrowedBooks).toHaveLength(0);
  });

  test('loadBooks.pending: status = loading', () => {
    const state = booksReducer(initialState, { type: loadBooks.pending.type });
    expect(state.status).toBe('loading');
    expect(state.error).toBeNull();
  });

  test('loadBooks.fulfilled: status = succeeded và có dữ liệu sách', () => {
    const books = [sampleBook];
    const state = booksReducer(initialState, {
      type: loadBooks.fulfilled.type,
      payload: books,
    });
    expect(state.status).toBe('succeeded');
    expect(state.books).toEqual(books);
  });

  test('loadBooks.rejected: status = failed với error message', () => {
    const errorMsg = 'Không thể kết nối';
    const state = booksReducer(initialState, {
      type: loadBooks.rejected.type,
      payload: errorMsg,
    });
    expect(state.status).toBe('failed');
    expect(state.error).toBe(errorMsg);
  });

  test('borrowBook: không mượn khi availableCopies = 0', () => {
    const emptyBook: Book = { ...sampleBook, availableCopies: 0 };
    const state = booksReducer(
      { ...initialState, books: [emptyBook] },
      borrowBook('book-1')
    );
    expect(state.books[0].availableCopies).toBe(0);
    expect(state.borrowedBooks).toHaveLength(0);
  });

  test('setBorrowLimitWarning và clearBorrowLimitWarning', () => {
    const warned = booksReducer(initialState, setBorrowLimitWarning('Giới hạn!'));
    expect(warned.borrowLimitWarning).toBe('Giới hạn!');
    const cleared = booksReducer(warned, clearBorrowLimitWarning());
    expect(cleared.borrowLimitWarning).toBeNull();
  });
});

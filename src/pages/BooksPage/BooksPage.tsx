import React, { useState, useCallback, useMemo } from 'react';
import {
  SearchOutlined,
  CloseCircleOutlined,
  CloseOutlined,
  ReadOutlined,
  WarningOutlined,
  ExclamationCircleOutlined,
  FileSearchOutlined,
  ArrowRightOutlined,
  LoadingOutlined,
} from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { borrowBook, returnBook, clearBorrowLimitWarning } from '../../features/books/booksSlice';
import { useFilterStore } from '../../store/filterStore';
import { useDebounce } from '../../hooks/useDebounce';
import BookCard from '../../components/BookCard/BookCard';
import type { CategoryFilter } from '../../types';
import './BooksPage.css';

const CATEGORIES: CategoryFilter[] = ['Tất cả', 'CNTT', 'Kinh tế', 'Ngoại ngữ'];

const BooksPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { books, borrowedBooks, status, error, borrowLimitWarning } = useAppSelector(
    (s) => s.books
  );

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { keyword, category, setKeyword, setCategory } = useFilterStore();
  const debouncedKeyword = useDebounce(keyword, 300);

  const filteredBooks = useMemo(() => {
    const q = debouncedKeyword.toLowerCase().trim();
    return books.filter((book) => {
      const matchKeyword =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q);
      const matchCategory = category === 'Tất cả' || book.category === category;
      return matchKeyword && matchCategory;
    });
  }, [books, debouncedKeyword, category]);

  const borrowedBookIds = useMemo(
    () => new Set(borrowedBooks.map((r) => r.bookId)),
    [borrowedBooks]
  );

  const handleBorrow = useCallback(
    (id: string) => {
      dispatch(borrowBook(id));
    },
    [dispatch]
  );

  const handleReturn = useCallback(
    (id: string) => {
      dispatch(returnBook(id));
    },
    [dispatch]
  );

  const handleDismissWarning = useCallback(() => {
    dispatch(clearBorrowLimitWarning());
  }, [dispatch]);

  if (status === 'loading') {
    return (
      <div className="loading-screen">
        <LoadingOutlined spin style={{ fontSize: 32, color: 'var(--text-muted)' }} />
        <p className="loading-text">Đang tải danh sách sách...</p>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="error-screen">
        <WarningOutlined className="error-icon" />
        <h2>Lỗi tải dữ liệu</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="books-page">
      {borrowLimitWarning && (
        <div className="warning-banner" role="alert">
          <span><ExclamationCircleOutlined style={{ marginRight: 8 }} />{borrowLimitWarning}</span>
          <button className="warning-close" onClick={handleDismissWarning} aria-label="Đóng cảnh báo">
            <CloseOutlined />
          </button>
        </div>
      )}

      {borrowedBooks.length > 0 && (
        <div className="borrow-summary">
          <div className="borrow-summary__info">
            <ReadOutlined className="borrow-summary__icon" />
            <span>Đang mượn <strong>{borrowedBooks.length}/3</strong> cuốn</span>
            <div className="borrow-summary__bar">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className={`borrow-summary__dot ${i < borrowedBooks.length ? 'borrow-summary__dot--active' : ''}`}
                />
              ))}
            </div>
          </div>
          <button
            className="borrow-summary__btn"
            onClick={() => setIsSidebarOpen(true)}
          >
            Xem danh sách mượn <ArrowRightOutlined style={{ marginLeft: 4 }} />
          </button>
        </div>
      )}

      <div className="search-filter-bar">
        <div className="search-wrapper">
          <SearchOutlined className="search-icon" />
          <input
            id="search-input"
            className="search-input"
            type="text"
            placeholder="Tìm theo tên sách hoặc tác giả..."
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          {keyword && (
            <button className="search-clear" onClick={() => setKeyword('')} aria-label="Xóa tìm kiếm">
              <CloseCircleOutlined />
            </button>
          )}
        </div>

        <div className="category-filters" role="group" aria-label="Lọc theo thể loại">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              id={`filter-${cat}`}
              className={`category-btn ${category === cat ? 'category-btn--active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="results-info">
        <span>Hiển thị <strong>{filteredBooks.length}</strong> / {books.length} đầu sách</span>
        {debouncedKeyword && (
          <span className="results-query">cho "{debouncedKeyword}"</span>
        )}
      </div>

      {filteredBooks.length === 0 ? (
        <div className="empty-state">
          <FileSearchOutlined className="empty-icon" />
          <p>Không tìm thấy sách phù hợp</p>
          <button className="btn-reset" onClick={() => { setKeyword(''); setCategory('Tất cả'); }}>
            Xóa bộ lọc
          </button>
        </div>
      ) : (
        <div className="books-grid">
          {filteredBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              isBorrowed={borrowedBookIds.has(book.id)}
              onBorrow={handleBorrow}
              onReturn={handleReturn}
            />
          ))}
        </div>
      )}

      <aside className={`borrowed-sidebar ${isSidebarOpen ? 'borrowed-sidebar--open' : ''}`}>
        <div className="borrowed-sidebar__header">
          <h3><ReadOutlined style={{ marginRight: 8 }} />Sách đang mượn ({borrowedBooks.length}/3)</h3>
          <button
            className="borrowed-sidebar__close"
            onClick={() => setIsSidebarOpen(false)}
            aria-label="Đóng sidebar"
          >
            <CloseOutlined />
          </button>
        </div>

        <div className="borrowed-sidebar__content">
          {borrowedBooks.length === 0 ? (
            <p className="sidebar-empty">Bạn chưa mượn cuốn sách nào.</p>
          ) : (
            borrowedBooks.map((record) => {
              const book = books.find((b) => b.id === record.bookId);
              const borrowedDate = new Date(record.borrowedAt).toLocaleDateString('vi-VN');
              return (
                <div key={record.bookId} className="sidebar-book-card">
                  <div className="sidebar-book-info">
                    <strong className="sidebar-book-title">{book?.title ?? 'Sách'}</strong>
                    <div className="sidebar-book-author">{book?.author} · {book?.category}</div>
                    <div className="sidebar-book-date">Ngày mượn: {borrowedDate}</div>
                  </div>
                  <button
                    className="btn btn--return sidebar-return-btn"
                    onClick={() => handleReturn(record.bookId)}
                  >
                    Trả sách
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {isSidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setIsSidebarOpen(false)}
          role="presentation"
        />
      )}
    </div>
  );
};

export default BooksPage;

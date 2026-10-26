import React, { memo, useCallback } from 'react';
import {
  LaptopOutlined,
  RiseOutlined,
  GlobalOutlined,
  BookOutlined,
  UserOutlined,
  CalendarOutlined,
} from '@ant-design/icons';
import type { Book } from '../../types';
import './BookCard.css';

interface BookCardProps {
  book: Book;
  isBorrowed: boolean;
  onBorrow: (id: string) => void;
  onReturn: (id: string) => void;
}

const renderCategoryIcon = (category: string) => {
  switch (category) {
    case 'CNTT':
      return <LaptopOutlined />;
    case 'Kinh tế':
      return <RiseOutlined />;
    case 'Ngoại ngữ':
      return <GlobalOutlined />;
    default:
      return <BookOutlined />;
  }
};

const BookCard: React.FC<BookCardProps> = memo(({ book, isBorrowed, onBorrow, onReturn }) => {
  const handleBorrow = useCallback(() => {
    onBorrow(book.id);
  }, [book.id, onBorrow]);

  const handleReturn = useCallback(() => {
    onReturn(book.id);
  }, [book.id, onReturn]);

  const isOutOfStock = book.availableCopies === 0 && !isBorrowed;

  return (
    <article className={`book-card ${isBorrowed ? 'book-card--borrowed' : ''} ${isOutOfStock ? 'book-card--empty' : ''}`} data-testid="book-card">
      <div className="book-card__cover" style={{ backgroundColor: book.coverColor }}>
        <span className="book-card__cover-icon">{renderCategoryIcon(book.category)}</span>
        {isBorrowed && <span className="book-card__badge book-card__badge--borrowed">Đang mượn</span>}
        {isOutOfStock && <span className="book-card__badge book-card__badge--empty">Hết sách</span>}
      </div>

      <div className="book-card__body">
        <span className="book-card__category">{book.category}</span>
        <h3 className="book-card__title" title={book.title}>{book.title}</h3>
        <p className="book-card__author">
          <UserOutlined className="book-card__meta-icon" /> {book.author}
        </p>
        <p className="book-card__year">
          <CalendarOutlined className="book-card__meta-icon" /> {book.year}
        </p>

        <div className="book-card__stock">
          <span className="book-card__stock-text">
            Còn lại: <strong>{book.availableCopies}/{book.totalCopies} bản</strong>
          </span>
        </div>

        <div className="book-card__actions">
          {isBorrowed ? (
            <button
              className="btn btn--return"
              onClick={handleReturn}
              data-testid="return-btn"
            >
              Trả sách
            </button>
          ) : (
            <button
              className="btn btn--borrow"
              onClick={handleBorrow}
              disabled={book.availableCopies === 0}
              data-testid="borrow-btn"
            >
              {book.availableCopies === 0 ? 'Hết sách' : 'Mượn sách'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
});

BookCard.displayName = 'BookCard';

export default BookCard;

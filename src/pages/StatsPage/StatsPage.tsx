import React, { useMemo } from 'react';
import {
  BarChartOutlined,
  BookOutlined,
  CheckCircleOutlined,
  ReadOutlined,
  LaptopOutlined,
  RiseOutlined,
  GlobalOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { returnBook } from '../../features/books/booksSlice';
import type { BookCategory } from '../../types';
import './StatsPage.css';

const CATEGORIES: BookCategory[] = ['CNTT', 'Kinh tế', 'Ngoại ngữ'];



const renderCategoryIcon = (category: BookCategory) => {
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

const StatsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { books, borrowedBooks } = useAppSelector((s) => s.books);

  const categoryStats = useMemo(
    () =>
      CATEGORIES.map((cat) => {
        const catBooks = books.filter((b) => b.category === cat);
        const borrowedInCat = borrowedBooks.filter((r) =>
          catBooks.some((b) => b.id === r.bookId)
        );
        const totalCopies = catBooks.reduce((s, b) => s + b.totalCopies, 0);
        const availableCopies = catBooks.reduce((s, b) => s + b.availableCopies, 0);
        return {
          category: cat,
          titleCount: catBooks.length,
          totalCopies,
          availableCopies,
          borrowedCount: borrowedInCat.length,
        };
      }),
    [books, borrowedBooks]
  );

  const totalTitles = books.length;
  const totalBorrowed = borrowedBooks.length;
  const totalAvailable = useMemo(
    () => books.reduce((s, b) => s + b.availableCopies, 0),
    [books]
  );

  const borrowedBookDetails = useMemo(
    () =>
      borrowedBooks.map((r) => {
        const book = books.find((b) => b.id === r.bookId);
        return { ...r, book };
      }),
    [borrowedBooks, books]
  );

  const maxTitles = Math.max(...categoryStats.map((s) => s.titleCount), 1);

  return (
    <div className="stats-page">
      <header className="stats-header">
        <h1 className="stats-title">
          <BarChartOutlined />
          Thống kê thư viện
        </h1>
        <p className="stats-subtitle">Tổng quan về tình trạng sách trong thư viện</p>
      </header>

      <div className="stats-summary">
        <div className="stat-card">
          <div className="stat-card__icon"><BookOutlined /></div>
          <div className="stat-card__value">{totalTitles}</div>
          <div className="stat-card__label">Tổng đầu sách</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon"><CheckCircleOutlined /></div>
          <div className="stat-card__value">{totalAvailable}</div>
          <div className="stat-card__label">Bản sách còn lại</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__icon"><ReadOutlined /></div>
          <div className="stat-card__value">{totalBorrowed}</div>
          <div className="stat-card__label">Sách đang mượn</div>
        </div>
      </div>

      <section className="stats-section">
        <h2 className="stats-section-title">Thống kê theo thể loại</h2>
        <div className="category-stats">
          {categoryStats.map((stat) => (
            <div className="category-stat-card" key={stat.category}>
              <div className="category-stat-card__header">
                <span className="category-stat-card__icon">{renderCategoryIcon(stat.category)}</span>
                <span className="category-stat-card__name">{stat.category}</span>
              </div>
              <div className="category-stat-card__body">
                <div className="category-stat-row">
                  <span>Số đầu sách</span>
                  <strong>{stat.titleCount}</strong>
                </div>
                <div className="category-stat-row">
                  <span>Tổng bản</span>
                  <strong>{stat.totalCopies}</strong>
                </div>
                <div className="category-stat-row">
                  <span>Còn lại</span>
                  <strong>{stat.availableCopies}</strong>
                </div>
                <div className="category-stat-row">
                  <span>Đang mượn</span>
                  <strong>{stat.borrowedCount}</strong>
                </div>

                <div className="category-progress">
                  <div
                    className="category-progress__fill"
                    style={{ width: `${(stat.titleCount / maxTitles) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="stats-section">
        <h2 className="stats-section-title">Sách đang mượn ({totalBorrowed}/3)</h2>
        {borrowedBookDetails.length === 0 ? (
          <div className="stats-empty">
            <InboxOutlined className="stats-empty__icon" />
            <p>Bạn chưa mượn cuốn sách nào</p>
          </div>
        ) : (
          <div className="borrowed-list">
            {borrowedBookDetails.map(({ bookId, borrowedAt, book }) => {
              const borrowedDate = new Date(borrowedAt);
              return (
                <div className="borrowed-item" key={bookId}>
                  <div className="borrowed-item__dot" />
                  <div className="borrowed-item__info">
                    <strong>{book?.title ?? 'Không xác định'}</strong>
                    <span>{book?.author} · {book?.category}</span>
                    <span className="borrowed-date">
                      Mượn lúc: {borrowedDate.toLocaleString('vi-VN')}
                    </span>
                  </div>
                  <button
                    className="btn-return-stat"
                    onClick={() => dispatch(returnBook(bookId))}
                  >
                    Trả sách
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default StatsPage;

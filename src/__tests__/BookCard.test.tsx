import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BookCard from '../components/BookCard/BookCard';
import type { Book } from '../types';

const mockBook: Book = {
  id: 'test-1',
  title: 'Giải thuật và lập trình',
  author: 'Nguyễn Văn A',
  category: 'CNTT',
  year: 2021,
  availableCopies: 3,
  totalCopies: 5,
  coverColor: '#3B82F6',
};

const emptyBook: Book = { ...mockBook, availableCopies: 0 };

describe('BookCard component', () => {
  test('hiển thị đúng tên, tác giả, thể loại, năm, số bản', () => {
    const onBorrow = jest.fn();
    const onReturn = jest.fn();

    render(
      <BookCard
        book={mockBook}
        isBorrowed={false}
        onBorrow={onBorrow}
        onReturn={onReturn}
      />
    );

    expect(screen.getByText('Giải thuật và lập trình')).toBeInTheDocument();
    expect(screen.getByText(/Nguyễn Văn A/)).toBeInTheDocument();
    expect(screen.getByText('CNTT')).toBeInTheDocument();
    expect(screen.getByText(/2021/)).toBeInTheDocument();
    expect(screen.getByText(/3\/5 bản/)).toBeInTheDocument();
  });

  test('click nút Mượn gọi onBorrow với đúng bookId', async () => {
    const onBorrow = jest.fn();
    const onReturn = jest.fn();
    const user = userEvent.setup();

    render(
      <BookCard
        book={mockBook}
        isBorrowed={false}
        onBorrow={onBorrow}
        onReturn={onReturn}
      />
    );

    const borrowBtn = screen.getByTestId('borrow-btn');
    await user.click(borrowBtn);

    expect(onBorrow).toHaveBeenCalledTimes(1);
    expect(onBorrow).toHaveBeenCalledWith('test-1');
  });

  test('nút Mượn bị disabled khi hết sách', () => {
    const onBorrow = jest.fn();
    const onReturn = jest.fn();

    render(
      <BookCard
        book={emptyBook}
        isBorrowed={false}
        onBorrow={onBorrow}
        onReturn={onReturn}
      />
    );

    const borrowBtn = screen.getByTestId('borrow-btn');
    expect(borrowBtn).toBeDisabled();
  });

  test('hiển thị nút Trả khi isBorrowed = true và gọi onReturn đúng', async () => {
    const onBorrow = jest.fn();
    const onReturn = jest.fn();
    const user = userEvent.setup();

    render(
      <BookCard
        book={mockBook}
        isBorrowed={true}
        onBorrow={onBorrow}
        onReturn={onReturn}
      />
    );

    const returnBtn = screen.getByTestId('return-btn');
    expect(returnBtn).toBeInTheDocument();

    await user.click(returnBtn);
    expect(onReturn).toHaveBeenCalledTimes(1);
    expect(onReturn).toHaveBeenCalledWith('test-1');
  });
});

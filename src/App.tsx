import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { LoadingOutlined } from '@ant-design/icons';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar/Navbar';
import BooksPage from './pages/BooksPage/BooksPage';
import { useAppDispatch } from './hooks/useAppStore';
import { loadBooks } from './features/books/booksSlice';

const StatsPage = lazy(() => import('./pages/StatsPage/StatsPage'));

function AppRoutes() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(loadBooks());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <ThemeProvider>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<BooksPage />} />
            <Route
              path="/stats"
              element={
                <Suspense
                  fallback={
                    <div className="page-loading">
                      <LoadingOutlined spin style={{ fontSize: 32, color: 'var(--text-muted)' }} />
                      <p>Đang tải trang thống kê...</p>
                    </div>
                  }
                >
                  <StatsPage />
                </Suspense>
              }
            />
          </Routes>
        </main>
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default function App() {
  return <AppRoutes />;
}

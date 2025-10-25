import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from './pages/LoginPage.jsx';
import DashboardLayout from './layout/DashboardLayout.jsx';
import { AppDataProvider, useAppData } from './context/AppDataContext.jsx';

const AppRoutes = () => {
  const { isAuthenticated } = useAppData();

  return (
    <Routes>
      <Route
        path="/"
        element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
        }
      />
      <Route
        path="/dashboard/*"
        element={
          isAuthenticated ? <DashboardLayout /> : <Navigate to="/" replace />
        }
      />
    </Routes>
  );
};

const App = () => {
  return (
    <AppDataProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppDataProvider>
  );
};

export default App;

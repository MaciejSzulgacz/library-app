import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import { useContext } from 'react';
import AuthContext from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import BookDetailsPage from './pages/BookDetailsPage';

const PrivateRoute = ({ children }) => {
    let { user } = useContext(AuthContext);
    return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
        <AuthProvider>
            <ToastContainer position="top-right" autoClose={3000} />

            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                    path="/"
                    element={
                        <PrivateRoute>
                            <DashboardPage />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/book/:id"
                    element={
                        <PrivateRoute>
                            <BookDetailsPage />
                        </PrivateRoute>
                    }
                />
            </Routes>
        </AuthProvider>
    </Router>
  );
}

export default App;
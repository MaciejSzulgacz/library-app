import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import { useContext } from 'react';
import AuthContext from './context/AuthContext';

const PrivateRoute = ({ children }) => {
    let { user } = useContext(AuthContext);
    return user ? children : <Navigate to="/login" />;
};

const Dashboard = () => {
    let { user, logoutUser } = useContext(AuthContext);
    return (
        <div className="p-10">
            <h1 className="text-3xl font-bold">Witaj, {user.username}!</h1>
            <p className="mt-4">Jesteś zalogowany. Tutaj będzie Twoja biblioteczka.</p>
            <button
                onClick={logoutUser}
                className="mt-6 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
                Wyloguj
            </button>
        </div>
    );
};

function App() {
  return (
    <Router>
        <AuthProvider>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route
                    path="/"
                    element={
                        <PrivateRoute>
                            <Dashboard />
                        </PrivateRoute>
                    }
                />
            </Routes>
        </AuthProvider>
    </Router>
  );
}

export default App;
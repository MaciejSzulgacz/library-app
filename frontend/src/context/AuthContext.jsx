import { createContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';

const AuthContext = createContext();

export default AuthContext;

export const AuthProvider = ({ children }) => {
    const { t } = useTranslation();
    let [user, setUser] = useState(() => localStorage.getItem('access') ? jwtDecode(localStorage.getItem('access')) : null);
    let [authTokens, setAuthTokens] = useState(() => localStorage.getItem('access') ? JSON.parse(localStorage.getItem('tokens')) : null);
    let [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    let loginUser = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('token/', {
                username: e.target.username.value,
                password: e.target.password.value
            });

            if (response.status === 200) {
                setAuthTokens(response.data);
                setUser(jwtDecode(response.data.access));
                localStorage.setItem('tokens', JSON.stringify(response.data));
                localStorage.setItem('access', response.data.access);
                localStorage.setItem('refresh', response.data.refresh);
                toast.success(t('auth.login_success'));
                navigate('/');
            } else {
                toast.error(t('auth.generic_error'));
            }
        } catch (error) {
            if (error.response && error.response.status === 401) {
                toast.error(t('auth.invalid_credentials'));
            } else {
                toast.error(t('auth.server_error'));
            }
        }
    }

    let logoutUser = () => {
        setAuthTokens(null);
        setUser(null);
        localStorage.removeItem('tokens');
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        navigate('/login');
    }

    let contextData = {
        user: user,
        authTokens: authTokens,
        loginUser: loginUser,
        logoutUser: logoutUser,
    }

    useEffect(() => {
        setLoading(false)
    }, [authTokens, loading])

    return (
        <AuthContext.Provider value={contextData}>
            {loading ? null : children}
        </AuthContext.Provider>
    )
}
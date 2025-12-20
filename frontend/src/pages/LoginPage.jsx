import React, { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import AuthContext from '../context/AuthContext';

const LoginPage = () => {
    const { t } = useTranslation();
    const { loginUser } = useContext(AuthContext);

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
                <h1 className="text-2xl font-bold text-center text-gray-900">{t('login.title')}</h1>

                <form onSubmit={loginUser} className="space-y-4">
                    <div>
                        <label className="block mb-1 text-sm font-medium text-gray-700">{t('login.label_username')}</label>
                        <input
                            type="text"
                            name="username"
                            placeholder={t('login.placeholder_username')}
                            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            required
                        />
                    </div>
                    <div>
                        <label className="block mb-1 text-sm font-medium text-gray-700">{t('login.label_password')}</label>
                        <input
                            type="password"
                            name="password"
                            placeholder={t('login.placeholder_password')}
                            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full px-4 py-2 text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition duration-200"
                    >
                        {t('login.button')}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default LoginPage;
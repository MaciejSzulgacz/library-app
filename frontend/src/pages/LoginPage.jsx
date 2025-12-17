import React, { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const LoginPage = () => {
    let { loginUser } = useContext(AuthContext);

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
                <h1 className="text-2xl font-bold text-center text-gray-900">Zaloguj się do Biblioteczki</h1>

                <form onSubmit={loginUser} className="space-y-4">
                    <div>
                        <label className="block mb-1 text-sm font-medium text-gray-700">Login</label>
                        <input
                            type="text"
                            name="username"
                            placeholder="Wpisz login (np. admin)"
                            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block mb-1 text-sm font-medium text-gray-700">Hasło</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Wpisz hasło"
                            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full px-4 py-2 text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition duration-200"
                    >
                        Zaloguj się
                    </button>
                </form>

                <p className="text-sm text-center text-gray-500">
                    Konto testowe: login <strong>admin</strong>, hasło <strong>admin123</strong>
                </p>
            </div>
        </div>
    )
}

export default LoginPage;
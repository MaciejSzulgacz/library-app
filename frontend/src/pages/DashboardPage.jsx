import React, { useState, useEffect, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import api from '../api/axios';
import AuthContext from '../context/AuthContext';
import BookCard from '../components/BookCard';

const DashboardPage = () => {
    const { t } = useTranslation();
    const { logoutUser } = useContext(AuthContext);
    const [books, setBooks] = useState([]);
    const [authorQuery, setAuthorQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [importing, setImporting] = useState(false);

    const fetchBooks = async () => {
        setLoading(true);
        try {
            const response = await api.get('books/');
            setBooks(response.data);
        } catch (error) {
            console.error("Book download error:", error);
            toast.error(t('toasts.fetch_error'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    const handleImport = async (e) => {
        e.preventDefault();
        if (!authorQuery.trim()) return;

        setImporting(true);
        try {
            const response = await api.post('import/', { author: authorQuery });
            toast.success(response.data.message);

            setAuthorQuery('');
            fetchBooks();
        } catch (error) {
            console.error("Import error:", error);
            toast.error(t('toasts.import_error'));
        } finally {
            setImporting(false);
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: t('swal.delete_title'),
            text: t('swal.delete_text'),
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: t('swal.confirm_button'),
            cancelButtonText: t('swal.cancel_button')
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`books/${id}/`);
                setBooks((prevBooks) => prevBooks.filter((item) => item.id !== id));
                toast.info(t('toasts.delete_success'));
            } catch (error) {
                console.error("Deletion error:", error);
                toast.error(t('toasts.delete_error'));
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                            {t('dashboard.title')}
                        </h1>
                        <p className="mt-1 text-gray-500">{t('dashboard.subtitle')}</p>
                    </div>

                    <button
                        onClick={logoutUser}
                        className="px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 hover:text-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                        {t('dashboard.logout')}
                    </button>
                </header>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-10">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">
                        {t('dashboard.add_section_title')}
                    </h2>
                    <form onSubmit={handleImport} className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-grow">
                            <input
                                type="text"
                                value={authorQuery}
                                onChange={(e) => setAuthorQuery(e.target.value)}
                                placeholder={t('dashboard.search_placeholder')}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={importing || !authorQuery.trim()}
                            className={`px-8 py-3 rounded-lg font-medium text-white transition-all shadow-sm ${
                                importing || !authorQuery.trim()
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow'
                            }`}
                        >
                            {importing ? (
                                <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    {t('dashboard.importing_button')}
                                </span>
                            ) : t('dashboard.import_button')}
                        </button>
                    </form>
                    <p className="text-xs text-gray-500 mt-3">
                        {t('dashboard.import_helper')}
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-pulse text-indigo-600 font-semibold">{t('dashboard.loading')}</div>
                    </div>
                ) : (
                    <>
                        {books.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                {books.map((userBook) => (
                                    <BookCard
                                        key={userBook.id}
                                        userBook={userBook}
                                        onDelete={handleDelete}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
                                <span className="text-6xl block mb-4">📚</span>
                                <h3 className="text-xl font-medium text-gray-900">{t('dashboard.empty_title')}</h3>
                                <p className="text-gray-500 mt-2 max-w-md mx-auto">
                                    {t('dashboard.empty_text')}
                                </p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default DashboardPage;
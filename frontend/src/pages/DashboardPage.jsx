import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import BookCard from '../components/BookCard';
import AuthContext from '../context/AuthContext';

const DashboardPage = () => {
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
            console.error("Błąd pobierania książek:", error);
            toast.error("Nie udało się pobrać Twojej biblioteczki.");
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
            console.error("Błąd importu:", error);
            toast.error("Wystąpił błąd podczas importu książek.");
        } finally {
            setImporting(false);
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Czy na pewno?',
            text: "Tej operacji nie można cofnąć.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Tak, usuń!',
            cancelButtonText: 'Anuluj'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`books/${id}/`);
                setBooks((prevBooks) => prevBooks.filter((item) => item.id !== id));
                toast.info("Książka została usunięta.");
            } catch (error) {
                console.error("Błąd usuwania:", error);
                toast.error("Nie udało się usunąć książki.");
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Moja Biblioteczka</h1>
                        <p className="mt-1 text-gray-500">Zarządzaj swoją kolekcją książek.</p>
                    </div>

                    <button
                        onClick={logoutUser}
                        className="px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-lg hover:bg-red-50 hover:text-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                    >
                        Wyloguj się
                    </button>
                </header>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-10">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Dodaj nowe książki</h2>
                    <form onSubmit={handleImport} className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-grow">
                            <input
                                type="text"
                                value={authorQuery}
                                onChange={(e) => setAuthorQuery(e.target.value)}
                                placeholder="Wpisz nazwisko autora (np. Stanisław Lem)..."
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
                                    Pobieranie...
                                </span>
                            ) : 'Importuj'}
                        </button>
                    </form>
                    <p className="text-xs text-gray-500 mt-3">
                        Aplikacja pobierze do 10 najpopularniejszych książek danego autora z Google Books API.
                    </p>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-pulse text-indigo-600 font-semibold">Ładowanie Twojej kolekcji...</div>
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
                                <h3 className="text-xl font-medium text-gray-900">Twoja biblioteczka jest pusta</h3>
                                <p className="text-gray-500 mt-2 max-w-md mx-auto">
                                    Skorzystaj z wyszukiwarki powyżej, aby zaimportować książki swoich ulubionych autorów.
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
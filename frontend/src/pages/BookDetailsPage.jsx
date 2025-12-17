import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { toast } from 'react-toastify';

const BookDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [userBook, setUserBook] = useState(null);
    const [loading, setLoading] = useState(true);

    const handleToggleLike = async () => {
        try {
            const newStatus = !userBook.is_liked;

            const response = await api.patch(`books/${id}/`, {
                is_liked: newStatus
            });

            setUserBook(response.data);

            if (newStatus) {
                toast.success("Dodano do ulubionych! ❤️");
            } else {
                toast.info("Usunięto z ulubionych.");
            }

        } catch (error) {
            console.error("Błąd lajkowania:", error);
            toast.error("Nie udało się zaktualizować statusu.");
        }
    };

    useEffect(() => {
        const fetchBookDetails = async () => {
            try {
                const response = await api.get(`books/${id}/`);
                setUserBook(response.data);
            } catch (error) {
                console.error("Błąd pobierania szczegółów:", error);
                toast.error("Nie udało się pobrać szczegółów książki.");
                navigate('/');
            } finally {
                setLoading(false);
            }
        };

        fetchBookDetails();
    }, [id, navigate]);

    if (loading) {
        return <div className="text-center py-20 text-indigo-600">Ładowanie szczegółów...</div>;
    }

    if (!userBook) return null;

    const { book } = userBook;

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">

                <div className="p-6 border-b border-gray-100">
                    <button
                        onClick={() => navigate('/')}
                        className="text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-2"
                    >
                        &larr; Wróć do listy
                    </button>
                </div>

                <div className="md:flex">
                    <div className="md:w-1/3 bg-gray-100 p-8 flex items-center justify-center">
                        {book.thumbnail_url ? (
                            <img
                                src={book.thumbnail_url}
                                alt={book.title}
                                className="w-48 shadow-xl rounded-md transform transition hover:scale-105 duration-300"
                            />
                        ) : (
                            <div className="w-48 h-64 bg-gray-300 rounded-md flex items-center justify-center text-gray-500">
                                Brak okładki
                            </div>
                        )}
                    </div>

                    <div className="p-8 md:w-2/3">
                        <div className="flex justify-between items-start">
                            <div className="pr-4">
                                <div className="uppercase tracking-wide text-sm text-indigo-500 font-semibold">
                                    {book.authors || "Autor nieznany"}
                                </div>
                                <h1 className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                                    {book.title}
                                </h1>
                            </div>

                            <div className="flex flex-col items-center min-w-[80px]">
                                <button
                                    onClick={handleToggleLike}
                                    className="p-2 rounded-full hover:bg-gray-100 transition-colors focus:outline-none"
                                    title={userBook.is_liked ? "Usuń z ulubionych" : "Dodaj do ulubionych"}
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className={`h-10 w-10 transition-colors duration-300 ${userBook.is_liked ? "text-red-500 fill-current" : "text-gray-300 fill-none"}`}
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                    </svg>
                                </button>

                                <span className="text-xs font-semibold text-gray-500 mt-1 whitespace-nowrap">
                                    {book.total_likes} {book.total_likes === 1 ? 'polubienie' : 'polubień'}
                                </span>
                            </div>

                        </div>

                        <div className="mt-6 border-t border-gray-200 pt-6">
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">

                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Data publikacji</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{book.published_date || "Brak danych"}</dd>
                                </div>

                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Liczba stron</dt>
                                    <dd className="mt-1 text-sm text-gray-900">{book.page_count || "Nieznana"}</dd>
                                </div>

                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Język</dt>
                                    <dd className="mt-1 text-sm text-gray-900 uppercase">{book.language || "-"}</dd>
                                </div>

                                <div className="sm:col-span-2">
                                    <dt className="text-sm font-medium text-gray-500">Identyfikatory (ISBN)</dt>
                                    <dd className="mt-1 text-sm text-gray-900">
                                        {book.identifiers && Array.isArray(book.identifiers) ? (
                                            <ul className="list-disc pl-5">
                                                {book.identifiers.map((ident, index) => (
                                                    <li key={index}>
                                                        {ident.type}: {ident.identifier}
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : "Brak ISBN"}
                                    </dd>
                                </div>

                            </dl>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookDetailsPage;
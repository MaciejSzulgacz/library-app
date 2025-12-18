import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const BookCard = ({ userBook, onDelete }) => {
    const { t } = useTranslation();
    const { book } = userBook;

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col h-full border border-gray-100">
            <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden relative">
                {book.thumbnail_url ? (
                    <img
                        src={book.thumbnail_url}
                        alt={book.title}
                        className="h-full object-contain p-2"
                    />
                ) : (
                    <div className="text-gray-400 flex flex-col items-center">
                        <span className="text-4xl mb-2">📚</span>
                        <span className="text-xs">{t('card.no_cover')}</span>
                    </div>
                )}
            </div>

            <div className="p-4 flex flex-col flex-grow">
                <h3 className="text-lg font-bold text-gray-800 line-clamp-2 leading-tight mb-1" title={book.title}>
                    {book.title}
                </h3>
                <p className="text-sm text-gray-500 mb-4 font-medium">
                    {book.authors || t('card.unknown_author')}
                </p>

                <div className="mt-auto pt-3 border-t border-gray-100 flex justify-between items-center">
                    <Link
                        to={`/book/${userBook.id}`}
                        className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold transition-colors"
                    >
                        {t('card.details')}
                    </Link>

                    <button
                        onClick={() => onDelete(userBook.id)}
                        className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors focus:outline-none"
                    >
                        {t('card.delete')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BookCard;
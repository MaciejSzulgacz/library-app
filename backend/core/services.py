import logging
import requests
import time
from django.conf import settings
from django.contrib.auth.base_user import AbstractBaseUser
from django.db import transaction
from typing import List, Dict, Any

from .models import Book, UserBook

logger = logging.getLogger(__name__)

def fetch_books_by_author(author_name: str) -> List[Dict[str, Any]]:
    page_size = settings.GOOGLE_BOOKS_PAGE_SIZE
    max_pages_to_check = settings.GOOGLE_BOOKS_MAX_PAGES
    timeout = settings.GOOGLE_BOOKS_TIMEOUT

    all_books = []
    start_index = 0

    while start_index < (max_pages_to_check * page_size):

        params = {
            'q': f'inauthor:{author_name}',
            'maxResults': page_size,
            'startIndex': start_index,
            'langRestrict': 'pl',
            'printType': 'books'
        }

        for attempt in range(3):
            try:
                response = requests.get(settings.GOOGLE_BOOKS_API_URL, params=params, timeout=timeout)

                if response.status_code == 200:
                    if items := response.json().get('items', []):
                        all_books.extend(items)
                    break

                elif response.status_code in [429, 500, 502, 503]:
                    logger.warning(f"Google Books API Error {response.status_code}")
                    time.sleep(1 + attempt)
                else:
                    logger.error(f"Client Error {response.status_code}: {response.text}")
                    break

            except requests.exceptions.RequestException as e:
                logger.error(f"Network error while fetching books: {e}")
                time.sleep(1)

        start_index += page_size

    unique_books_map = {book['id']: book for book in all_books if 'id' in book}
    final_list = list(unique_books_map.values())

    return final_list[:100]


def import_books_for_user(user: AbstractBaseUser, author_name: str) -> int:
    if not (raw_books := fetch_books_by_author(author_name)):
        return 0

    input_books_map = {}
    for item in raw_books:
        if g_id := item.get('id'):
            input_books_map[g_id] = item.get('volumeInfo', {})

    google_ids = list(input_books_map.keys())

    with transaction.atomic():
        existing_books = Book.objects.filter(google_id__in=google_ids)
        existing_books_map = {b.google_id: b for b in existing_books}

        books_to_create = []
        books_to_update = []

        for g_id, info in input_books_map.items():
            authors_list = info.get('authors')
            authors_str = ", ".join(authors_list) if isinstance(authors_list, list) else "Unknown"

            book_data = {
                'title': info.get('title', 'No title'),
                'authors': authors_str,
                'published_date': info.get('publishedDate', ''),
                'description': info.get('description', ''),
                'thumbnail_url': info.get('imageLinks', {}).get('thumbnail', '')
            }

            if g_id in existing_books_map:
                book = existing_books_map[g_id]
                book.title = book_data['title']
                book.authors = book_data['authors']
                book.published_date = book_data['published_date']
                book.description = book_data['description']
                book.thumbnail_url = book_data['thumbnail_url']
                books_to_update.append(book)
            else:
                new_book = Book(google_id=g_id, **book_data)
                books_to_create.append(new_book)

        if books_to_create:
            Book.objects.bulk_create(books_to_create)
            logger.info(f"Bulk created {len(books_to_create)} books.")

        if books_to_update:
            Book.objects.bulk_update(
                books_to_update,
                fields=['title', 'authors', 'published_date', 'description', 'thumbnail_url']
            )
            logger.info(f"Bulk updated {len(books_to_update)} books.")

        all_relevant_books = Book.objects.filter(google_id__in=google_ids)
        user_books_to_create = [UserBook(user=user, book=book) for book in all_relevant_books]

        count_before = UserBook.objects.filter(user=user, book__google_id__in=google_ids).count()

        UserBook.objects.bulk_create(user_books_to_create, ignore_conflicts=True)

        count_after = UserBook.objects.filter(user=user, book__google_id__in=google_ids).count()

        imported_count = count_after - count_before

    return imported_count

import requests
from django.conf import settings

from .models import Book, UserBook


def fetch_books_by_author(author_name):
    params = {
        'q': f'inauthor:{author_name}',
        'maxResults': 10,
        'langRestrict': 'pl',
        'printType': 'books'
    }

    response = requests.get(settings.GOOGLE_BOOKS_API_URL, params=params)

    if response.status_code == 200:
        return response.json().get('items', [])

    return []


def import_books_for_user(user, author_name):
    raw_books = fetch_books_by_author(author_name)
    imported_count = 0

    for item in raw_books:
        volume_info = item.get('volumeInfo', {})
        google_id = item.get('id')

        if not google_id:
            continue

        book, created = Book.objects.get_or_create(
            google_id=google_id,
            defaults={
                'title': volume_info.get('title', 'No title'),
                'authors': ", ".join(volume_info.get('authors', [])),
                'published_date': volume_info.get('publishedDate', ''),
                'description': volume_info.get('description', ''),
                'thumbnail_url': volume_info.get('imageLinks', {}).get('thumbnail', '')
            }
        )

        UserBook.objects.get_or_create(user=user, book=book)
        imported_count += 1

    return imported_count
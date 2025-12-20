import pytest

from core.models import Book, UserBook

@pytest.mark.django_db
def test_create_user_book(django_user_model):
    user = django_user_model.objects.create_user(username="test_user", password="password")

    book = Book.objects.create(
        google_id="12345",
        title="Test Book",
        authors="Test Author"
    )

    user_book = UserBook.objects.create(user=user, book=book)

    assert UserBook.objects.count() == 1
    assert user_book.book.title == "Test Book"
    assert user_book.user.username == "test_user"
    assert user_book.is_liked is False
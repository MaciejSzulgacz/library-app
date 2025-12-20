import pytest
from rest_framework import status
from rest_framework.test import APIClient

from core.models import Book, UserBook


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def user_a(django_user_model):
    return django_user_model.objects.create_user(username="UserA", password="password")


@pytest.fixture
def user_b(django_user_model):
    return django_user_model.objects.create_user(username="UserB", password="password")


@pytest.fixture
def book_a(user_a):
    book = Book.objects.create(google_id="111", title="Book A")
    return UserBook.objects.create(user=user_a, book=book)


@pytest.fixture
def book_b(user_b):
    book = Book.objects.create(google_id="222", title="Book B")
    return UserBook.objects.create(user=user_b, book=book)


@pytest.mark.django_db
class TestUserLibraryView:
    def test_list_books_authenticated(self, api_client, user_a, book_a):
        api_client.force_authenticate(user=user_a)

        response = api_client.get('/api/books/')

        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) == 1
        assert response.data[0]['book']['title'] == book_a.book.title

    def test_list_books_privacy(self, api_client, user_a, book_a, book_b):
        api_client.force_authenticate(user=user_a)

        response = api_client.get('/api/books/')

        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) == 1
        assert response.data[0]['book']['google_id'] == book_a.book.google_id

    def test_list_books_unauthenticated(self, api_client):
        response = api_client.get('/api/books/')
        assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
class TestBookDetailView:
    def test_retrieve_own_book(self, api_client, user_a, book_a):
        api_client.force_authenticate(user=user_a)

        response = api_client.get(f'/api/books/{book_a.id}/')

        assert response.status_code == status.HTTP_200_OK
        assert response.data['book']['title'] == book_a.book.title

    def test_update_comment(self, api_client, user_a, book_a):
        api_client.force_authenticate(user=user_a)

        payload = {'comment': 'New comment'}
        response = api_client.patch(f'/api/books/{book_a.id}/', payload)

        assert response.status_code == status.HTTP_200_OK

        book_a.refresh_from_db()
        assert book_a.comment == 'New comment'

    def test_delete_book(self, api_client, user_a, book_a):
        api_client.force_authenticate(user=user_a)

        response = api_client.delete(f'/api/books/{book_a.id}/')

        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert UserBook.objects.filter(id=book_a.id).exists() is False

    def test_cannot_access_others_book(self, api_client, user_a, book_b):
        api_client.force_authenticate(user=user_a)

        response_get = api_client.get(f'/api/books/{book_b.id}/')
        assert response_get.status_code == status.HTTP_404_NOT_FOUND

        response_del = api_client.delete(f'/api/books/{book_b.id}/')
        assert response_del.status_code == status.HTTP_404_NOT_FOUND

        assert UserBook.objects.filter(id=book_b.id).exists() is True
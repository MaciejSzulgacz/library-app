import pytest
from unittest.mock import patch
from rest_framework.test import APIClient

from core.models import Book


@pytest.mark.django_db
def test_import_books_success(django_user_model):
    user = django_user_model.objects.create_user(username="test_user", password="password")
    client = APIClient()
    client.force_authenticate(user=user)

    mock_google_response = {
        "items": [
            {
                "id": "google_id_1",
                "volumeInfo": {
                    "title": "Mocked Book 1",
                    "authors": ["Mock Author"],
                    "publishedDate": "2023",
                    "description": "Desc",
                    "imageLinks": {"thumbnail": "http://img.com"}
                }
            },
            {
                "id": "google_id_2",
                "volumeInfo": {
                    "title": "Mocked Book 2"
                }
            }
        ]
    }

    with patch('core.services.requests.get') as mock_get:
        mock_get.return_value.status_code = 200
        mock_get.return_value.json.return_value = mock_google_response

        response = client.post('/api/import/', {'author': 'Lem'})

    assert response.status_code == 200 or response.status_code == 201
    assert Book.objects.count() == 2
    book1 = Book.objects.get(google_id="google_id_1")
    assert book1.title == "Mocked Book 1"


@pytest.mark.django_db
def test_import_requires_auth():
    client = APIClient()
    response = client.post('/api/import/', {'author': 'Lem'})

    assert response.status_code == 401
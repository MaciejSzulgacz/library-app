from django.urls import path

from .views import ImportBooksView, UserLibraryView, BookDetailView

urlpatterns = [
    path('import/', ImportBooksView.as_view(), name='import-books'),
    path('books/', UserLibraryView.as_view(), name='user-library'),
    path('books/<int:pk>/', BookDetailView.as_view(), name='book-detail'),
]
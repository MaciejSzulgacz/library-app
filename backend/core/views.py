from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated

from .models import UserBook
from .serializers import UserBookSerializer
from .services import import_books_for_user


class ImportBooksView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if not (author := request.data.get('author')):
            return Response({"error": "No author name"}, status=status.HTTP_400_BAD_REQUEST)

        count = import_books_for_user(request.user, author)

        return Response(
            {"message": f"{count} books imported to your library."},
            status=status.HTTP_201_CREATED
        )


class UserLibraryView(generics.ListAPIView):
    serializer_class = UserBookSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserBook.objects.filter(user=self.request.user)


class BookDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            user_book = UserBook.objects.get(pk=pk, user=request.user)
            user_book.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except UserBook.DoesNotExist:
            return Response({"error": "Book not found in your library"}, status=status.HTTP_404_NOT_FOUND)
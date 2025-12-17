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


class BookDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = UserBookSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserBook.objects.filter(user=self.request.user)
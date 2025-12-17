from rest_framework import serializers

from .models import Book, UserBook

class BookSerializer(serializers.ModelSerializer):
    total_likes = serializers.SerializerMethodField()

    class Meta:
        model = Book
        fields = [
            'id',
            'google_id',
            'title',
            'authors',
            'published_date',
            'description',
            'thumbnail_url',
            'total_likes'
        ]

    def get_total_likes(self, obj):
        return obj.user_interactions.filter(is_liked=True).count()

class UserBookSerializer(serializers.ModelSerializer):
    book = BookSerializer(read_only=True)

    class Meta:
        model = UserBook
        fields = ['id', 'book', 'is_liked', 'added_at']
from rest_framework import serializers

from .models import Book, UserBook


class CommentSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = UserBook
        fields = ['username', 'comment', 'added_at']


class BookSerializer(serializers.ModelSerializer):
    total_likes = serializers.SerializerMethodField()
    community_comments = serializers.SerializerMethodField()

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
            'total_likes',
            'community_comments'
        ]

    def get_total_likes(self, obj):
        return obj.user_interactions.filter(is_liked=True).count()

    def get_community_comments(self, obj):
        comments = obj.user_interactions.exclude(comment__isnull=True).exclude(comment="").order_by('-added_at')
        return CommentSerializer(comments, many=True).data

class UserBookSerializer(serializers.ModelSerializer):
    book = BookSerializer(read_only=True)

    class Meta:
        model = UserBook
        fields = ['id', 'book', 'is_liked', 'comment', 'added_at']
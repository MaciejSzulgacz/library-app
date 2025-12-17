from django.db import models
from django.contrib.auth.models import User


class Book(models.Model):
    google_id = models.CharField(max_length=255, unique=True, db_index=True)
    title = models.CharField(max_length=500)

    # In a full-scale system, Author should be a separate table (M2M relationship).
    # However, due to inconsistent text data from the Google Books API
    # and no requirements for author management, we store them as a simple string.
    authors = models.CharField(max_length=500, blank=True, null=True)

    published_date = models.CharField(max_length=50, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    thumbnail_url = models.URLField(max_length=1000, blank=True, null=True)

    def __str__(self):
        return self.title


class UserBook(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_books')
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='user_interactions')
    is_liked = models.BooleanField(default=False)
    comment = models.TextField(blank=True, null=True)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'book')
        ordering = ['-added_at']

    def __str__(self):
        return f"{self.user.username} - {self.book.title}"
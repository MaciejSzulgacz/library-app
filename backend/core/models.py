from django.db import models
from django.contrib.auth.models import User
from django.utils.translation import gettext_lazy as _


class Book(models.Model):
    google_id = models.CharField(max_length=255, unique=True, db_index=True, verbose_name=_("Google ID"))
    title = models.CharField(max_length=500, verbose_name=_("Title"))

    # In a full-scale system, Author should be a separate table (M2M relationship).
    # However, due to inconsistent text data from the Google Books API
    # and no requirements for author management, we store them as a simple string.
    authors = models.CharField(max_length=500, blank=True, null=True, verbose_name=_("Authors"))

    published_date = models.CharField(max_length=50, blank=True, null=True, verbose_name=_("Published date"))
    description = models.TextField(blank=True, null=True, verbose_name=_("Description"))
    thumbnail_url = models.URLField(max_length=1000, blank=True, null=True, verbose_name=_("Thumbnail url"))

    def __str__(self):
        return self.title


class UserBook(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_books', verbose_name=_("User"))
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='user_interactions', verbose_name=_("Book"))
    is_liked = models.BooleanField(default=False, verbose_name=_("Is liked"))
    comment = models.TextField(blank=True, null=True, verbose_name=_("Comment"))
    added_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Added at"))

    class Meta:
        unique_together = ('user', 'book')
        ordering = ['-added_at']
        verbose_name = _("User book")
        verbose_name_plural = _("User books")

    def __str__(self):
        return f"{self.user.username} - {self.book.title}"
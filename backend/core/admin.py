from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import Book, UserBook


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'authors', 'published_date', 'google_id')
    search_fields = ('id', 'title', 'authors', 'google_id')


@admin.register(UserBook)
class UserBookAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'book_title', 'is_liked', 'added_at')
    list_filter = ('user', 'is_liked', 'added_at')
    search_fields = ('user__username', 'book__title')
    list_select_related = ('user', 'book')

    def book_title(self, obj):
        return obj.book.title

    book_title.short_description = _("Book")
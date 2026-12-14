from django.contrib import admin
from .models import Project, ContactMessage

@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ('title','category','created_at')
    search_fields = ('title','category')
    list_filter = ('category',)

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name','email','subject','created_at','is_read')
    search_fields = ('name','email','subject')
    list_filter = ('is_read','created_at')
    readonly_fields = ('created_at',)
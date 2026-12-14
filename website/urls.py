from django.urls import path
from . import views
urlpatterns = [
    path('', views.index, name='index'),
    path('contact/', views.contact, name='contact'),
    path('dashboard/', views.dashboard, name='dashboard'),

    path(
        'dashboard/message/<int:pk>/',
        views.message_detail,
        name='message_detail'
    ),
    path(
        'dashboard/message/<int:pk>/toggle/',
        views.toggle_message_read,
        name='toggle_message_read'
    ),
    path(
        'dashboard/message/<int:pk>/delete/',
        views.delete_message,
        name='delete_message'
    ),
    path('dashboard/projects/', views.project_list, name='project_list'),

    path('dashboard/projects/add/', views.create_project, name='create_project'),

    path('dashboard/projects/edit/<int:pk>/',
         views.update_project, name='update_project'),

    path('dashboard/projects/delete/<int:pk>/',
         views.delete_project, name='delete_project'),

    path('login/', views.custom_login, name='custom_login'),

    path('logout/', views.custom_logout, name='custom_logout'),

]

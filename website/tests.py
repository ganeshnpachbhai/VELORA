from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from .forms import ProjectForm
from .models import Project


class ProjectFormTests(TestCase):
    def setUp(self):
        user = get_user_model().objects.create_superuser(
            username='admin',
            email='admin@example.com',
            password='test-password',
        )
        self.client.force_login(user)

    def test_create_project_form_renders_image_field(self):
        response = self.client.get(reverse('create_project'))

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, 'type="file"', html=False)
        self.assertIsNotNone(response.context['form'])

    def test_project_form_uses_image_file_widget(self):
        form = ProjectForm()

        self.assertEqual(form['image'].field.widget.__class__.__name__, 'ClearableFileInput')


class ProjectListSearchTests(TestCase):
    def setUp(self):
        user = get_user_model().objects.create_superuser(
            username='admin',
            email='admin@example.com',
            password='test-password',
        )
        self.client.force_login(user)
        Project.objects.create(
            title='Web Development',
            description='Project description',
            category='Services',
        )
        Project.objects.create(
            title='Portfolio',
            description='Project description',
            category='Web Development',
        )
        Project.objects.create(
            title='Mobile App',
            description='Project description',
            category='Applications',
        )

    def test_search_matches_title_or_category_case_insensitively(self):
        response = self.client.get(
            reverse('project_list'),
            {'q': 'web development'},
        )

        self.assertEqual(response.status_code, 200)
        self.assertSetEqual(
            set(response.context['projects'].values_list('title', flat=True)),
            {'Web Development', 'Portfolio'},
        )

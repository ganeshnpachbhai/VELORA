from django.contrib import messages
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_POST
from django.db.models import Q
from django.core.paginator import Paginator
from django.contrib.auth import authenticate, login, logout

from .models import Project, ContactMessage
from .forms import ProjectForm

# Project Form View
# =======================================================================
# Project List


@login_required(login_url='/login/')
def project_list(request):
    query = request.GET.get('q', '')

    projects = Project.objects.all().order_by('-created_at')

    if query:
        projects = projects.filter(
            Q(title__icontains=query) |
            Q(category__icontains=query)
        )

    paginator = Paginator(projects, 6)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)


    context = {
        'projects': page_obj,
        'page_obj': page_obj,
        'query': query,
    }
    return render(request, 'project_list.html', context)

# Create


@login_required(login_url='/login/')
def create_project(request):
    if request.method == 'POST':
        form = ProjectForm(request.POST, request.FILES)

        if form.is_valid():
            form.save()
            messages.success(request, 'Project added successfully!')
            return redirect('project_list')
    else:
        form = ProjectForm()

    context = {
        'form': form,
        'page_title': 'Add New Project'
    }

    return render(request, 'project_form.html', context)

# Edit


@login_required(login_url='/login/')
def update_project(request, pk):
    project = get_object_or_404(Project, pk=pk)
    if request.method == 'POST':
        form = ProjectForm(
            request.POST,
            request.FILES,
            instance=project
        )
        if form.is_valid():
            form.save()
            messages.success(request, 'Project updates successfully!')
            return redirect('project_list')

    else:
        form = ProjectForm(instance=project)

    context = {
        'form': form,
        'page_title': 'Edit Project',
        'project': project
    }

    return render(request, 'project_form.html', context)

# Delete


@login_required(login_url='/login/')
@require_POST
def delete_project(request, pk):

    project = get_object_or_404(Project, pk=pk)
    project.delete()

    messages.success(request, 'Project deleted successfully!')
    return redirect('project_list')

# ==========================================================================

# Dashboard Page View


@login_required(login_url='/login/')
def dashboard(request):
    status = request.GET.get('status', 'all')

    messages_list = ContactMessage.objects.all().order_by('-created_at')

    if status == 'unread':
        messages_list = messages_list.filter(is_read=False)
    elif status == 'read':
        messages_list = messages_list.filter(is_read=True)

    paginator = Paginator(messages_list, 5)
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)

    context = {
        'total_projects': Project.objects.count(),
        'total_messages': ContactMessage.objects.count(),
        'unread_messages': ContactMessage.objects.filter(is_read=False).count(),
        'recent_messages': page_obj,
        'page_obj': page_obj,
        'status': status,
    }

    return render(request, 'dashboard.html', context)
# Detail Message


@login_required(login_url='/login/')
def message_detail(request, pk):
    contact_message = get_object_or_404(ContactMessage, pk=pk)
    return render(request, 'message_detail.html', {'contact_message': contact_message})

# Toggle Message


@login_required(login_url='/login/')
@require_POST
def toggle_message_read(request, pk):

    contact_message = get_object_or_404(ContactMessage, pk=pk)

    contact_message.is_read = not contact_message.is_read
    contact_message.save(update_fields=['is_read'])

    return redirect('dashboard')

# Delete Message


@login_required(login_url='/login/')
@require_POST
def delete_message(request, pk):
    contact_message = get_object_or_404(ContactMessage, pk=pk)
    contact_message.delete()

    return redirect('dashboard')

# ==========================================================================
# Index page


def index(request):
    projects = Project.objects.all().order_by('-created_at')
    context = {
        'projects': projects
    }
    return render(request, 'index.html', context)


def contact(request):
    if request.method == 'POST':
        name = request.POST.get('name', '').strip()
        email = request.POST.get('email', '').strip()
        subject = request.POST.get('subject', '').strip()
        message = request.POST.get('message', '').strip()

        if not all([name, subject, message]):
            messages.error(request, 'Please fill in all fields.')
        else:
            ContactMessage.objects.create(
                name=name,
                email=email,
                subject=subject,
                message=message
            )
            messages.success(
                request,
                'Thank you! Your message has been sent successfully.'
            )
        return redirect('/#contact')
    return redirect('home')


# Login for Admin

def custom_login(request):
    if request.user.is_authenticated:
        return redirect('dashboard')

    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is not None and user.is_staff:
            login(request,user)
            return redirect('dashboard')
        else:
            messages.error(request, 'Invalid username or password!')
    return render(request,'login.html')

@login_required(login_url='/login/')
@require_POST
def custom_logout(request):
    logout(request)
    return redirect('custom_login')
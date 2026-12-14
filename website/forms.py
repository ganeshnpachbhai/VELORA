from django import forms
from .models import Project

class ProjectForm(forms.ModelForm):
    class Meta:
        model = Project
        fields = [
            'title',
            'description',
            'image',
            'category',
        ]

        widgets = {
            'title': forms.TextInput(attrs={
                'placeholder':'Enter project title'
            }),
            'description':forms.Textarea(attrs={
                'placeholder':'Enter Project description',
                'rows':5
            }),
            'category':forms.TextInput(attrs={
                'placeholder':'Enter project category'
            }),
            'image':forms.ClearableFileInput(attrs={
                'accept':'image/*'
            }),
        }
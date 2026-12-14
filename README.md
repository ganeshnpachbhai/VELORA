# VELORA – Premium Business Website

VELORA is a modern and responsive business website built with Python and Django. It features a premium black-and-gold design, smooth animations, dynamic project management, and an interactive admin dashboard.

## ✨ Features

- Modern and responsive UI
- Premium black-and-gold theme
- Smooth animations and hover effects
- Home, About, Services, Portfolio, and Contact sections
- Dynamic portfolio management
- Contact form with database integration
- Custom login and dashboard
- Project CRUD operations
- Contact message management

## 🛠️ Tech Stack

- **Backend:** Python, Django
- **Frontend:** HTML, CSS, JavaScript
- **Database:** SQLite / PostgreSQL
- **Icons:** Font Awesome
- **Deployment:** Render

## 🚀 Installation

**1. Clone the repository**

```bash
git clone YOUR_REPOSITORY_URL
cd VELORA
```

**2. Create and activate a virtual environment**

```bash
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

**3. Install dependencies**

```bash
pip install -r requirements.txt
```

**4. Apply migrations**

```bash
python manage.py migrate
```

**5. Create a superuser**

```bash
python manage.py createsuperuser
```

**6. Run the development server**

```bash
python manage.py runserver
```

Open `http://127.0.0.1:8000/` in your browser.

## 📁 Project Structure

```text
VELORA/
├── config/
├── website/
│   ├── static/
│   ├── templates/
│   ├── models.py
│   ├── views.py
│   ├── forms.py
│   └── urls.py
├── media/
├── manage.py
├── requirements.txt
├── build.sh
└── README.md
```

## 🎯 Purpose

This project demonstrates full-stack web development using Django, including frontend design, database integration, authentication, CRUD operations, and cloud deployment.

## 👨‍💻 Author

Developed as a Python and Django full-stack development project.

---

**If you like this project, give it a ⭐ on GitHub!**

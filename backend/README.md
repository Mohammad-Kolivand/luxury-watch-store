# Luxury Watch Store

Django REST Framework project based on the "Luxury Watch Store" assignment.

## 1. Create and activate a virtual environment

Linux / macOS:

```bash
python -m venv .venv
source .venv/bin/activate
```

Windows:

```powershell
py -m venv .venv
.venv\Scripts\activate
```

## 2. Install packages

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

## 3. Create database tables

```bash
python manage.py migrate
```

## 4. Create admin user and run

```bash
python manage.py createsuperuser
python manage.py runserver
```

Admin: http://127.0.0.1:8000/admin/

Debug Toolbar: open any page while DEBUG is True. API endpoints are listed below.

## API endpoints

| Method | URL | Description |
|---|---|---|
| GET | `/api/products/` | Product list with brand and category |
| GET | `/api/products/<slug>/` | Product detail, images, colors, comments |
| GET | `/api/luxury-special/` | Available luxury and special products + average price |
| GET | `/api/me/wishlist/` | Current user's wishlist (authentication required) |
| POST | `/api/token/` | Obtain JWT access and refresh tokens |
| POST | `/api/token/refresh/` | Refresh access token |

For JWT login, send JSON to `/api/token/`:

```json
{
  "username": "your_username",
  "password": "your_password"
}
```

Then send the access token in the request header:

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## Customer profile

The wishlist endpoint expects a `Customer` profile connected to the authenticated Django user.
Create it from Django admin, or from Django shell:

```bash
python manage.py shell
```

```python
from django.contrib.auth import get_user_model
from store.models import Customer

user = get_user_model().objects.get(username="your_username")
Customer.objects.get_or_create(user=user, defaults={"phone_number": "09120000000"})
```

## Add sample data

Create Brand and Category first in Django admin, then add Products. Product images and gallery images can be uploaded in admin.

## Run tests

```bash
python manage.py test
```

## ORM optimization notes

- Product list uses `select_related("brand", "category")` because both are ForeignKey relations.
- Product detail uses `select_related` for brand/category and `prefetch_related` for images, colors and comments.
- Comment prefetch uses `select_related("customer__user")` to avoid extra queries while serializing comment authors.
- Click count is updated with `F("click_count") + 1`, so the database performs the increment without a read-modify-write race.
- Luxury average is calculated with `aggregate(Avg("price"))` in the database.
- Wishlist uses `select_related` for product and customer/user relations.
- The wishlist uniqueness rule is enforced by `unique_together` on product and customer.

## Notes

SQLite is configured to make local setup easy. `ImageField` needs Pillow, included in requirements.
Before deploying, set a secure `SECRET_KEY`, turn off `DEBUG`, configure `ALLOWED_HOSTS`, and use environment variables for secrets.

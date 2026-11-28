# Luxury Watch Store — React Frontend

فرانت‌اند فارسی و راست‌چین فروشگاه ساعت، متصل به بک‌اند Django REST Framework که در پوشه جداگانه `luxury_watch_store` قرار دارد.

## تکنولوژی‌ها
- React + Vite (JavaScript)
- React Router
- Material UI + Emotion
- CSS Modules
- Axios
- TanStack Query
- React Hook Form + Zod
- Recharts (dependency آماده برای نمودارهای توسعه بعدی)
- Lucide React
- فونت Vazirmatn

## اجرای پروژه

### 1) بک‌اند را اجرا کن
در ترمینال اول:
```bash
cd ~/Downloads/luxury_watch_store
source .venv/bin/activate
python manage.py runserver 8000
```

### 2) فرانت‌اند را نصب و اجرا کن
در ترمینال دوم، داخل پوشه فرانت‌اند:
```bash
cd ~/Downloads/luxury-watch-store-frontend
npm install
cp .env.example .env
npm run dev
```
سپس آدرس `http://localhost:5173` را باز کن.

Vite درخواست‌های `/api` و `/media` را به بک‌اند روی `http://127.0.0.1:8000` پروکسی می‌کند. اگر بک‌اند روی پورت دیگری اجرا می‌شود، مقدار `VITE_BACKEND_URL` را در `.env` تغییر بده و Vite را دوباره اجرا کن.

## اتصال API
| قابلیت | API بک‌اند |
|---|---|
| فهرست محصولات | `GET /api/products/` |
| جزئیات محصول | `GET /api/products/<slug>/` |
| کالکشن لوکس و ویژه | `GET /api/luxury-special/` |
| علاقه‌مندی‌های کاربر | `GET /api/me/wishlist/` |
| ورود و دریافت JWT | `POST /api/token/` |
| تمدید توکن | `POST /api/token/refresh/` |

توکن‌ها در localStorage نگهداری می‌شوند و درخواست‌های محافظت‌شده با `Authorization: Bearer` ارسال می‌شوند. در صورت پاسخ 401، فرانت‌اند تلاش می‌کند access token را با refresh token تمدید کند.

## نکات مهم درباره امکانات بک‌اند فعلی
- بک‌اند فعلی endpoint ثبت‌نام کاربر ندارد؛ صفحه ثبت‌نام اضافه نشده است. حساب کاربری را از Django Admin بساز.
- برای استفاده از Wishlist باید برای کاربر در Django Admin یک پروفایل `Customer` ایجاد شود؛ در غیر این صورت API فعلی 404 می‌دهد.
- بک‌اند فعلی API افزودن/حذف Wishlist ندارد؛ فرانت‌اند فقط فهرست موجود را نمایش می‌دهد.
- محصولات و تصاویر از دیتابیس و MEDIA بک‌اند خوانده می‌شوند. اگر دیتابیس تازه و خالی باشد، ابتدا از Django Admin برند، دسته‌بندی و محصول اضافه کن.
- تصاویر Unsplash فقط fallback ظاهری هستند؛ تصاویر اصلی از API و MEDIA دریافت می‌شوند.
- طراحی رابط فارسی و RTL است.

## ساخت نسخه production
```bash
npm run build
```
خروجی در پوشه `dist` ساخته می‌شود.

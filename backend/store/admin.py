from django.contrib import admin
from .models import (
    Brand, Product, ProductImage, ProductColor,
    WishList, Customer, Category, Comment,
)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("title", "brand", "category", "price", "is_available", "is_luxury", "click_count")
    list_filter = ("is_available", "is_special", "is_luxury", "brand", "category")
    search_fields = ("title", "brand__name", "category__title")
    prepopulated_fields = {"slug": ("title",)}


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


class ProductColorInline(admin.TabularInline):
    model = ProductColor
    extra = 1


ProductAdmin.inlines = [ProductImageInline, ProductColorInline]

admin.site.register([Brand, Category, ProductImage, ProductColor, WishList, Customer, Comment])

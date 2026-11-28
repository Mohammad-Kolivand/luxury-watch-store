from rest_framework import serializers
from .models import Product, ProductImage, ProductColor, Comment, WishList, Customer


class ProductListSerializer(serializers.ModelSerializer):
    brand = serializers.CharField(source="brand.name", read_only=True)
    category = serializers.CharField(source="category.title", read_only=True)

    class Meta:
        model = Product
        fields = ["id", "title", "slug", "price", "brand", "category",
                  "is_available", "stash"]


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ["id", "image"]


class ProductColorSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductColor
        fields = ["id", "color", "hex_code"]


class CommentSerializer(serializers.ModelSerializer):
    customer = serializers.CharField(source="customer.user.username", read_only=True)

    class Meta:
        model = Comment
        fields = ["id", "customer", "body", "created_at"]


class ProductDetailSerializer(serializers.ModelSerializer):
    brand = serializers.CharField(source="brand.name", read_only=True)
    category = serializers.CharField(source="category.title", read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    colors = ProductColorSerializer(many=True, read_only=True)
    comments = CommentSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = "__all__"


class LuxurySpecialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["title", "price", "gender", "strap_material", "engine"]


class WishlistProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["title", "slug", "price", "stash", "main_image"]


class WishlistCustomerSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = Customer
        fields = ["username", "email", "phone_number"]


class WishlistSerializer(serializers.ModelSerializer):
    product = WishlistProductSerializer(read_only=True)
    customer = WishlistCustomerSerializer(read_only=True)

    class Meta:
        model = WishList
        fields = ["id", "product", "customer"]

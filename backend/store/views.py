from django.db.models import Avg, F, Prefetch, DecimalField
from django.db.models.functions import Coalesce
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Product, Comment, WishList, Customer
from .serializers import (
    ProductListSerializer, ProductDetailSerializer,
    LuxurySpecialSerializer, WishlistSerializer,
)


class ProductListAPIView(APIView):
    def get(self, request):
        products = Product.objects.select_related("brand", "category").all()
        serializer = ProductListSerializer(products, many=True)
        return Response(serializer.data)


class ProductDetailAPIView(APIView):
    def get(self, request, slug):
        # F() makes the increment happen inside the database.
        Product.objects.filter(slug=slug).update(click_count=F("click_count") + 1)

        product = Product.objects.select_related(
            "brand", "category"
        ).prefetch_related(
            "images",
            "colors",
            Prefetch(
                "comments",
                queryset=Comment.objects.select_related("customer__user").order_by("-created_at")
            ),
        ).filter(slug=slug).first()

        if product is None:
            return Response({"detail": "Product not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = ProductDetailSerializer(product)
        return Response(serializer.data)


class LuxurySpecialAPIView(APIView):
    def get(self, request):
        luxury_products = Product.objects.filter(
            is_special=True,
            is_luxury=True,
            is_available=True,
        )
        average_price = luxury_products.aggregate(
            average_price=Coalesce(Avg("price"), 0, output_field=DecimalField(max_digits=12, decimal_places=2))
        )["average_price"]

        products = luxury_products.only(
            "id", "title", "price", "gender", "strap_material", "engine"
        )
        serializer = LuxurySpecialSerializer(products, many=True)
        return Response({
            "average_luxury_price": average_price,
            "products": serializer.data,
        })


class MyWishlistAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        customer = Customer.objects.filter(user=request.user).first()
        if customer is None:
            return Response({"detail": "Customer profile does not exist."},
                            status=status.HTTP_404_NOT_FOUND)

        wishlist = WishList.objects.filter(customer=customer).select_related(
            "product", "customer__user"
        )
        serializer = WishlistSerializer(wishlist, many=True)
        return Response(serializer.data)

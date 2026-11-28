from decimal import Decimal
from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient
from .models import (
    Brand, Category, Product, Customer, WishList,
    ProductImage, ProductColor, Comment,
)

User = get_user_model()


class StoreAPITests(TestCase):
    def setUp(self):
        self.brand = Brand.objects.create(name="Rolex")
        self.category = Category.objects.create(title="Classic Watches")
        self.product = Product.objects.create(
            brand=self.brand,
            category=self.category,
            title="Rolex Submariner",
            price=Decimal("12000.00"),
            is_luxury=True,
            is_special=True,
            is_available=True,
        )
        self.client = APIClient()

    def test_product_list(self):
        response = self.client.get("/api/products/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data[0]["title"], "Rolex Submariner")

    def test_product_detail_increases_click_count(self):
        response = self.client.get(f"/api/products/{self.product.slug}/")
        self.assertEqual(response.status_code, 200)
        self.product.refresh_from_db()
        self.assertEqual(self.product.click_count, 1)

    def test_luxury_special(self):
        response = self.client.get("/api/luxury-special/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["products"]), 1)

    def test_wishlist_requires_login(self):
        response = self.client.get("/api/me/wishlist/")
        self.assertEqual(response.status_code, 401)

    def test_wishlist_for_logged_in_customer(self):
        user = User.objects.create_user(username="watchfan", password="StrongPass123!")
        customer = Customer.objects.create(user=user, phone_number="09120000000")
        WishList.objects.create(customer=customer, product=self.product)
        self.client.force_authenticate(user=user)
        response = self.client.get("/api/me/wishlist/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        item = response.data[0]

        self.assertEqual(item["product"]["title"], "Rolex Submariner")
        self.assertEqual(item["product"]["slug"], self.product.slug)
        self.assertEqual(item["product"]["stash"], self.product.stash)

        self.assertEqual(item["customer"]["username"], "watchfan")
        self.assertEqual(item["customer"]["email"], "")
        self.assertEqual(item["customer"]["phone_number"], "09120000000")

    def test_product_list_query_count(self):
        with self.assertNumQueries(1):
            response = self.client.get("/api/products/")
        self.assertEqual(response.status_code, 200)

    def test_product_detail_query_count(self):
        with self.assertNumQueries(5):
            response = self.client.get(f"/api/products/{self.product.slug}/")
        self.assertEqual(response.status_code, 200)

    def test_luxury_special_query_count(self):
        with self.assertNumQueries(2):
            response = self.client.get("/api/luxury-special/")
        self.assertEqual(response.status_code, 200)

    def test_wishlist_query_count(self):
        user = User.objects.create_user(
            username="queryfan",
            password="StrongPass123!"
        )
        Customer.objects.create(user=user)
        WishList.objects.create(
            customer=user.customer,
            product=self.product
        )
        self.client.force_authenticate(user=user)

        with self.assertNumQueries(2):
            response = self.client.get("/api/me/wishlist/")

        self.assertEqual(response.status_code, 200)

    def test_product_list_fields(self):
        response = self.client.get("/api/products/")

        self.assertEqual(response.status_code, 200)

        product = response.data[0]

        self.assertEqual(
            set(product.keys()),
            {
                "id", "title", "slug", "price",
                "brand", "category", "is_available", "stash",
            }
        )
        self.assertEqual(product["brand"], "Rolex")
        self.assertEqual(product["category"], "Classic Watches")

    def test_product_detail_relations(self):
        user = User.objects.create_user(
            username="commenter",
            password="StrongPass123!"
        )
        customer = Customer.objects.create(user=user)

        ProductImage.objects.create(
            product=self.product,
            image="products/gallery/test.jpg",
        )
        ProductColor.objects.create(
            product=self.product,
            color="Black",
            hex_code="#000000",
        )
        Comment.objects.create(
            customer=customer,
            product=self.product,
            body="Excellent watch",
        )

        response = self.client.get(
            f"/api/products/{self.product.slug}/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertIn("images", response.data)
        self.assertIn("colors", response.data)
        self.assertIn("comments", response.data)

        self.assertEqual(len(response.data["images"]), 1)
        self.assertEqual(len(response.data["colors"]), 1)
        self.assertEqual(len(response.data["comments"]), 1)
        self.assertEqual(
            response.data["comments"][0]["customer"],
            "commenter",
        )

    def test_luxury_special_filters_and_average(self):
        Product.objects.create(
            brand=self.brand,
            category=self.category,
            title="Luxury Watch Two",
            price=Decimal("8000.00"),
            is_luxury=True,
            is_special=True,
            is_available=True,
        )

        Product.objects.create(
            brand=self.brand,
            category=self.category,
            title="Unavailable Watch",
            price=Decimal("5000.00"),
            is_luxury=True,
            is_special=True,
            is_available=False,
        )

        response = self.client.get("/api/luxury-special/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["products"]), 2)
        self.assertEqual(
            float(response.data["average_luxury_price"]),
            10000.0,
        )
        self.assertNotIn(
            "Unavailable Watch",
            [item["title"] for item in response.data["products"]],
        )

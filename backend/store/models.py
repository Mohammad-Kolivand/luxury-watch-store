from django.conf import settings
from django.db import models
from django.utils.text import slugify


class BaseModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class SluggedMixinModel(models.Model):
    slug = models.SlugField(max_length=220, unique=True, blank=True)

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        if not self.slug:
            source = getattr(self, "title", None) or getattr(self, "name", "")
            self.slug = slugify(source)
            if not self.slug:
                self.slug = "item"
        super().save(*args, **kwargs)


class Brand(BaseModel):
    name = models.CharField(max_length=150, unique=True)
    meta_title = models.CharField(max_length=200, blank=True)
    meta_description = models.TextField(blank=True)

    def __str__(self):
        return self.name


class Category(BaseModel, SluggedMixinModel):
    title = models.CharField(max_length=150, unique=True)

    def __str__(self):
        return self.title


class Product(BaseModel, SluggedMixinModel):
    class Gender(models.TextChoices):
        MEN = "men", "Men"
        WOMEN = "women", "Women"
        UNISEX = "unisex", "Unisex"

    class Origin(models.TextChoices):
        SWISS = "swiss", "Swiss"
        JAPANESE = "japanese", "Japanese"
        GERMAN = "german", "German"
        OTHER = "other", "Other"

    class StrapMaterial(models.TextChoices):
        LEATHER = "leather", "Leather"
        STEEL = "steel", "Steel"
        RUBBER = "rubber", "Rubber"
        FABRIC = "fabric", "Fabric"

    class Usage(models.TextChoices):
        FORMAL = "formal", "Formal"
        SPORT = "sport", "Sport"
        DAILY = "daily", "Daily"
        DIVER = "diver", "Diver"

    class Design(models.TextChoices):
        CLASSIC = "classic", "Classic"
        MODERN = "modern", "Modern"
        MINIMAL = "minimal", "Minimal"
        CHRONOGRAPH = "chronograph", "Chronograph"

    class Engine(models.TextChoices):
        AUTOMATIC = "automatic", "Automatic"
        QUARTZ = "quartz", "Quartz"
        MECHANICAL = "mechanical", "Mechanical"
        SOLAR = "solar", "Solar"

    brand = models.ForeignKey(Brand, on_delete=models.PROTECT, related_name="products")
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    title = models.CharField(max_length=200)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    is_discount = models.BooleanField(default=False)
    is_available = models.BooleanField(default=True)
    is_special = models.BooleanField(default=False)
    gender = models.CharField(max_length=10, choices=Gender.choices, default=Gender.UNISEX)
    origin = models.CharField(max_length=15, choices=Origin.choices, default=Origin.OTHER)
    strap_material = models.CharField(max_length=15, choices=StrapMaterial.choices, default=StrapMaterial.STEEL)
    usage = models.CharField(max_length=15, choices=Usage.choices, default=Usage.DAILY)
    design = models.CharField(max_length=20, choices=Design.choices, default=Design.CLASSIC)
    engine = models.CharField(max_length=15, choices=Engine.choices, default=Engine.AUTOMATIC)
    main_image = models.ImageField(upload_to="products/main/", blank=True, null=True)
    features = models.JSONField(default=list, blank=True)
    is_luxury = models.BooleanField(default=False)
    description = models.TextField(blank=True)
    meta_title = models.CharField(max_length=200, blank=True)
    meta_description = models.TextField(blank=True)
    stash = models.PositiveIntegerField(default=0)
    click_count = models.PositiveIntegerField(default=0)

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)
            if not self.slug:
                self.slug = "product"
        super().save(*args, **kwargs)

    def __str__(self):
        return self.title


class ProductImage(BaseModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="products/gallery/")

    def __str__(self):
        return f"Image for {self.product.title}"


class ProductColor(BaseModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="colors")
    color = models.CharField(max_length=80)
    hex_code = models.CharField(max_length=7)

    def __str__(self):
        return f"{self.color} - {self.product.title}"


class Customer(BaseModel):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="customer")
    phone_number = models.CharField(max_length=20, blank=True)

    def __str__(self):
        return self.user.username


class Comment(BaseModel):
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name="comments")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="comments")
    body = models.TextField()

    def __str__(self):
        return f"Comment by {self.customer}"


class WishList(BaseModel):
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name="wishlist_items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="wishlisted_by")

    class Meta:
        unique_together = ("product", "customer")

    def __str__(self):
        return f"{self.customer} - {self.product}"

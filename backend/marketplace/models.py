from django.db import models
from django.contrib.auth.models import User

class Product(models.Model):
    CONDITION_CHOICES = [
        ('new', 'Like New'),
        ('good', 'Gently Used'),
        ('fair', 'Well Worn'),
    ]

    seller = models.ForeignKey(User, on_delete=models.CASCADE, related_name='products')
    title = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    condition = models.CharField(max_length=10, choices=CONDITION_CHOICES, default='good')
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    contact_info = models.CharField(max_length=100, blank=True, default='')
    is_sold = models.BooleanField(default=False)
    is_promoted = models.BooleanField(default=False)  # Hook for future ads
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
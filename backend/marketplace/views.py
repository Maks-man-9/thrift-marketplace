from django.contrib.auth.models import User
from rest_framework import generics
from .models import Product
from .serializers import ProductSerializer

class ProductListCreateView(generics.ListCreateAPIView):
    queryset = Product.objects.all().order_by('-created_at')
    serializer_class = ProductSerializer

    def perform_create(self, serializer):
        # Temporary until we add real user login in Step 9
        serializer.save(seller=User.objects.first())
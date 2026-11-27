from rest_framework import serializers
from .models import Product

class ProductSerializer(serializers.ModelSerializer):
    seller_username = serializers.ReadOnlyField(source='seller.username')

    class Meta:
        model = Product
        fields = [
            'id', 'seller', 'seller_username', 'title',
            'description', 'price', 'condition', 'image', 'contact_info',
            'is_sold', 'is_promoted', 'created_at'
        ]
        read_only_fields = ['seller']
        
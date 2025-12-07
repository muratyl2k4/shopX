from rest_framework import generics
from .models import Product
from .serializers import ProductSerializer
from shopx.cache import CacheManager, get_or_set_cache


class ProductList(generics.ListAPIView):
    serializer_class = ProductSerializer

    def get_queryset(self):
        cache_key = CacheManager.get_product_key()
        
        queryset = get_or_set_cache(
            cache_key,
            lambda: list(Product.objects.select_related("category").all().values()),
            timeout=CacheManager.TIMEOUT_PRODUCTS
        )
        
        if isinstance(queryset, list):
            return Product.objects.select_related("category").all()
        
        return queryset
        return queryset

from rest_framework import generics, permissions
from rest_framework.response import Response
from .models import Order, OrderItem, CartItem
from .serializers import OrderSerializer, CartItemSerializer
from catalog.models import Product
from django.db import transaction
from shopx.cache import CacheManager


class CartListCreate(generics.ListCreateAPIView):
    serializer_class = CartItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(user=self.request.user).select_related("product", "product__category")

    def perform_create(self, serializer):
        product = Product.objects.get(id=self.request.data.get("product_id"))
        serializer.save(
            user=self.request.user,
            product=product,
            quantity=int(self.request.data.get("quantity", 1))
        )
        CacheManager.invalidate_user_cart(self.request.user.id)


class OrderCreate(generics.CreateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        with transaction.atomic():
            # Fetch cart items with product details
            cart = list(CartItem.objects.select_related("product").filter(user=request.user))
            
            if not cart:
                return Response(
                    {"detail": "Cart is empty"},
                    status=400
                )

            # Create order
            order = Order.objects.create(user=request.user, total=0)
            total = 0
            
            # Create order items from cart
            for item in cart:
                line_total = item.product.price * item.quantity
                OrderItem.objects.create(
                    order=order,
                    product=item.product,
                    price=item.product.price,
                    quantity=item.quantity,
                )
                total += line_total

            # Update order total
            order.total = total
            order.save()
            
            # Clear user's cart
            CartItem.objects.filter(user=request.user).delete()
            
            # Invalidate caches
            CacheManager.invalidate_user_cart(request.user.id)
            CacheManager.invalidate_user_orders(request.user.id)
            
            # Return created order
            serializer = self.get_serializer(order)
            return Response(serializer.data, status=201)

from django.urls import path
from .views import CartListCreate, OrderCreate

urlpatterns = [
    path("cart/", CartListCreate.as_view(), name="cart"),
    path("orders/checkout/", OrderCreate.as_view(), name="checkout"),
]

import graphene
from django.db import transaction
from graphene_django import DjangoObjectType
from .models import Order, OrderItem, CartItem
from catalog.models import Product
from django.contrib.auth.models import User

class OrderItemType(DjangoObjectType):
    class Meta:
        model = OrderItem
        fields = ("product", "price", "quantity")

class OrderType(DjangoObjectType):
    class Meta:
        model = Order
        fields = ("id", "created_at", "total", "items")

class CreateCartItem(graphene.Mutation):
    class Arguments:
        product_id = graphene.Int(required=True)
        quantity = graphene.Int(required=False, default_value=1)

    ok = graphene.Boolean()
    message = graphene.String()

    def mutate(self, info, product_id, quantity):
        user = info.context.user
        if not user or not user.is_authenticated:
            return CreateCartItem(ok=False, message="Authentication required")

        product = Product.objects.filter(id=product_id).first()
        if not product:
            return CreateCartItem(ok=False, message="Product not found")

        CartItem.objects.create(user=user, product=product, quantity=quantity)
        return CreateCartItem(ok=True, message="Added to cart")

class Checkout(graphene.Mutation):
    class Arguments: pass

    order = graphene.Field(OrderType)
    ok = graphene.Boolean()
    message = graphene.String()

    def mutate(self, info):
        user = info.context.user
        if not user or not user.is_authenticated:
            return Checkout(ok=False, message="Authentication required")

        with transaction.atomic():
            cart = list(CartItem.objects.select_related("product").filter(user=user))
            if not cart:
                return Checkout(ok=False, message="Cart is empty")

            order = Order.objects.create(user=user, total=0)
            total = 0
            for item in cart:
                total += item.product.price * item.quantity
                OrderItem.objects.create(
                    order=order,
                    product=item.product,
                    price=item.product.price,
                    quantity=item.quantity,
                )
            order.total = total
            order.save()
            CartItem.objects.filter(user=user).delete()

        return Checkout(ok=True, message="Order created", order=order)

class Mutation(graphene.ObjectType):
    create_cart_item = CreateCartItem.Field()
    checkout = Checkout.Field()

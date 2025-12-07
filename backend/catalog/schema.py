import graphene
from graphene_django import DjangoObjectType
from .models import Product, Category

class CategoryType(DjangoObjectType):
    class Meta:
        model = Category
        fields = ("id", "name")

class ProductType(DjangoObjectType):
    class Meta:
        model = Product
        fields = ("id", "name", "description", "price", "stock", "category")

class Query(graphene.ObjectType):
    products = graphene.List(ProductType)
    product = graphene.Field(ProductType, id=graphene.Int(required=True))

    def resolve_products(root, info):
        return Product.objects.select_related("category").all()

    def resolve_product(root, info, id):
        return Product.objects.select_related("category").filter(id=id).first()

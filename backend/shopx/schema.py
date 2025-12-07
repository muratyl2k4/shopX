import graphene
import catalog.schema as catalog_schema
import orders.schema as orders_schema

class Query(catalog_schema.Query, graphene.ObjectType):
    pass

class Mutation(orders_schema.Mutation, graphene.ObjectType):
    pass

schema = graphene.Schema(query=Query, mutation=Mutation)

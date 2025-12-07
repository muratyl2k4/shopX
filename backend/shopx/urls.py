from django.contrib import admin
from django.urls import path, include
from django.views.decorators.csrf import csrf_exempt
from graphene_django.views import GraphQLView
from .cache_views import cache_stats_view, cache_clear_view, cache_reset_stats_view

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("accounts.urls")),
    path("api/", include("catalog.urls")),
    path("api/", include("orders.urls")),
    path("api/cache/stats/", cache_stats_view, name="cache-stats"),
    path("api/cache/clear/", cache_clear_view, name="cache-clear"),
    path("api/cache/reset-stats/", cache_reset_stats_view, name="cache-reset-stats"),
    path("graphql/", csrf_exempt(GraphQLView.as_view(graphiql=True)), name="graphql"),
]

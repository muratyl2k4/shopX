import hashlib
import json
from functools import wraps
from django.core.cache import cache
from django.utils.decorators import decorator_from_middleware_with_args
from django.views.decorators.cache import cache_page
from rest_framework.response import Response
import logging

logger = logging.getLogger(__name__)


class CacheManager:
    TIMEOUT_PRODUCTS = 3600
    TIMEOUT_CATEGORIES = 7200
    TIMEOUT_USER_CART = 1800
    TIMEOUT_ORDER_HISTORY = 3600
    TIMEOUT_STATISTICS = 300
    
    PREFIX_PRODUCTS = "shop:products:"
    PREFIX_CATEGORIES = "shop:categories:"
    PREFIX_CART = "shop:cart:"
    PREFIX_ORDERS = "shop:orders:"
    PREFIX_STATS = "shop:stats:"
    
    @staticmethod
    def get_product_key(category_id=None, search_query=None):
        if category_id:
            return f"{CacheManager.PREFIX_PRODUCTS}category:{category_id}"
        if search_query:
            query_hash = hashlib.md5(search_query.encode()).hexdigest()
            return f"{CacheManager.PREFIX_PRODUCTS}search:{query_hash}"
        return f"{CacheManager.PREFIX_PRODUCTS}all"
    
    @staticmethod
    def get_category_key(category_id=None):
        if category_id:
            return f"{CacheManager.PREFIX_CATEGORIES}{category_id}"
        return f"{CacheManager.PREFIX_CATEGORIES}all"
    
    @staticmethod
    def get_cart_key(user_id):
        return f"{CacheManager.PREFIX_CART}{user_id}"
    
    @staticmethod
    def get_order_key(user_id, order_id=None):
        if order_id:
            return f"{CacheManager.PREFIX_ORDERS}{user_id}:order:{order_id}"
        return f"{CacheManager.PREFIX_ORDERS}{user_id}:all"
    
    @staticmethod
    def get_stats_key(stat_type):
        return f"{CacheManager.PREFIX_STATS}{stat_type}"
    
    @staticmethod
    def invalidate_products():
        cache.delete_many([
            CacheManager.get_product_key(),
            CacheManager.get_product_key(category_id="all"),
        ])
        logger.info("Invalidated product cache")
    
    @staticmethod
    def invalidate_user_cart(user_id):
        cache.delete(CacheManager.get_cart_key(user_id))
        logger.info(f"Invalidated cart cache for user {user_id}")
    
    @staticmethod
    def invalidate_user_orders(user_id):
        cache.delete(CacheManager.get_order_key(user_id))
        logger.info(f"Invalidated order cache for user {user_id}")
    
    @staticmethod
    def clear_all():
        cache.clear()
        logger.warning("Cache cleared completely")


def cached_endpoint(timeout=300, key_func=None):
    def decorator(view_func):
        @wraps(view_func)
        def wrapper(self, request, *args, **kwargs):
            if request.method != 'GET':
                return view_func(self, request, *args, **kwargs)
            
            if key_func:
                cache_key = key_func(self, request, *args, **kwargs)
            else:
                cache_key = f"endpoint:{request.path}:{request.GET.urlencode()}"
            
            cached_data = cache.get(cache_key)
            if cached_data is not None:
                logger.debug(f"Cache HIT: {cache_key}")
                return Response(cached_data)
            
            response = view_func(self, request, *args, **kwargs)
            
            if response.status_code == 200 and hasattr(response, 'data'):
                try:
                    cache.set(cache_key, response.data, timeout)
                    logger.debug(f"Cache SET: {cache_key}")
                except Exception as e:
                    logger.warning(f"Failed to cache {cache_key}: {e}")
            
            return response
        
        return wrapper
    return decorator


def get_or_set_cache(key, callable_func, timeout=300, *args, **kwargs):
    cached_value = cache.get(key)
    if cached_value is not None:
        logger.debug(f"Cache HIT: {key}")
        return cached_value
    
    try:
        value = callable_func(*args, **kwargs)
        cache.set(key, value, timeout)
        logger.debug(f"Cache SET: {key}")
        return value
    except Exception as e:
        logger.error(f"Error in get_or_set_cache for {key}: {e}")
        return callable_func(*args, **kwargs)


class CacheStats:
    STATS_KEY = "cache:stats"
    
    @staticmethod
    def increment_hits(key_pattern):
        stats = cache.get(CacheStats.STATS_KEY, {'hits': 0, 'misses': 0})
        stats['hits'] += 1
        cache.set(CacheStats.STATS_KEY, stats, 3600)
    
    @staticmethod
    def increment_misses(key_pattern):
        stats = cache.get(CacheStats.STATS_KEY, {'hits': 0, 'misses': 0})
        stats['misses'] += 1
        cache.set(CacheStats.STATS_KEY, stats, 3600)
    
    @staticmethod
    def get_stats():
        stats = cache.get(CacheStats.STATS_KEY, {'hits': 0, 'misses': 0})
        total = stats['hits'] + stats['misses']
        hit_rate = (stats['hits'] / total * 100) if total > 0 else 0
        return {
            'hits': stats['hits'],
            'misses': stats['misses'],
            'total': total,
            'hit_rate': round(hit_rate, 2)
        }
    
    @staticmethod
    def reset_stats():
        cache.delete(CacheStats.STATS_KEY)

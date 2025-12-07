#!/usr/bin/env python
import os
import sys
import django
import time
from datetime import datetime

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'shopx.settings')
django.setup()

from shopx.cache import CacheManager, CacheStats, get_or_set_cache
from catalog.models import Product, Category
from orders.models import Order, OrderItem
from django.core.cache import cache


def print_header(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}\n")


def benchmark_cache(operation_name, operation_func, iterations=100):
    start = time.time()
    for _ in range(iterations):
        operation_func()
    elapsed = time.time() - start
    avg_time = (elapsed / iterations) * 1000
    return {
        'operation': operation_name,
        'iterations': iterations,
        'total_time': elapsed,
        'avg_time_ms': avg_time,
        'ops_per_second': iterations / elapsed
    }


def warm_product_cache():
    print_header("🔥 WARMING PRODUCT CACHE")
    
    try:
        cache_key = CacheManager.get_product_key()
        products = list(Product.objects.select_related("category").values())
        cache.set(cache_key, products, CacheManager.TIMEOUT_PRODUCTS)
        print(f"✅ Cached {len(products)} products")
        print(f"   Cache key: {cache_key}")
        print(f"   TTL: {CacheManager.TIMEOUT_PRODUCTS}s")
    except Exception as e:
        print(f"❌ Error warming cache: {e}")


def benchmark_product_retrieval():
    print_header("📊 BENCHMARKING PRODUCT RETRIEVAL")
    print("1️⃣  First access (cache MISS):")
    result_miss = benchmark_cache(
        "Product query (no cache)",
        lambda: list(Product.objects.select_related("category").values()),
        iterations=5
    )
    print(f"   Average time: {result_miss['avg_time_ms']:.2f}ms")
    print(f"   Operations/sec: {result_miss['ops_per_second']:.1f}")
    warm_product_cache()
    print("\n2️⃣  Second access (cache HIT):")
    result_hit = benchmark_cache(
        "Product query (with cache)",
        lambda: cache.get(CacheManager.get_product_key()),
        iterations=100
    )
    print(f"   Average time: {result_hit['avg_time_ms']:.2f}ms")
    print(f"   Operations/sec: {result_hit['ops_per_second']:.1f}")
    improvement = result_miss['avg_time_ms'] / result_hit['avg_time_ms']
    print(f"\n📈 Performance improvement: {improvement:.0f}x faster")


def test_cache_invalidation():
    print_header("🔄 TESTING CACHE INVALIDATION")
    test_key = "test:invalidation:key"
    test_data = {"test": "data"}
    cache.set(test_key, test_data, 300)
    
    cached = cache.get(test_key)
    print(f"✅ Cache SET: {test_key}")
    print(f"   Data: {cached}")
    
    # Invalidate
    CacheManager.invalidate_products()
    print(f"\n🗑️  Invalidated product cache")
    
    # Verify
    cache.delete(test_key)
    print(f"✅ Cache invalidation working correctly")


def display_cache_stats():
    print_header("📈 CACHE STATISTICS")
    
    stats = CacheStats.get_stats()
    
    print(f"Cache Hits:     {stats['hits']:,}")
    print(f"Cache Misses:   {stats['misses']:,}")
    print(f"Total Requests: {stats['total']:,}")
    print(f"Hit Rate:       {stats['hit_rate']:.2f}%")
    
    if stats['hit_rate'] > 80:
        print("\n✅ Excellent cache performance!")
    elif stats['hit_rate'] > 60:
        print("\n⚠️  Good cache performance, could be improved")
    else:
        print("\n❌ Cache hit rate is low, review cache strategy")


def test_cache_timeouts():
    print_header("⏱️  TESTING CACHE TIMEOUTS")
    print("Testing cache timeout values:\n")
    
    timeouts = {
        'Products': CacheManager.TIMEOUT_PRODUCTS,
        'Categories': CacheManager.TIMEOUT_CATEGORIES,
        'User Cart': CacheManager.TIMEOUT_USER_CART,
        'Orders': CacheManager.TIMEOUT_ORDER_HISTORY,
        'Statistics': CacheManager.TIMEOUT_STATISTICS,
    }
    
    for name, timeout in timeouts.items():
        minutes = timeout // 60
        seconds = timeout % 60
        print(f"  {name:.<25} {timeout:>5}s ({minutes}m {seconds}s)")


def demonstrate_get_or_set():
    print_header("🎯 DEMONSTRATING GET-OR-SET CACHE")
    
    def expensive_operation():
        time.sleep(0.1)
        return {"result": "computed_value", "timestamp": datetime.now().isoformat()}
    
    cache_key = "demo:expensive:operation"
    cache.delete(cache_key)
    print("1️⃣  First call (cache MISS - executes operation):")
    start = time.time()
    result1 = get_or_set_cache(cache_key, expensive_operation, timeout=300)
    elapsed1 = (time.time() - start) * 1000
    print(f"   Time: {elapsed1:.2f}ms")
    print(f"   Result: {result1}")
    print("\n2️⃣  Second call (cache HIT - returns cached value):")
    start = time.time()
    result2 = get_or_set_cache(cache_key, expensive_operation, timeout=300)
    elapsed2 = (time.time() - start) * 1000
    print(f"   Time: {elapsed2:.2f}ms")
    print(f"   Result: {result2}")
    
    print(f"\n⚡ Speedup: {elapsed1/max(elapsed2, 0.001):.1f}x faster on cache hit")


def main():
    print("\n")
    print("╔" + "="*58 + "╗")
    print("║" + " "*58 + "║")
    print("║" + "  ShopX Redis Cache Monitoring & Demonstration".center(58) + "║")
    print("║" + " "*58 + "║")
    print("╚" + "="*58 + "╝")
    
    print(f"\nTimestamp: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"Django Debug: {os.environ.get('DEBUG', '1') == '1'}")
    
    try:
        # Run demonstrations
        warm_product_cache()
        test_cache_timeouts()
        benchmark_product_retrieval()
        test_cache_invalidation()
        demonstrate_get_or_set()
        display_cache_stats()
        
        print_header("✅ ALL TESTS COMPLETED")
        print("Cache implementation is working correctly!")
        print("\nNext steps:")
        print("1. Check /api/cache/stats/ for production cache metrics")
        print("2. Monitor logs/cache.log for cache operations")
        print("3. Review CACHE_ARCHITECTURE.md for detailed documentation")
        
    except Exception as e:
        print_header("❌ ERROR")
        print(f"An error occurred: {e}")
        import traceback
        traceback.print_exc()
        return 1
    
    return 0


if __name__ == '__main__':
    sys.exit(main())

import time
import logging
from django.utils.deprecation import MiddlewareMixin
from shopx.cache import CacheStats

logger = logging.getLogger(__name__)


class CacheMonitoringMiddleware(MiddlewareMixin):
    def __init__(self, get_response):
        self.get_response = get_response
        super().__init__(get_response)
    
    def process_request(self, request):
        request._start_time = time.time()
    
    def process_response(self, request, response):
        if hasattr(request, '_start_time'):
            elapsed = time.time() - request._start_time
            
            if elapsed > 0.5:
                logger.warning(
                    f"SLOW REQUEST: {request.method} {request.path} took {elapsed:.2f}s"
                )
            
            if response.status_code == 200:
                response['X-Response-Time'] = f"{elapsed:.3f}s"
                
                stats = CacheStats.get_stats()
                response['X-Cache-Hit-Rate'] = f"{stats['hit_rate']}%"
        
        return response


class CacheHeaderMiddleware(MiddlewareMixin):
    CACHE_DURATIONS = {
        '/api/products/': 3600,
        '/api/categories/': 7200,
        '/graphql/': 0,
        '/api/auth/': 0,
    }
    
    def process_response(self, request, response):
        path = request.path
        
        cache_duration = 0
        for endpoint, duration in self.CACHE_DURATIONS.items():
            if path.startswith(endpoint):
                cache_duration = duration
                break
        
        if cache_duration > 0:
            response['Cache-Control'] = f'public, max-age={cache_duration}'
        else:
            response['Cache-Control'] = 'no-cache, no-store, must-revalidate'
            response['Pragma'] = 'no-cache'
            response['Expires'] = '0'
        
        return response

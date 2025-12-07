from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from shopx.cache import CacheManager, CacheStats
import logging

logger = logging.getLogger(__name__)


@api_view(['GET'])
@permission_classes([IsAdminUser])
def cache_stats_view(request):
    stats = CacheStats.get_stats()
    return Response({
        'status': 'success',
        'cache_stats': stats,
        'message': f"Cache hit rate: {stats['hit_rate']}%"
    })


@api_view(['POST'])
@permission_classes([IsAdminUser])
def cache_clear_view(request):
    target = request.data.get('target', 'all')
    
    try:
        if target == 'products':
            CacheManager.invalidate_products()
            message = "Product cache cleared"
        elif target == 'all':
            CacheManager.clear_all()
            message = "All caches cleared"
        else:
            return Response(
                {'error': f'Unknown cache target: {target}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        return Response({
            'status': 'success',
            'message': message
        })
    except Exception as e:
        logger.error(f"Cache clear error: {e}")
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAdminUser])
def cache_reset_stats_view(request):
    CacheStats.reset_stats()
    return Response({
        'status': 'success',
        'message': 'Cache statistics reset'
    })

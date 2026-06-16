import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class CacheInterceptor implements HttpInterceptor {
  
  private cache = new Map<string, any>();
  
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    

    if (req.method !== 'GET') {
      return next.handle(req);
    }
    
    // Check if we have a cached response
    const cachedResponse = this.cache.get(req.url);
    if (cachedResponse) {
      console.log('📦 Returning cached data for:', req.url);
      return of(cachedResponse);
    }
    
    // If not cached, make request and cache response
    return next.handle(req).pipe(
      tap(event => {
        if (event instanceof HttpResponse) {
          console.log(' Caching response for:', req.url);
          this.cache.set(req.url, event);
        }
      })
    );
  }
}
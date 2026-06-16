import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const getUser = localStorage.getItem('currentUser');


    if(getUser) {
      const user = JSON.parse(getUser);
      const token = user.token;

      if(token) {
         const authreq = request.clone({
        headers : request.headers.set('Authorization' , `Bearer ${token}`)
      })
       console.log('Auth token added for the user ' , user.fullName);
      return next.handle(authreq);
      }
    }
    return next.handle(request);
  }
}
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, Observable, throwError } from "rxjs";

@Injectable()

export class ErrorInterceptor implements HttpInterceptor {

    constructor(private router: Router) { }

    intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {


        return next.handle(req).pipe(
            catchError((error: HttpErrorResponse) => {
                let errorMessage = '';

                if (error.error instanceof ErrorEvent) {
                    errorMessage = `client error : ${error.error.message}`;
                    console.error('client error : ', errorMessage);
                }
                else {
                    errorMessage = `server error : ${error.status} - ${error.message}`;
                    console.error('server error : ', errorMessage);



                    // now thiss will handle specific http errors 


                    switch (error.status) {


                        case 401:
                            console.log('Not authenticated - redirecting to login...');
                            localStorage.removeItem('currentUser');
                            this.router.navigate(['/login']);
                            break;

                        case 403:
                            console.log('Access denied - you do not have permission');

                            break;

                        case 0:
                            // ✅ Only alert for YOUR backend, not external APIs
                            if (req.url.includes('localhost:5000')) {
                                alert('Cannot connect to server. Make sure backend is running on port 5000');
                            }
                            break;
                    }
                }

                return throwError(() => error)
            })
        )

    }
}
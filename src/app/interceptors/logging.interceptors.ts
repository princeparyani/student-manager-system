import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { error } from "console";
import { Observable, tap } from "rxjs";

@Injectable()

export class LoggingInterceptor implements HttpInterceptor {

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        const StartTime = Date.now();

        const method = request.method;

        const url = request.url;

        console.log(`Request started : [${method}] ${url} -- request sent `);

        return next.handle(request).pipe(
            tap({
                next: (event) => {
                    if (event instanceof HttpResponse) {
                        const EndTime = Date.now();
                        const duration = EndTime - StartTime;
                        console.log(`Request completed : [${method}] ${url}- success (${duration}-ms)`, event.body);
                    }
                },
                error : (error) => {
                    const EndTime = Date.now();
                    const duration = EndTime - StartTime;
                    console.error(`[${method}] ${url} - Failed (${duration}ms)`, error);
                }
            })
        );
    }
}
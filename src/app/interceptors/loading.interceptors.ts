import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { finalize, Observable } from "rxjs";
import { Student } from "../services/student";

@Injectable()

export class LoadingInterceptors implements HttpInterceptor {

    private totalRequest = 0;

    constructor(private studentService : Student){}

    intercept(request : HttpRequest<any> , next : HttpHandler): Observable<HttpEvent<any>> {
         this.totalRequest++;
         this.studentService.setLoading(true);

         console.log(`loading started (${this.totalRequest} requests)` );


         return next.handle(request).pipe(
             finalize(() => {
                 this.totalRequest--;
                 if (this.totalRequest === 0) {
                     this.studentService.setLoading(false);
                     console.log('loading finished');
                 }
             })
         );
    }
}
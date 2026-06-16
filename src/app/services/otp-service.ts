import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OTPService {

  private baseUrl = 'http://localhost:5000/api';


  constructor(private http: HttpClient) {

  }

  sendOtp(phoneNumber: string) {
    return this.http.post(`${this.baseUrl}/otp/send`, { phoneNumber });
  }

  verifyOtp(phoneNumber: string, otp: string) {
    return this.http.post(`${this.baseUrl}/otp/verify`, { phoneNumber, otp });
  }

  resendOtp(phoneNumber: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/otp/resend`, { phoneNumber });
  }

}

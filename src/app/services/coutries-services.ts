import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';

export interface Countries {
  name: string;
  code: string;
}

export interface StateItem {
  name: string;
  code: string;
}

@Injectable({
  providedIn: 'root',
})
export class CoutriesServices {

  // Use your backend proxy instead of direct API calls
  private backendUrl = 'http://localhost:5000/api/countries';

  private countriesCache: Countries[] | null = null;
  private statesCache: { [countryName: string]: StateItem[] } = {};

  constructor(private http: HttpClient) {}

  getCountries(): Observable<Countries[]> {
    // Return cache if available
    if (this.countriesCache && this.countriesCache.length > 0) {
      return of(this.countriesCache);
    }

    //  Call YOUR backend - no CORS issue
    return this.http.get<Countries[]>(`${this.backendUrl}`).pipe(
      map(countries => {
        this.countriesCache = countries;
        return countries;
      }),
      catchError(err => {
        console.error('Countries API failed:', err);
        return of(this.getFallbackCountries());
      })
    );
  }

  getStates(countryName: string): Observable<StateItem[]> {
    if (this.statesCache[countryName]) {
      return of(this.statesCache[countryName]);
    }

    //  Call YOUR backend proxy for states
    return this.http.post<StateItem[]>(`${this.backendUrl}/states`, {
      country: countryName
    }).pipe(
      map(states => {
        this.statesCache[countryName] = states;
        return states;
      }),
      catchError(err => {
        console.error('States API failed for', countryName, err);
        return of([]);
      })
    );
  }

  getCountryNameByCode(code: string): string {
    if (!this.countriesCache || this.countriesCache.length === 0) return '';
    const country = this.countriesCache.find(c => c.code === code);
    return country ? country.name : '';
  }

  private getFallbackCountries(): Countries[] {
    return [
      { name: 'Afghanistan', code: 'AF' },
      { name: 'Australia', code: 'AU' },
      { name: 'Bangladesh', code: 'BD' },
      { name: 'Brazil', code: 'BR' },
      { name: 'Canada', code: 'CA' },
      { name: 'China', code: 'CN' },
      { name: 'France', code: 'FR' },
      { name: 'Germany', code: 'DE' },
      { name: 'India', code: 'IN' },
      { name: 'Italy', code: 'IT' },
      { name: 'Japan', code: 'JP' },
      { name: 'Nepal', code: 'NP' },
      { name: 'Pakistan', code: 'PK' },
      { name: 'Portugal', code: 'PT' },
      { name: 'Russia', code: 'RU' },
      { name: 'Singapore', code: 'SG' },
      { name: 'South Africa', code: 'ZA' },
      { name: 'Spain', code: 'ES' },
      { name: 'Sri Lanka', code: 'LK' },
      { name: 'United Arab Emirates', code: 'AE' },
      { name: 'United Kingdom', code: 'GB' },
      { name: 'United States', code: 'US' },
    ].sort((a, b) => a.name.localeCompare(b.name));
  }
}
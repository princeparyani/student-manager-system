import { HttpClient } from "@angular/common/http";
import { computed, Inject, inject, Injectable, signal } from "@angular/core";
import { sign } from "crypto";

export interface PaginatedResponse<T> {
    item : T[];
    total : number,
    pages : number,
    pagesSize : number,
    totalPages : number
}

@Injectable({providedIn : 'root'})

export class PaginationService {
    private http = inject(HttpClient);

    createPaginationResources<T>(apiUrl : string , initialPages : number = 1 , initialPagesSize : number = 10) {
    const item = signal<T[]>([]);
    const total = signal<number>(0);
    const currentPage = signal<number>(initialPages);
    const pagesSize = signal<number>(initialPagesSize);
    const isLoading = signal<boolean>(false);
    const error = signal<string | null>(null);
    
    
    const totalPages = computed(()  => Math.ceil(total()/pagesSize()))
    const hasNextPage = computed(() => currentPage() < totalPages())
    const hasPreviousPage = computed(() => currentPage() > 1);
    const startIndex = computed(() => (currentPage() - 1)* pagesSize()  + 1);
   }
}
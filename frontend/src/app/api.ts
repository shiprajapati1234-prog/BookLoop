import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);

  register(data: object) {
    return this.http.post('/api/register', data);
  }

  login(data: object) {
    return this.http.post<{ token: string; name: string; id: number }>('/api/login', data);
  }

  books(q = '') {
    return this.http.get<any[]>('/api/books', { params: { q } });
  }
  private auth() {
    return { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
  }

  addBook(data: object) {
    return this.http.post('/api/books', data, this.auth());
  }
}

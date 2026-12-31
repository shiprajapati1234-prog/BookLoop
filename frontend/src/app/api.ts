import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);

  private auth() {
    return { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
  }

  register(data: object) {
    return this.http.post('/api/register', data);
  }
  login(data: object) {
    return this.http.post<{ token: string; name: string; id: number }>('/api/login', data);
  }
  books(q = '') {
    return this.http.get<any[]>('/api/books', { params: { q } });
  }
  book(id: number) {
    return this.http.get<any>(`/api/books/${id}`);
  }
  addBook(data: object) {
    return this.http.post('/api/books', data, this.auth());
  }
  relist(id: number, data: object) {
    return this.http.post(`/api/books/${id}/relist`, data, this.auth());
  }
  requestBook(id: number) {
    return this.http.post(`/api/books/${id}/request`, {}, this.auth());
  }
  requests() {
    return this.http.get<any[]>('/api/requests', this.auth());
  }
  answer(id: number, action: 'accept' | 'reject') {
    return this.http.post(`/api/requests/${id}/${action}`, {}, this.auth());
  }
  journey(id: number) {
    return this.http.get<any[]>(`/api/books/${id}/journey`);
  }
  addNote(id: number, note: string) {
    return this.http.post(`/api/books/${id}/journey`, { note }, this.auth());
  }
}
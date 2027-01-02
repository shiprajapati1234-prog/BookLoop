import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  loggedIn = signal(!!localStorage.getItem('token'));

  saveToken(token: string) {
    localStorage.setItem('token', token);
    this.loggedIn.set(true);
  }
  logout() {
    localStorage.removeItem('token');
    this.loggedIn.set(false);
  }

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
  editBook(id: number, data: object) {
    return this.http.put(`/api/books/${id}`, data, this.auth());
  }
  deleteBook(id: number) {
    return this.http.delete(`/api/books/${id}`, this.auth());
  }
  me() {
    return this.http.get<any>('/api/me', this.auth());
  }
  setMyPhoto(photo: string) {
    return this.http.put<any>('/api/me/photo', { photo }, this.auth());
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
// Shrinks a chosen picture so that large phone photos can be saved too
export async function shrinkImage(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 800 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

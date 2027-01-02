import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';

interface BookRequest {
  id: number;
  title: string;
  status: string;
  incoming: boolean;
  contact?: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private http = inject(HttpClient);
  requests = signal<BookRequest[]>([]);
  message = signal('');

  constructor() {
    this.load();
  }

  private auth() {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
  }

  load() {
    this.http.get<BookRequest[]>('/api/requests', this.auth()).subscribe({
      next: (data) => this.requests.set(data),
      error: (err) =>
        this.message.set(err.error?.error ?? 'Could not load requests'),
    });
  }

  answer(id: number, action: 'accept' | 'reject') {
    this.http
      .post(`/api/requests/${id}/${action}`, {}, this.auth())
      .subscribe({
        next: () => this.load(),
        error: (err) =>
          this.message.set(err.error?.error ?? 'Something went wrong'),
      });
  }
}
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Api, shrinkImage } from '../../api';
import { BookCard } from '../../components/book-card/book-card';

interface BookRequest {
  id: number;
  title: string;
  status: string;
  incoming: boolean;
  contact?: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, BookCard],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private api = inject(Api);
  private router = inject(Router);
  profile = signal<any>(null);
  requests = signal<BookRequest[]>([]);
  message = signal('');
  groups = [
    { type: 'exchange', heading: 'Books for Exchange' },
    { type: 'donate', heading: 'Books for Donation' },
    { type: 'sell', heading: 'Books for Sale' },
  ];

  constructor() {
    this.load();
  }

  load() {
    this.api.me().subscribe({
      next: (data) => this.profile.set(data),
      error: (err) => this.fail(err),
    });
    this.api.requests().subscribe({
      next: (data) => this.requests.set(data),
      error: (err) => this.fail(err),
    });
  }

  private fail(err: any) {
    if (err.status === 401) {
      // not logged in, or the login is more than a day old
      this.api.logout();
      this.router.navigate(['/login']);
    } else {
      this.message.set(err.error?.error ?? 'Something went wrong');
    }
  }

  booksOf(type: string): any[] {
    return this.profile().books.filter((book: any) => book.type === type);
  }

  async changePhoto(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      this.api.setMyPhoto(await shrinkImage(file)).subscribe({
        next: (data) => this.profile.set(data),
        error: (err) => this.fail(err),
      });
    } catch {
      this.message.set('That file is not a picture.');
    }
  }

  remove(book: any) {
    if (!confirm(`Delete "${book.title}"?`)) return;
    this.api.deleteBook(book.id).subscribe({
      next: () => this.load(),
      error: (err) => this.fail(err),
    });
  }

  answer(id: number, action: 'accept' | 'reject') {
    this.api.answer(id, action).subscribe({
      next: () => this.load(),
      error: (err) => this.fail(err),
    });
  }
}

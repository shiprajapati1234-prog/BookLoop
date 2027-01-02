import { Component, inject, signal } from '@angular/core';
import { BookCard } from '../../components/book-card/book-card';
import { Api } from '../../api';

@Component({
  selector: 'app-search',
  imports: [BookCard],
  templateUrl: './search.html',
  styleUrl: './search.css',
})
export class Search {
  private api = inject(Api);
  books = signal<any[]>([]);
  message = signal('');

  constructor() {
    this.find('', '');
  }

  find(text: string, type: string) {
    this.message.set('Searching...');
    this.api.books(text).subscribe({
      next: (list) => {
        const result = type ? list.filter((book) => book.type === type) : list;
        this.books.set(result);
        this.message.set(result.length ? '' : 'No books found.');
      },
      error: () => this.message.set('Could not load books.'),
    });
  }
}
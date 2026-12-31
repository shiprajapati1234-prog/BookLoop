import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Api } from '../../api';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private api = inject(Api);
  books = signal<any[]>([]);
  message = signal('Loading books...');

  constructor() {
    this.api.books().subscribe({
      next: (list) => {
        this.books.set(list);
        this.message.set(list.length ? '' : 'No books yet.');
      },
      error: () => this.message.set('Could not load books.'),
    });
  }
}
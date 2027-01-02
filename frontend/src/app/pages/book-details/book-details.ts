import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Api } from '../../api';

@Component({
  selector: 'app-book-details',
  imports: [],
  templateUrl: './book-details.html',
  styleUrl: './book-details.css',
})
export class BookDetails {
  private api = inject(Api);
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  book = signal<any>(null);
  notes = signal<any[]>([]);
  message = signal('');

  constructor() {
    this.api.book(this.id).subscribe({
      next: (data) => this.book.set(data),
      error: () => this.message.set('Could not load this book.'),
    });
    this.loadNotes();
  }

  loadNotes() {
    this.api.journey(this.id).subscribe({
      next: (list: any) => this.notes.set(list),
      error: () => this.message.set('Could not load the Book Journey.'),
    });
  }

  requestBook() {
    this.api.requestBook(this.id).subscribe({
      next: () => this.message.set('Request sent!'),
           error: (e) => this.message.set(e.error?.error || 'Could not send the request.'),
    });
  }

  addNote(box: HTMLTextAreaElement) {
    const note = box.value.trim();
    if (!note) return;
    this.api.addNote(this.id, note).subscribe({
      next: () => {
        box.value = '';
        this.loadNotes();
      },
               error: (e) => this.message.set(e.error?.error || 'Could not add the note.'),
    });
  }
}
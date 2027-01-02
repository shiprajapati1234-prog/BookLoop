import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Api, shrinkImage } from '../../api';

// Used for both adding a book and editing one (/edit-book/:id)
@Component({
  selector: 'app-add-book',
  imports: [ReactiveFormsModule],
  templateUrl: './add-book.html',
  styleUrl: './add-book.css',
})
export class AddBook {
  private api = inject(Api);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  message = signal('');
  photo = signal('');

  form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    author: ['', Validators.required],
    type: ['sell', Validators.required],
    condition: ['Good', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
  });

  constructor() {
    if (!this.api.loggedIn()) {
      this.router.navigate(['/login']);
    } else if (this.id) {
      this.api.book(this.id).subscribe({
        next: (book) => {
          this.form.patchValue({ ...book, condition: book.condition || 'Good' });
          this.photo.set(book.photo || '');
        },
        error: () => this.message.set('Could not load this book.'),
      });
    }
  }

  async pick(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      this.photo.set(await shrinkImage(file));
      this.message.set('');
    } catch {
      this.message.set('That file is not a picture.');
    }
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const data = { ...this.form.getRawValue(), photo: this.photo() };
    const save = this.id ? this.api.editBook(this.id, data) : this.api.addBook(data);
    save.subscribe({
      // Home shows the new book straight away; edits go back to the profile
      next: () => this.router.navigate([this.id ? '/dashboard' : '/']),
      error: (err) => this.message.set(err.error?.error ?? 'Something went wrong'),
    });
  }
}

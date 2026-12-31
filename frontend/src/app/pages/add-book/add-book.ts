import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Api } from '../../api';

@Component({
  selector: 'app-add-book',
  imports: [ReactiveFormsModule],
  templateUrl: './add-book.html',
  styleUrl: './add-book.css',
})
export class AddBook {
  private api = inject(Api);
  private fb = inject(FormBuilder);
  message = signal('');

  form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    author: ['', Validators.required],
    type: ['sell', Validators.required],
    price: [0, [Validators.required, Validators.min(0)]],
  });

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const data = this.form.getRawValue();
    if (data.type !== 'sell') data.price = 0;

    this.api.addBook(data).subscribe({
      next: () => {
        this.message.set('Book added!');
        this.form.reset();
      },
      error: (err) =>
        this.message.set(err.error?.error ?? 'Something went wrong'),
    });
  }
}
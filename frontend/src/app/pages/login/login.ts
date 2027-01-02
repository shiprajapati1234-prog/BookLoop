import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Api } from '../../api';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private api = inject(Api);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  message = signal('');

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.api.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.api.saveToken(res.token);
        this.router.navigate(['/dashboard']);
      },
      error: (err) =>
        this.message.set(err.error?.error ?? 'Something went wrong'),
    });
  }
}
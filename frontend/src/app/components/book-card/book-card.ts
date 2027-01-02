import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-book-card',
  imports: [RouterLink],
  templateUrl: './book-card.html',
  styleUrl: './book-card.css',
})
export class BookCard {
  book = input.required<any>();
  labels: Record<string, string> = { sell: 'Sale', exchange: 'Exchange', donate: 'Donate' };
}

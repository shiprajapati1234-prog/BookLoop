import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Search } from './pages/search/search';
import { BookDetails } from './pages/book-details/book-details';
import { Register } from './pages/register/register';
import { Login } from './pages/login/login';
import { AddBook } from './pages/add-book/add-book';
import { Dashboard } from './pages/dashboard/dashboard';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'search', component: Search },
  { path: 'books/:id', component: BookDetails },
  { path: 'register', component: Register },
  { path: 'login', component: Login },
  { path: 'add-book', component: AddBook },
  { path: 'edit-book/:id', component: AddBook },
  { path: 'dashboard', component: Dashboard },
];
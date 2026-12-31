import { Routes } from '@angular/router';
import { Register } from './pages/register/register';
import { Login } from './pages/login/login';
import { AddBook } from './pages/add-book/add-book';
import { Dashboard } from './pages/dashboard/dashboard';

export const routes: Routes = [
  { path: 'register', component: Register },
  { path: 'login', component: Login },
  { path: 'add-book', component: AddBook },
  { path: 'dashboard', component: Dashboard },
];
import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { Store } from './core/store';
import { Shell } from './layout/shell';
import { AdminShell } from './layout/admin-shell';

const authGuard: CanActivateFn = () => {
  const store = inject(Store);
  return store.user() ? true : inject(Router).createUrlTree(['/welcome']);
};

export const routes: Routes = [
  { path: 'welcome', loadComponent: () => import('./pages/welcome').then(m => m.Welcome) },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      { path: 'home', loadComponent: () => import('./pages/home').then(m => m.Home) },
      { path: 'plan', loadComponent: () => import('./pages/plan').then(m => m.Plan) },
      { path: 'route', data: { live: false }, loadComponent: () => import('./pages/route-results').then(m => m.RouteResults) },
      { path: 'nearby', data: { live: true }, loadComponent: () => import('./pages/route-results').then(m => m.RouteResults) },
      { path: 'outlet/:id', loadComponent: () => import('./pages/outlet-detail').then(m => m.OutletDetail) },
      { path: 'book/:id', loadComponent: () => import('./pages/booking').then(m => m.BookingPage) },
      { path: 'pay/:id', loadComponent: () => import('./pages/payment').then(m => m.Payment) },
      { path: 'review/:id', loadComponent: () => import('./pages/review').then(m => m.ReviewPage) },
      { path: 'bookings', loadComponent: () => import('./pages/bookings').then(m => m.Bookings) },
      { path: 'journeys', loadComponent: () => import('./pages/journeys').then(m => m.Journeys) },
      { path: 'profile', loadComponent: () => import('./pages/profile').then(m => m.Profile) },
      { path: 'notification', loadComponent: () => import('./pages/notification').then(m => m.NotificationPage) },
    ],
  },
  {
    path: 'admin',
    component: AdminShell,
    children: [
      { path: '', loadComponent: () => import('./pages/admin/dashboard').then(m => m.AdminDashboard) },
      { path: 'outlets', loadComponent: () => import('./pages/admin/outlets').then(m => m.AdminOutlets) },
      { path: 'partnerships', loadComponent: () => import('./pages/admin/partnerships').then(m => m.AdminPartnerships) },
      { path: 'offers', loadComponent: () => import('./pages/admin/offers').then(m => m.AdminOffers) },
      { path: 'customers', loadComponent: () => import('./pages/admin/customers').then(m => m.AdminCustomers) },
      { path: 'customers/:id', loadComponent: () => import('./pages/admin/customer-detail').then(m => m.AdminCustomerDetail) },
    ],
  },
  { path: '**', redirectTo: 'home' },
];

import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { OnboardingStateService } from './features/onboarding/onboarding-state.service';

// Until onboarding is completed once, everything routes to the wizard.
const onboardingGuard = () => {
  const onboarding = inject(OnboardingStateService);
  return onboarding.isComplete() ? true : inject(Router).createUrlTree(['/onboarding']);
};

export const routes: Routes = [
  {
    path: 'onboarding',
    loadComponent: () =>
      import('./features/onboarding/onboarding.page').then((m) => m.OnboardingPage),
  },
  {
    path: 'tabs',
    canActivate: [onboardingGuard],
    loadComponent: () => import('./shell/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'discover',
        loadComponent: () =>
          import('./features/discovery/discovery.page').then((m) => m.DiscoveryPage),
      },
      {
        path: 'bookings',
        loadComponent: () =>
          import('./features/booking/bookings.page').then((m) => m.BookingsPage),
      },
      {
        path: 'bookings/:id',
        loadComponent: () =>
          import('./features/booking/booking-detail.page').then((m) => m.BookingDetailPage),
      },
      {
        path: 'book/:professionalId',
        loadComponent: () =>
          import('./features/booking/booking-flow.page').then((m) => m.BookingFlowPage),
      },
      {
        path: 'pay/:bookingId',
        loadComponent: () =>
          import('./features/payments/payment.page').then((m) => m.PaymentPage),
      },
      {
        path: 'scores',
        loadComponent: () => import('./features/scores/scores.page').then((m) => m.ScoresPage),
      },
      { path: '', redirectTo: 'discover', pathMatch: 'full' },
    ],
  },
  { path: '', redirectTo: 'tabs/discover', pathMatch: 'full' },
  { path: '**', redirectTo: 'tabs/discover' },
];

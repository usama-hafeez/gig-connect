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
        path: 'home',
        loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'discover',
        loadComponent: () =>
          import('./features/discovery/discovery.page').then((m) => m.DiscoveryPage),
      },
      {
        path: 'discover/pro/:id',
        loadComponent: () =>
          import('./features/discovery/professional-detail.page').then(
            (m) => m.ProfessionalDetailPage,
          ),
      },
      {
        path: 'discover/pro/:id/reviews',
        loadComponent: () =>
          import('./features/discovery/reviews.page').then((m) => m.ReviewsPage),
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
        path: 'bookings/:id/reschedule',
        loadComponent: () =>
          import('./features/booking/reschedule.page').then((m) => m.ReschedulePage),
      },
      {
        path: 'bookings/:id/cancel',
        loadComponent: () =>
          import('./features/booking/cancel.page').then((m) => m.CancelPage),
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
        path: 'inbox',
        loadComponent: () => import('./features/inbox/inbox.page').then((m) => m.InboxPage),
      },
      {
        path: 'inbox/:threadId',
        loadComponent: () =>
          import('./features/inbox/chat-thread.page').then((m) => m.ChatThreadPage),
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notifications.page').then((m) => m.NotificationsPage),
      },
      {
        path: 'events',
        loadComponent: () => import('./features/events/events.page').then((m) => m.EventsPage),
      },
      {
        path: 'events/new',
        loadComponent: () =>
          import('./features/events/event-create.page').then((m) => m.EventCreatePage),
      },
      {
        path: 'events/:id',
        loadComponent: () =>
          import('./features/events/event-detail.page').then((m) => m.EventDetailPage),
      },
      {
        path: 'events/:id/pass',
        loadComponent: () =>
          import('./features/events/event-pass.page').then((m) => m.EventPassPage),
      },
      {
        path: 'account',
        loadComponent: () =>
          import('./features/account/account.page').then((m) => m.AccountPage),
      },
      {
        path: 'account/profile',
        loadComponent: () =>
          import('./features/account/profile.page').then((m) => m.ProfilePage),
      },
      {
        path: 'account/addresses',
        loadComponent: () =>
          import('./features/account/addresses.page').then((m) => m.AddressesPage),
      },
      {
        path: 'account/addresses/edit',
        loadComponent: () =>
          import('./features/account/address-edit.page').then((m) => m.AddressEditPage),
      },
      {
        path: 'account/wallet',
        loadComponent: () =>
          import('./features/account/wallet.page').then((m) => m.WalletPage),
      },
      {
        path: 'account/wallet/add',
        loadComponent: () =>
          import('./features/account/card-add.page').then((m) => m.CardAddPage),
      },
      {
        path: 'account/transactions',
        loadComponent: () =>
          import('./features/account/transactions.page').then((m) => m.TransactionsPage),
      },
      {
        path: 'account/transactions/:id',
        loadComponent: () =>
          import('./features/account/receipt.page').then((m) => m.ReceiptPage),
      },
      {
        path: 'account/favourites',
        loadComponent: () =>
          import('./features/account/favourites.page').then((m) => m.FavouritesPage),
      },
      {
        path: 'account/offers',
        loadComponent: () =>
          import('./features/account/offers.page').then((m) => m.OffersPage),
      },
      {
        path: 'account/invite',
        loadComponent: () =>
          import('./features/account/invite.page').then((m) => m.InvitePage),
      },
      {
        path: 'account/settings',
        loadComponent: () =>
          import('./features/account/settings.page').then((m) => m.SettingsPage),
      },
      {
        path: 'account/help',
        loadComponent: () => import('./features/account/help.page').then((m) => m.HelpPage),
      },
      {
        path: 'account/help/:topicId',
        loadComponent: () =>
          import('./features/account/help-topic.page').then((m) => m.HelpTopicPage),
      },
      {
        path: 'account/support',
        loadComponent: () =>
          import('./features/account/support.page').then((m) => m.SupportPage),
      },
      {
        path: 'account/about',
        loadComponent: () =>
          import('./features/account/about.page').then((m) => m.AboutPage),
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
  { path: '', redirectTo: 'tabs/home', pathMatch: 'full' },
  { path: '**', redirectTo: 'tabs/home' },
];

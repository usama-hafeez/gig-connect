import { bootstrapApplication } from '@angular/platform-browser';
import { addIcons } from 'ionicons';
import {
  calendarOutline,
  cardOutline,
  checkmarkCircle,
  checkmarkCircleOutline,
  closeCircleOutline,
  cloudOfflineOutline,
  cloudUploadOutline,
  compassOutline,
  listOutline,
  locateOutline,
  mapOutline,
  speedometerOutline,
  star,
  starOutline,
  syncOutline,
  wifiOutline,
} from 'ionicons/icons';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Icons are bundled (not fetched at runtime) so they render offline.
addIcons({
  calendarOutline,
  cardOutline,
  checkmarkCircle,
  checkmarkCircleOutline,
  closeCircleOutline,
  cloudOfflineOutline,
  cloudUploadOutline,
  compassOutline,
  listOutline,
  locateOutline,
  mapOutline,
  speedometerOutline,
  star,
  starOutline,
  syncOutline,
  wifiOutline,
});

bootstrapApplication(App, appConfig).catch((err) => console.error(err));

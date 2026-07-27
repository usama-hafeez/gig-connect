// Vitest runs against Angular's partially-compiled FESM bundles; loading
// the JIT compiler lets their injectables initialize outside ng build.
import '@angular/compiler';

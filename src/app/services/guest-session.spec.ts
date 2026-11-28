import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { APP_CONFIG } from '@shared';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('Guest session', () => {
  const guestUrl = `${APP_CONFIG.API_URL}/auth/guest-login`;
  const profileUrl = `${APP_CONFIG.API_URL}/profile`;
  let auth: AuthService;
  let http: HttpClient;
  let requests: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: Router, useValue: { url: '/login' } },
      ],
    });

    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpClient);
    requests = TestBed.inject(HttpTestingController);
    auth.clearSession();
  });

  afterEach(() => {
    requests.verify();
    auth.clearSession();
  });

  it('opens locally and sends protected requests only after receiving a server token', () => {
    auth.startGuestSession();
    auth.connectGuest();

    expect(auth.isAuthenticated).toBeTrue();
    expect(auth.isLocalGuest).toBeTrue();
    expect(auth.getStoredToken()).toBeNull();

    const guest = requests.expectOne(guestUrl);
    expect(guest.request.headers.has('Authorization')).toBeFalse();
    http.get(profileUrl).subscribe();
    requests.expectNone(profileUrl);

    guest.flush({
      success: true,
      data: { token: '7|server-token', user: { id: 7, name: 'Invité' } },
    });

    const profile = requests.expectOne(profileUrl);
    expect(profile.request.headers.get('Authorization')).toBe('Bearer 7|server-token');
    expect(auth.isLocalGuest).toBeFalse();
    profile.flush({ success: true });
  });

  it('discards the in-flight guest login and pending protected calls on logout', () => {
    auth.startGuestSession();
    const guest = requests.expectOne(guestUrl);
    let status: number | undefined;
    http.get(profileUrl).subscribe({ error: error => status = error.status });

    auth.logout().subscribe();

    expect(guest.cancelled).toBeTrue();
    expect(status).toBe(503);
    expect(auth.isAuthenticated).toBeFalse();
    requests.expectNone(profileUrl);
  });
});

import { HttpClient } from "@angular/common/http";
import { Injectable, computed, signal } from "@angular/core";
import { Router } from "@angular/router";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import { AuthResponse, User } from "../models/user.model";

const TOKEN_KEY = "chatbot_token";
const USER_KEY = "chatbot_user";

@Injectable({ providedIn: "root" })
export class AuthService {
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  // Signal-based auth state - readable reactively from any component/template
  // without needing an async pipe or manual subscription bookkeeping.
  private readonly _currentUser = signal<User | null>(this.readStoredUser());
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);

  constructor(private http: HttpClient, private router: Router) {}

  register(name: string, email: string, password: string): Observable<AuthResponse> {
    return new Observable<AuthResponse>((subscriber) => {
      const sub = this.http
        .post<{ success: boolean; data: AuthResponse }>(`${this.baseUrl}/register`, {
          name,
          email,
          password,
        })
        .subscribe({
          next: (res) => {
            this.persistSession(res.data);
            subscriber.next(res.data);
          },
          error: (err) => subscriber.error(err),
          complete: () => subscriber.complete(),
        });
      return () => sub.unsubscribe();
    });
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return new Observable<AuthResponse>((subscriber) => {
      const sub = this.http
        .post<{ success: boolean; data: AuthResponse }>(`${this.baseUrl}/login`, { email, password })
        .subscribe({
          next: (res) => {
            this.persistSession(res.data);
            subscriber.next(res.data);
          },
          error: (err) => subscriber.error(err),
          complete: () => subscriber.complete(),
        });
      return () => sub.unsubscribe();
    });
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._currentUser.set(null);
    this.router.navigate(["/login"]);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private persistSession(auth: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, auth.token);
    localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
    this._currentUser.set(auth.user);
  }

  private readStoredUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  }
}

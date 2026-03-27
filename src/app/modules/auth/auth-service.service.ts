
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ApiConstants } from 'app/shared/ConstantAPIPath/apiContstant';
import { Observable, of, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthServiceService {
  private _authenticated: boolean = false;
  constructor(
    private readonly http: HttpClient,  private router: Router,
            private ngZone: NgZone,
            private _snackBar: MatSnackBar
    
  ) { 

  }
  tokengenrateauthenticate(data: any) {
    return this.http.post<any>(`${ApiConstants.GENRATE_TOKEN}`, data);
  }
  changePassword(param,data: any) {
  //  return this.http.patch<any>(`${ApiConstants.CHANGE_PASSWORD}`, data);

    const url = `${ApiConstants.CHANGE_PASSWORD}?username	=${param.username}&password=${param.comfirmPass}&id=${param.id}`; // Adjust the URL structure as needed

    return this.http.patch(url, data);
  }
  Login(data: any) {
    
    return this.http.post<any>(`${ApiConstants.LOGIN_ADMIN}`, data).pipe(
      switchMap((response: any) => {

          this._authenticated = true;
          return of(response);
      })
    )
  }
  check(): Observable<boolean>
  {
      // Check if the user is logged in
      if ( this._authenticated )
      {
          return of(true);
      }

  }


  
    private timeoutId: any;
    private intervalId: any;
    private readonly idleTime = 1800; // 30 seconds
    private remainingTime = this.idleTime;
    private warningShown = false;
    startWatching(): void {
        // Check if user is logged in before starting timer
        const loginDetail = localStorage.getItem('loginDetail');
        if (!loginDetail || loginDetail.trim() === '') {
            console.log('No user session found. Timer not started.');
            return;
        }

        this.resetTimer();
        this.listenToActivity();
    }

    private resetTimer(): void {
        const loginDetail = localStorage.getItem('loginDetail');
        if (!loginDetail || loginDetail.trim() === '') {
            return; // Don't run timer if user is not logged in
        }

        clearTimeout(this.timeoutId);
        clearInterval(this.intervalId);
        this.remainingTime = this.idleTime;
        this.warningShown = false;

        this.intervalId = setInterval(() => {
            this.remainingTime--;
            console.log(`Auto-logout in ${this.remainingTime} second(s)...`);

            if (this.remainingTime === 60  && !this.warningShown) {
                this.warningShown = true;
                // alert('You will be logged out in 5 seconds due to inactivity.');
                this._snackBar.open(
                    'You will be logged out in 5 seconds due to inactivity!!',
                    '',
                    {
                        horizontalPosition: 'right',
                        verticalPosition: 'top',
                        duration: 60000,
                        panelClass: ['warning-snackbar'],
                    }
                );
            }

            if (this.remainingTime <= 0) {
                clearInterval(this.intervalId);
            }
        }, 1000);

        this.timeoutId = setTimeout(() => this.logout(), this.idleTime * 1000);
    }

    private listenToActivity(): void {
        const events = ['mousemove', 'keydown', 'click', 'touchstart'];

        events.forEach((event) =>
            document.addEventListener(event, () =>
                this.ngZone.run(() => this.resetTimer())
            )
        );
    }

    private logout(): void {
        console.log('User is inactive. Logging out now...');
        localStorage.removeItem('loginDetail');
        this.router.navigate(['/sign-out']);
        this.stopWatching()
    }

    stopWatching(): void {
  clearTimeout(this.timeoutId);
  clearInterval(this.intervalId);
  console.log('Inactivity timer stopped.');
}

UserLogout(userId: number): Observable<any> {
    const url = `${ApiConstants.UserLogout}?userid=${userId}`;
    return this.http.post<any>(url, undefined).pipe(   // ✅ no payload
      switchMap((response: any) => {
        this._authenticated = false; // mark as logged out
        return of(response);
      }),
      catchError((error) => {
        this._authenticated = false;
        console.error('Logout failed:', error);
        return of({ success: false, error });
      })
    );
  }
}

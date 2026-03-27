import {
    Component,
    OnInit,
    ViewChild,
    ViewEncapsulation,
    ChangeDetectorRef,
    Inject,
} from '@angular/core';
import { FormBuilder, FormGroup, NgForm, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { fuseAnimations } from '@fuse/animations';
import { FuseAlertType } from '@fuse/components/alert';
import { AuthService } from 'app/core/auth/auth.service';
// import { AuthServiceService } from '../auth-service.service';
import { AuthServiceService } from '../auth-service.service';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

import { HttpClient, HttpHeaders } from '@angular/common/http';
@Component({
    selector: 'auth-sign-in',
    templateUrl: './sign-in.component.html',
    encapsulation: ViewEncapsulation.None,
    animations: fuseAnimations,
})
export class AuthSignInComponent implements OnInit {
    @ViewChild('signInNgForm') signInNgForm: NgForm;
    PASSWORD: string = '';
    EMAIL_ID: string = '';
    USERNAME: string = '';
    TOKEN: string = '';
    TokenFlag = false;

    isIframe = false;
    loginDisplay = false;
    private readonly _destroying$ = new Subject<void>();
    claimsFromApi: any;

    alert: { type: FuseAlertType; message: string } = {
        type: 'success',
        message: '',
    };
    signInForm: FormGroup;
    showAlert: boolean = false;

    /**
     * Constructor
     */
    constructor(
        private _activatedRoute: ActivatedRoute,
        private _authService: AuthService,
        private _formBuilder: FormBuilder,
        private router: Router,
        private api: AuthServiceService,
        private apii: AuthService,
        private cdRef: ChangeDetectorRef,
        private route: ActivatedRoute,
        private idleService: AuthServiceService,
        private readonly http: HttpClient
    ) {}

    // -----------------------------------------------------------------------------------------------------
    // @ Lifecycle hooks
    // -----------------------------------------------------------------------------------------------------

    /**
     * On init
     */
    redirectURL: string | null = null;
    ngOnInit(): void {
        // this.authService.handleRedirectObservable().subscribe();


        // Create the form
        this.signInForm = this._formBuilder.group({
            email: ['hughes.brian@company.com'],
            password: ['admin'],
            rememberMe: [''],
            TOKEN: [''],
        });

        this.route.queryParamMap.subscribe((params) => {
            this.redirectURL = params.get('redirectURL');
        });
    }

    // -----------------------------------------------------------------------------------------------------
    // @ Public methods
    // -----------------------------------------------------------------------------------------------------

    /**
     * Sign in
     */
    signin1(): void {
        const redirectURL =
            this._activatedRoute.snapshot.queryParamMap.get('redirectURL') ||
            '/signed-in-redirect';

        // Navigate to the redirect url
        this.router.navigateByUrl(redirectURL);
    }
    signIn(): void {
        // Return if the form is invalid
        if (this.signInForm.invalid) {
            return;
        }

        // Disable the form
        this.signInForm.disable();

        // Hide the alert
        this.showAlert = false;

        // Sign in
        this._authService.signIn(this.signInForm.value).subscribe(
            () => {
                // Set the redirect url.
                // The '/signed-in-redirect' is a dummy url to catch the request and redirect the user
                // to the correct page after a successful sign in. This way, that url can be set via
                // routing file and we don't have to touch here.
                const redirectURL =
                    this._activatedRoute.snapshot.queryParamMap.get(
                        'redirectURL'
                    ) || '/signed-in-redirect';

                // Navigate to the redirect url
                this.router.navigateByUrl(redirectURL);
            },
            (response) => {
                // Re-enable the form
                this.signInForm.enable();

                // Reset the form
                this.signInNgForm.resetForm();

                // Set the alert
                this.alert = {
                    type: 'error',
                    message: 'Wrong email or password',
                };

                // Show the alert
                this.showAlert = true;
            }
        );
    }
    otpFlag = false;
    loader: boolean = false;
    Genratetoken(): void {
        this.loader = true;
        if (!this.EMAIL_ID || !this.PASSWORD) {
            // this.toastr.error('Please enter both email and password', 'Error');
            return;
        }
        const data = {
            username: this.EMAIL_ID,
            password: this.PASSWORD,
        };
        this.otpFlag = true;
        this.api.tokengenrateauthenticate(data).subscribe(
            (data: any) => {
                // this.TokenFlag=true
                this.loader = false;

                // console.log(data.message,"")
                // this.toastr.error(
                //   data.message,
                //   'Error'
                // );
                // this.alert = {
                //     type   : 'success',
                //     message: 'Please Check Your mail Id'
                // };
                if (
                    data.message ===
                    'Entred UserName or Password is incorrect. Please check.'
                ) {
                    this.TokenFlag = false;
                    this.otpFlag = false;
                    this.alert = {
                        type: 'error',
                        message: data.message,
                    };
                } else {
                    this.TokenFlag = true;
                    console.log(data, 'data');
                    this.alert = {
                        type: 'success',
                        message: 'Please Check Your mail Id',
                    };
                }

                // Show the alert
                this.showAlert = true;

                // Show the alert
                this.showAlert = true;
            },
            (error) => {
                // this.toastr.error(
                //     'An error occurred while logging in. Please try again later.',
                //     'Error'
                // );
            }
        );
    }

    login(): void {
        
        if (!this.EMAIL_ID || !this.PASSWORD ) {
            // this.toastr.error('Please enter both email and password', 'Error');
            return;
        }
        const data = {
            username: this.EMAIL_ID,
            password: this.PASSWORD,
        };
        this.apii.Login(data).subscribe(
            (data: any) => {
                if (this.redirectURL) {
                    const segments = this.redirectURL.split('/');
                    const lastSegment = segments[segments.length - 1];

                    if (lastSegment && !isNaN(+lastSegment)) {
                        sessionStorage.setItem('DataID', lastSegment);
                        console.log(
                            '✅ DataID stored in sessionStorage:',
                            lastSegment
                        );

                        // Optional: navigate to the redirect URL after login
                        this.router.navigateByUrl(this.redirectURL);
                    } else {
                        console.warn(
                            '⚠️ Could not extract valid ID from redirectURL.'
                        );
                    }
                } else {
                    console.warn('⚠️ redirectURL not found in query params.');
                }

                if (!data.ErrorMsg) {
                    
                //      const loginDetail = {
                //     ...data,
                //     loginMethod: 'manual',
                //     // username: this.EMAIL_ID,
                //     timestamp: new Date().toISOString()
                // };
                    localStorage.setItem('loginDetail', JSON.stringify(data));
                    //  this.api.startWatching(); // start Inactivity logout functionality
                    //   this.toastr.success('Login successful', 'Success');

                    
                    const redirectURL =
                        this._activatedRoute.snapshot.queryParamMap.get(
                            'redirectURL'
                        ) || '/signed-in-redirect';

                    // Navigate to the redirect url
                    this.router.navigateByUrl(redirectURL);

                    //  this.router.navigate(['/dashboard']);
                    console.log(window.location);
                    //  window.location.reload();
                } else {
                    this.alert = {
                        type: 'error',
                        message: data.ErrorMsg,
                    };
                    this.signInForm.reset(); // Reset FormGroup
                    this.signInNgForm.resetForm(); // Reset Template Form
                    this.signInForm.enable();
                    this.TokenFlag = false;
                    this.otpFlag = false;
                    setTimeout(() => {
                        this.cdRef.detectChanges();
                    }, 0);
                    // this.toastr.error(data.ErrorMsg, 'Error');
                }
            },
            (error) => {
                // this.toastr.error(
                //     'An error occurred while logging in. Please try again later.',
                //     'Error'
                // );
            }
        );
    }

    email: any;
   
    ngAfterViewInit() {
        // setInterval(() => {
        //     const start = performance.now();
        //     // debugger;
        //     const end = performance.now();
        //     if (end - start > 100) {
        //         alert('DevTools is open. Please close it to continue.');
        //         window.location.reload();
        //     }
        // }, 1000);
    }

  

    

  

    ngOnDestroy(): void {
        this._destroying$.next(undefined);
        this._destroying$.complete();
    }
}

import {AfterViewInit, Component, HostListener, Inject} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import {BreakpointObserver} from '@angular/cdk/layout';
import {AuthenticationService} from "../services/authentication.service";

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements AfterViewInit {
    public activeClass = 'home';
    public homeOffset: any = null;
    public aboutOffset: any = null;
    public featureOffset: any = null;
    public testimonialOffset: any = null;
    public teamOffset: any = null;
    public blogOffset: any = null;
    public priceOffset: any = null;
    public contactOffset: any = null;
    public isOpenMobile = false;
    public darkHeader = false;
    public isHeaderVisible = true;
    private lastScrollTop = 0;
    public menuItems: any[];
    public isLoggedIn: boolean;

    constructor(
        @Inject(DOCUMENT) private document: Document,
        public breakpointObserver: BreakpointObserver,
        private authorizationService: AuthenticationService
    ) {
    }

    ngOnInit(): void {
        this.isLoggedIn = this.authorizationService.isAuthenticated();
    }

    ngAfterViewInit() {
        console.log("feature offset " + this.featureOffset);
        this.homeOffset = document.getElementById('home') ? document.getElementById('home').offsetTop - 100 : 0;
        this.aboutOffset = document.getElementById('about') ? document.getElementById('about').offsetTop - 100 : 0;
        this.featureOffset = document.getElementById('feature') ? document.getElementById('feature').offsetTop - 100 : 0;
        this.testimonialOffset = document.getElementById('testimonial') ? document.getElementById('testimonial').offsetTop - 100 : 0;
    }

    active(val) {
        this.activeClass = val;
    }

    @HostListener('window:scroll', [])
    onWindowScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop;

        // Toggle darkHeader based on scroll position
        this.darkHeader = scrollTop > 50;

        // Determine if scrolling up or down
        if (scrollTop > this.lastScrollTop && scrollTop > 100) {
            // Scrolling down
            this.isHeaderVisible = false;
        } else {
            // Scrolling up or at the top
            this.isHeaderVisible = true;
        }

        this.lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
    }



    logout(): void {
        this.authorizationService.logout().subscribe(t => {
                this.isLoggedIn = false;
            });
    }
}

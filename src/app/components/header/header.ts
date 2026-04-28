import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  constructor(private router: Router) {}
  navigateToHome() { this.router.navigate(['/home']); }
  navigateToAbout() { this.router.navigate(['/about-us']); }
  navigateToBlog() { this.router.navigate(['/blogs']); }
  navigateToContact() { this.router.navigate(['/contact-us']); }
  navigateToStartAFundraiser() { this.router.navigate(['/start-a-fundraiser']); }
  navigateToSuccessStories() { this.router.navigate(['/success-stories']); }
  navigateToBrowse() { this.router.navigate(['/browse']); }
  navigateToLogin() { this.router.navigate(['/auth/login']); }
  navigateToRegister() { this.router.navigate(['/auth/register']); }
}

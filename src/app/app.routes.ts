import { Routes } from '@angular/router';
import { Layout } from './website/layout/layout';
import { Home } from './website/home/home';
import { AboutUs } from './website/about-us/about-us';
import { ContactUs } from './website/contact-us/contact-us';
import { Index } from './website/start-a-fundraiser/index';
import { BlogsIndex } from './website/blogs/blogs-index/blogs-index';
import { Show } from './website/blogs/show/show';
import { BrowseRequests } from './website/browse-requests/browse-requests';
import { RequestDetail } from './website/request-detail/request-detail';
import { SuccessStoriesPage } from './website/success-stories/success-stories';
import { PolicyPage } from './website/policies/policy-page';
import { EventsPage } from './website/events/events-page';
import { FaqPage } from './website/faq/faq-page';

import { AuthLayout } from './auth/layout/auth-layout';
import { Login } from './auth/login/login';
import { RegisterChoose } from './auth/register-choose/register-choose';
import { RegisterDonor } from './auth/register-donor/register-donor';
import { RegisterBeneficiary } from './auth/register-beneficiary/register-beneficiary';
import { ForgotPassword } from './auth/forgot-password/forgot-password';
import { Pending } from './auth/pending/pending';

import { DonorLayout } from './donor/layout/donor-layout';
import { DonorDashboard } from './donor/dashboard/donor-dashboard';
import { DonorBrowse } from './donor/browse/donor-browse';
import { DonorDonate } from './donor/donate/donor-donate';
import { DonorDonations } from './donor/donations/donor-donations';
import { DonorFollows } from './donor/follows/donor-follows';
import { DonorNotifications } from './donor/notifications/donor-notifications';
import { DonorProfile } from './donor/profile/donor-profile';
import { ChangePassword } from './donor/change-password/change-password';

import { BeneficiaryLayout } from './beneficiary/layout/beneficiary-layout';
import { BeneficiaryDashboard } from './beneficiary/dashboard/beneficiary-dashboard';
import { CreateRequest } from './beneficiary/create-request/create-request';
import { MyRequests } from './beneficiary/my-requests/my-requests';
import { ReceivedDonations } from './beneficiary/received/received-donations';
import { BeneficiaryProfile } from './beneficiary/profile/beneficiary-profile';

import { AdminShell } from './admin/layout/admin-shell';
import { AdminDashboard } from './admin/dashboard/admin-dashboard';
import { BeneficiaryApprovals } from './admin/beneficiary-approvals/beneficiary-approvals';
import { RequestReview } from './admin/request-review/request-review';
import { Disbursements } from './admin/disbursements/disbursements';
import { AdminUsers } from './admin/users/users';
import { AdminReports } from './admin/reports/reports';
import { AdminCategories } from './admin/categories/admin-categories';
import { AdminCharities } from './admin/charities/admin-charities';
import { AdminTeam } from './admin/team/admin-team';
import { AdminBlogs } from './admin/blogs/admin-blogs';
import { AdminSuccessStories } from './admin/success-stories/admin-success-stories';
import { AdminEvents } from './admin/events/admin-events';
import { AdminFaq } from './admin/faq/admin-faq';
import { AdminTestimonials } from './admin/testimonials/admin-testimonials';
import { AdminContentCategories } from './admin/blog-categories/admin-content-categories';
import { AdminPolicies } from './admin/policies/admin-policies';
import { AdminProfile } from './admin/profile/admin-profile';
import { AuditLogPage } from './admin/audit-log/audit-log';

import { adminLevelGuard, authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Public website
  {
    path: '',
    component: Layout,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: Home },
      { path: 'about-us', component: AboutUs },
      { path: 'contact-us', component: ContactUs },
      { path: 'start-a-fundraiser', component: Index },
      { path: 'blogs', component: BlogsIndex },
      { path: 'blogs/:blogId', component: Show },
      { path: 'browse', component: BrowseRequests },
      { path: 'request/:id', component: RequestDetail },
      { path: 'success-stories', component: SuccessStoriesPage },
      { path: 'success-stories/:slug', component: SuccessStoriesPage },
      { path: 'events', component: EventsPage },
      { path: 'events/:slug', component: EventsPage },
      { path: 'faq', component: FaqPage },
      { path: 'privacy', component: PolicyPage, data: { key: 'privacy' } },
      { path: 'terms', component: PolicyPage, data: { key: 'terms' } },
    ],
  },

  // Auth
  {
    path: 'auth',
    component: AuthLayout,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: Login },
      { path: 'register', component: RegisterChoose },
      { path: 'register/donor', component: RegisterDonor },
      { path: 'register/beneficiary', component: RegisterBeneficiary },
      { path: 'forgot-password', component: ForgotPassword },
      { path: 'pending', component: Pending },
    ],
  },

  // Donor portal
  {
    path: 'donor',
    component: DonorLayout,
    canActivate: [authGuard, roleGuard('donor')],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DonorDashboard },
      { path: 'browse', component: DonorBrowse },
      { path: 'donate/:id', component: DonorDonate },
      { path: 'request/:id', component: RequestDetail },
      { path: 'donations', component: DonorDonations },
      { path: 'follows', component: DonorFollows },
      { path: 'notifications', component: DonorNotifications },
      { path: 'profile', component: DonorProfile },
      { path: 'change-password', component: ChangePassword },
    ],
  },

  // Beneficiary portal
  {
    path: 'beneficiary',
    component: BeneficiaryLayout,
    canActivate: [authGuard, roleGuard('beneficiary')],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: BeneficiaryDashboard },
      { path: 'create-request', component: CreateRequest },
      { path: 'my-requests', component: MyRequests },
      { path: 'received', component: ReceivedDonations },
      { path: 'profile', component: BeneficiaryProfile },
    ],
  },

  // Admin panel
  {
    path: 'admin',
    component: AdminShell,
    canActivate: [authGuard, roleGuard('admin')],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboard },
      { path: 'beneficiary-approvals', component: BeneficiaryApprovals, canActivate: [adminLevelGuard(['super', 'request'])] },
      { path: 'request-review', component: RequestReview, canActivate: [adminLevelGuard(['super', 'request'])] },
      { path: 'disbursements', component: Disbursements, canActivate: [adminLevelGuard(['super', 'finance'])] },
      { path: 'users', component: AdminUsers, canActivate: [adminLevelGuard(['super', 'support'])] },
      { path: 'reports', component: AdminReports, canActivate: [adminLevelGuard(['super', 'finance'])] },
      { path: 'categories', component: AdminCategories, canActivate: [adminLevelGuard(['super'])] },
      { path: 'charities', component: AdminCharities, canActivate: [adminLevelGuard(['super'])] },
      { path: 'team', component: AdminTeam, canActivate: [adminLevelGuard(['super'])] },
      { path: 'blogs', component: AdminBlogs, canActivate: [adminLevelGuard(['super'])] },
      { path: 'success-stories', component: AdminSuccessStories, canActivate: [adminLevelGuard(['super'])] },
      { path: 'events', component: AdminEvents, canActivate: [adminLevelGuard(['super'])] },
      { path: 'faq', component: AdminFaq, canActivate: [adminLevelGuard(['super'])] },
      { path: 'testimonials', component: AdminTestimonials, canActivate: [adminLevelGuard(['super'])] },
      { path: 'content-categories', component: AdminContentCategories, canActivate: [adminLevelGuard(['super'])] },
      { path: 'policies', component: AdminPolicies, canActivate: [adminLevelGuard(['super'])] },
      { path: 'profile', component: AdminProfile },
      { path: 'audit-log', component: AuditLogPage, canActivate: [adminLevelGuard(['super'])] },
    ],
  },

  { path: '**', redirectTo: 'home' },
];

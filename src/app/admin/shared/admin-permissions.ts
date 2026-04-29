import { AdminLevel } from '../../core/models';

export interface AdminNavItem {
  label: string;
  icon: string;
  route: string;
  allowed: AdminLevel[];
  section?: string;
}

export const ADMIN_NAV: AdminNavItem[] = [
  { label: 'Dashboard', icon: 'pi pi-th-large', route: '/admin/dashboard', allowed: ['super', 'request', 'finance', 'support'], section: 'Main' },

  { label: 'Beneficiary Approvals', icon: 'pi pi-id-card', route: '/admin/beneficiary-approvals', allowed: ['super', 'request'], section: 'Operations' },
  { label: 'Request Reviews', icon: 'pi pi-list-check', route: '/admin/request-review', allowed: ['super', 'request'], section: 'Operations' },
  { label: 'Disbursements', icon: 'pi pi-wallet', route: '/admin/disbursements', allowed: ['super', 'finance'], section: 'Operations' },
  { label: 'User Management', icon: 'pi pi-users', route: '/admin/users', allowed: ['super', 'support'], section: 'Operations' },

  { label: 'Reports', icon: 'pi pi-chart-bar', route: '/admin/reports', allowed: ['super', 'finance'], section: 'Insights' },

  { label: 'Blog Posts', icon: 'pi pi-pencil', route: '/admin/blogs', allowed: ['super'], section: 'Content' },
  { label: 'Success Stories', icon: 'pi pi-star', route: '/admin/success-stories', allowed: ['super'], section: 'Content' },
  { label: 'Events', icon: 'pi pi-calendar', route: '/admin/events', allowed: ['super'], section: 'Content' },
  { label: 'FAQ', icon: 'pi pi-question-circle', route: '/admin/faq', allowed: ['super'], section: 'Content' },
  { label: 'Testimonials', icon: 'pi pi-comments', route: '/admin/testimonials', allowed: ['super'], section: 'Content' },
  { label: 'Content Categories', icon: 'pi pi-tag', route: '/admin/content-categories', allowed: ['super'], section: 'Content' },
  { label: 'Privacy & Terms', icon: 'pi pi-file', route: '/admin/policies', allowed: ['super'], section: 'Content' },

  { label: 'Categories', icon: 'pi pi-tags', route: '/admin/categories', allowed: ['super'], section: 'Configuration' },
  { label: 'Charity Directory', icon: 'pi pi-building', route: '/admin/charities', allowed: ['super'], section: 'Configuration' },
  { label: 'Team Members', icon: 'pi pi-id-card', route: '/admin/team', allowed: ['super'], section: 'Configuration' },
  { label: 'My Profile', icon: 'pi pi-user', route: '/admin/profile', allowed: ['super', 'request', 'finance', 'support'], section: 'Configuration' },
  { label: 'Audit Log', icon: 'pi pi-shield', route: '/admin/audit-log', allowed: ['super'], section: 'Configuration' },
];

export function adminLabelFor(level: AdminLevel | null): string {
  switch (level) {
    case 'super': return 'Super Administrator';
    case 'request': return 'Request Administrator';
    case 'finance': return 'Finance Administrator';
    case 'support': return 'Support Administrator';
    default: return 'Administrator';
  }
}

import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import {
  AppNotification,
  AuditLog,
  BeneficiaryProfile,
  Category,
  Charity,
  Donation,
  DonationRequest,
  TeamMember,
  User,
} from '../models';

@Injectable({ providedIn: 'root' })
export class MockDataService {
  readonly categories: Category[] = [
    { id: 1, name: 'Groceries', description: 'Food and essential daily items', icon: 'pi pi-shopping-cart', isActive: true, requestCount: 42 },
    { id: 2, name: 'Medical', description: 'Hospital bills, medicines, treatments', icon: 'pi pi-heart', isActive: true, requestCount: 28 },
    { id: 3, name: 'Education', description: 'School fees, books and supplies', icon: 'pi pi-book', isActive: true, requestCount: 35 },
    { id: 4, name: 'General Welfare', description: 'Shelter, clothing, recurring help', icon: 'pi pi-home', isActive: true, requestCount: 17 },
    { id: 5, name: 'Miscellaneous', description: 'Anything else that helps', icon: 'pi pi-globe', isActive: true, requestCount: 9 },
  ];

  readonly requests: DonationRequest[] = [
    {
      id: 101,
      beneficiaryId: 11,
      beneficiaryName: 'Aisha Khan',
      categoryId: 2,
      category: this.categories[1],
      title: 'Cancer treatment for my mother',
      description: 'My mother was recently diagnosed with stage II breast cancer. We urgently need help to cover chemotherapy costs at Shaukat Khanum hospital.',
      amountRequested: 250000,
      amountFunded: 187500,
      fundingPercentage: 75,
      status: 'partially_funded',
      urgency: 'urgent',
      isZakatEligible: true,
      disbursementMethod: 'platform',
      targetDate: '2026-06-15',
      approvedAt: '2026-04-10T10:00:00Z',
      city: 'Lahore',
      donorsCount: 38,
      imageUrl: 'img/donations-img-1.png',
      createdAt: '2026-04-09T08:30:00Z',
    },
    {
      id: 102,
      beneficiaryId: 12,
      beneficiaryName: 'Beneficiary #12',
      categoryId: 3,
      category: this.categories[2],
      title: 'School fees for 3 children',
      description: 'I am a widow raising three children alone. Please help me pay their school fees for the next academic year.',
      amountRequested: 80000,
      amountFunded: 80000,
      fundingPercentage: 100,
      status: 'fully_funded',
      urgency: 'regular',
      isZakatEligible: true,
      disbursementMethod: 'easypaisa',
      targetDate: '2026-08-31',
      approvedAt: '2026-04-12T11:20:00Z',
      city: 'Karachi',
      donorsCount: 22,
      imageUrl: 'img/donations-img-2.png',
      createdAt: '2026-04-11T09:00:00Z',
    },
    {
      id: 103,
      beneficiaryId: 13,
      beneficiaryName: 'Hassan Raza',
      categoryId: 1,
      category: this.categories[0],
      title: 'Monthly groceries for elderly couple',
      description: 'We are an elderly couple living on minimal pension. We need help with monthly groceries.',
      amountRequested: 25000,
      amountFunded: 6250,
      fundingPercentage: 25,
      status: 'active',
      urgency: 'regular',
      isZakatEligible: false,
      disbursementMethod: 'jazzcash',
      targetDate: '2026-05-30',
      approvedAt: '2026-04-15T13:45:00Z',
      city: 'Islamabad',
      donorsCount: 5,
      imageUrl: 'img/donations-img-3.png',
      createdAt: '2026-04-14T07:10:00Z',
    },
    {
      id: 104,
      beneficiaryId: 14,
      beneficiaryName: 'Beneficiary #14',
      categoryId: 4,
      category: this.categories[3],
      title: 'Shelter rebuild after flood damage',
      description: 'Recent floods damaged our home. We need urgent help to rebuild a safe shelter for our family of five.',
      amountRequested: 350000,
      amountFunded: 42000,
      fundingPercentage: 12,
      status: 'active',
      urgency: 'urgent',
      isZakatEligible: false,
      disbursementMethod: 'platform',
      targetDate: '2026-07-30',
      approvedAt: '2026-04-18T09:30:00Z',
      city: 'Multan',
      donorsCount: 9,
      imageUrl: 'img/donations-img-4.png',
      createdAt: '2026-04-17T14:00:00Z',
    },
    {
      id: 105,
      beneficiaryId: 15,
      beneficiaryName: 'Maria Iqbal',
      categoryId: 3,
      category: this.categories[2],
      title: 'University tuition - final semester',
      description: 'I am a final-year engineering student. My family cannot afford the last semester tuition. Please help me graduate.',
      amountRequested: 120000,
      amountFunded: 95000,
      fundingPercentage: 79,
      status: 'partially_funded',
      urgency: 'regular',
      isZakatEligible: true,
      disbursementMethod: 'platform',
      targetDate: '2026-08-15',
      approvedAt: '2026-04-20T16:00:00Z',
      city: 'Lahore',
      donorsCount: 14,
      imageUrl: 'img/donations-img-5.png',
      createdAt: '2026-04-19T10:25:00Z',
    },
    {
      id: 106,
      beneficiaryId: 16,
      beneficiaryName: 'Pending approval',
      categoryId: 2,
      category: this.categories[1],
      title: 'Heart surgery for father',
      description: 'My father needs urgent open-heart surgery. Doctors have given us 2 months. Please help our family.',
      amountRequested: 600000,
      amountFunded: 0,
      fundingPercentage: 0,
      status: 'pending_review',
      urgency: 'urgent',
      isZakatEligible: false,
      disbursementMethod: 'platform',
      targetDate: '2026-06-30',
      approvedAt: null,
      city: 'Faisalabad',
      donorsCount: 0,
      imageUrl: 'img/donations-img-1.png',
      createdAt: '2026-04-25T08:00:00Z',
    },
  ];

  readonly donations: Donation[] = [
    { id: 5001, donorId: 1, donorName: 'John Doe', requestId: 101, requestTitle: 'Cancer treatment for my mother', amount: 5000, isAnonymous: false, message: 'Praying for her recovery', paymentMethod: 'stripe', status: 'completed', isRecurring: false, recurringInterval: null, nextChargeDate: null, createdAt: '2026-04-22T10:30:00Z' },
    { id: 5002, donorId: 1, donorName: 'John Doe', requestId: 102, requestTitle: 'School fees for 3 children', amount: 10000, isAnonymous: true, message: null, paymentMethod: 'easypaisa', status: 'completed', isRecurring: false, recurringInterval: null, nextChargeDate: null, createdAt: '2026-04-18T15:00:00Z' },
    { id: 5003, donorId: 1, donorName: 'John Doe', requestId: 105, requestTitle: 'University tuition - final semester', amount: 2000, isAnonymous: false, message: 'Best of luck!', paymentMethod: 'stripe', status: 'completed', isRecurring: true, recurringInterval: 'monthly', nextChargeDate: '2026-05-20', createdAt: '2026-04-20T11:00:00Z' },
    { id: 5004, donorId: 2, donorName: 'Anonymous', requestId: 101, requestTitle: 'Cancer treatment for my mother', amount: 25000, isAnonymous: true, message: null, paymentMethod: 'paypal', status: 'completed', isRecurring: false, recurringInterval: null, nextChargeDate: null, createdAt: '2026-04-21T09:15:00Z' },
    { id: 5005, donorId: 3, donorName: 'Sara Ahmed', requestId: 103, requestTitle: 'Monthly groceries for elderly couple', amount: 1500, isAnonymous: false, message: 'May Allah bless you', paymentMethod: 'jazzcash', status: 'completed', isRecurring: false, recurringInterval: null, nextChargeDate: null, createdAt: '2026-04-19T18:00:00Z' },
  ];

  readonly users: User[] = [
    { id: 1, name: 'John Doe', email: 'john@example.com', phone: '+923001234567', role: 'donor', adminLevel: null, status: 'active', isAnonymous: false, nationality: 'Pakistan', createdAt: '2026-01-15T10:00:00Z' },
    { id: 2, name: 'Sara Ahmed', email: 'sara@example.com', phone: null, role: 'donor', adminLevel: null, status: 'active', isAnonymous: true, nationality: 'Pakistan', createdAt: '2026-02-10T08:30:00Z' },
    { id: 11, name: 'Aisha Khan', email: null, phone: '+923011112222', role: 'beneficiary', adminLevel: null, status: 'active', isAnonymous: false, nationality: 'Pakistan', createdAt: '2026-03-08T14:00:00Z' },
    { id: 12, name: 'Fatima Bibi', email: null, phone: '+923012223333', role: 'beneficiary', adminLevel: null, status: 'active', isAnonymous: true, nationality: 'Pakistan', createdAt: '2026-03-09T09:30:00Z' },
    { id: 13, name: 'Hassan Raza', email: null, phone: '+923013334444', role: 'beneficiary', adminLevel: null, status: 'active', isAnonymous: false, nationality: 'Pakistan', createdAt: '2026-03-10T11:20:00Z' },
    { id: 16, name: 'Imran Ali', email: null, phone: '+923014445555', role: 'beneficiary', adminLevel: null, status: 'pending', isAnonymous: false, nationality: 'Pakistan', createdAt: '2026-04-25T07:00:00Z' },
    { id: 90, name: 'Super Admin', email: 'super@easygiv.com', phone: null, role: 'admin', adminLevel: 'super', status: 'active', isAnonymous: false, nationality: null, createdAt: '2025-11-01T00:00:00Z' },
    { id: 91, name: 'Request Admin', email: 'request@easygiv.com', phone: null, role: 'admin', adminLevel: 'request', status: 'active', isAnonymous: false, nationality: null, createdAt: '2025-12-01T00:00:00Z' },
    { id: 92, name: 'Finance Admin', email: 'finance@easygiv.com', phone: null, role: 'admin', adminLevel: 'finance', status: 'active', isAnonymous: false, nationality: null, createdAt: '2025-12-01T00:00:00Z' },
    { id: 93, name: 'Support Admin', email: 'support@easygiv.com', phone: null, role: 'admin', adminLevel: 'support', status: 'active', isAnonymous: false, nationality: null, createdAt: '2025-12-01T00:00:00Z' },
  ];

  readonly beneficiaries: BeneficiaryProfile[] = [
    { id: 1, userId: 11, fullName: 'Aisha Khan', phone: '+923011112222', cnicNumber: '3520112345671', cnicPhotoFrontUrl: 'img/team-1.png', cnicPhotoBackUrl: 'img/team-2.png', profilePhotoUrl: 'img/team-3.png', address: 'House 12, Street 5, Model Town', city: 'Lahore', familySize: 4, familyCircumstances: 'Single mother with 3 dependents, supports family on tailoring income.', householdId: null, easypaisaNumber: '03011112222', jazzcashNumber: null, verifiedAt: '2026-03-09T11:00:00Z', verifiedBy: 91, status: 'active' },
    { id: 4, userId: 16, fullName: 'Imran Ali', phone: '+923014445555', cnicNumber: '3520155678910', cnicPhotoFrontUrl: 'img/team-2.png', cnicPhotoBackUrl: 'img/team-3.png', profilePhotoUrl: null, address: 'Mohalla Saddar, near central park', city: 'Faisalabad', familySize: 6, familyCircumstances: 'Father critically ill, sole earner, family has no other source of income.', householdId: null, easypaisaNumber: null, jazzcashNumber: '03014445555', verifiedAt: null, status: 'pending' },
  ];

  readonly notifications: AppNotification[] = [
    { id: 1, userId: 1, type: 'donation_received', title: 'Thank you for your donation', body: 'Your PKR 5,000 donation to Aisha Khan was successful.', channel: ['email'], isRead: false, sentAt: '2026-04-22T10:32:00Z', createdAt: '2026-04-22T10:32:00Z' },
    { id: 2, userId: 1, type: 'request_funded', title: 'A request you donated to is fully funded', body: '"School fees for 3 children" has reached its goal.', channel: ['push', 'email'], isRead: false, sentAt: '2026-04-19T08:00:00Z', createdAt: '2026-04-19T08:00:00Z' },
    { id: 3, userId: 1, type: 'new_request_in_category', title: 'New medical request', body: 'Heart surgery for father - PKR 600,000 needed urgently.', channel: ['push'], isRead: true, sentAt: '2026-04-25T09:00:00Z', createdAt: '2026-04-25T09:00:00Z' },
  ];

  readonly charities: Charity[] = [
    { id: 1, name: 'Shaukat Khanum Memorial Hospital', description: 'Cancer hospital and research centre.', websiteUrl: 'https://shaukatkhanum.org.pk', logoUrl: 'img/charity-logo-1.png', isActive: true, sortOrder: 1 },
    { id: 2, name: 'SOS Children\'s Villages', description: 'Care for orphaned and abandoned children.', websiteUrl: 'https://www.sos.org.pk', logoUrl: 'img/charity-logo-2.png', isActive: true, sortOrder: 2 },
    { id: 3, name: 'Edhi Foundation', description: 'One of Pakistan\'s largest welfare organizations.', websiteUrl: 'https://edhi.org', logoUrl: 'img/charity-logo-3.png', isActive: true, sortOrder: 3 },
  ];

  readonly team: TeamMember[] = [
    { id: 1, name: 'Dr. Maria Asif', title: 'Founder & CEO', bio: '20 years in non-profit leadership.', photoUrl: 'img/team-1.png', sortOrder: 1, isActive: true },
    { id: 2, name: 'Ahmed Sohail', title: 'Head of Operations', bio: 'Logistics and disbursement specialist.', photoUrl: 'img/team-2.png', sortOrder: 2, isActive: true },
    { id: 3, name: 'Hina Tariq', title: 'Head of Verification', bio: 'Leads beneficiary review and CNIC verification.', photoUrl: 'img/team-3.png', sortOrder: 3, isActive: true },
  ];

  readonly auditLogs: AuditLog[] = [
    { id: 1, adminId: 91, adminName: 'Request Admin', action: 'beneficiary.approved', targetType: 'User', targetId: 11, ipAddress: '203.81.4.10', createdAt: '2026-04-09T10:01:00Z' },
    { id: 2, adminId: 91, adminName: 'Request Admin', action: 'request.approved', targetType: 'DonationRequest', targetId: 101, ipAddress: '203.81.4.10', createdAt: '2026-04-10T10:00:00Z' },
    { id: 3, adminId: 92, adminName: 'Finance Admin', action: 'disbursement.confirmed', targetType: 'DonationRequest', targetId: 102, ipAddress: '203.81.4.11', createdAt: '2026-04-19T16:00:00Z' },
    { id: 4, adminId: 90, adminName: 'Super Admin', action: 'admin.created', targetType: 'User', targetId: 92, ipAddress: '203.81.4.1', createdAt: '2025-12-01T08:00:00Z' },
    { id: 5, adminId: 93, adminName: 'Support Admin', action: 'user.password_reset', targetType: 'User', targetId: 1, ipAddress: '203.81.4.12', createdAt: '2026-04-23T13:30:00Z' },
  ];

  getRequests(): Observable<DonationRequest[]> {
    return of(this.requests).pipe(delay(200));
  }

  getRequest(id: number): Observable<DonationRequest | undefined> {
    return of(this.requests.find(r => r.id === id)).pipe(delay(150));
  }

  getMyRequests(beneficiaryId: number): Observable<DonationRequest[]> {
    return of(this.requests.filter(r => r.beneficiaryId === beneficiaryId)).pipe(delay(150));
  }

  getMyDonations(donorId: number): Observable<Donation[]> {
    return of(this.donations.filter(d => d.donorId === donorId)).pipe(delay(150));
  }

  getCategories(): Observable<Category[]> {
    return of(this.categories).pipe(delay(100));
  }

  getUsers(): Observable<User[]> {
    return of(this.users).pipe(delay(150));
  }

  getBeneficiaries(): Observable<BeneficiaryProfile[]> {
    return of(this.beneficiaries).pipe(delay(150));
  }

  getNotifications(userId: number): Observable<AppNotification[]> {
    return of(this.notifications.filter(n => n.userId === userId)).pipe(delay(100));
  }

  getCharities(): Observable<Charity[]> {
    return of(this.charities).pipe(delay(100));
  }

  getTeam(): Observable<TeamMember[]> {
    return of(this.team).pipe(delay(100));
  }

  getAuditLogs(): Observable<AuditLog[]> {
    return of(this.auditLogs).pipe(delay(150));
  }
}

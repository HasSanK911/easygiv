# Easygiv - Backend Implementation Guide

This file is the source-of-truth instruction set for building the Laravel backend that powers the Easygiv donation platform. The Angular 21 frontend (this repository) and a future React Native mobile app both consume this single REST API.

When implementing, treat this document as authoritative — every endpoint, model and rule below must exist in the final backend.

---

## 1. Stack and Conventions

| Layer | Technology |
| --- | --- |
| Framework | **Laravel 11+** |
| Language | PHP 8.2+ |
| Database | MySQL 8 |
| Cache / Queue | Redis |
| File storage | AWS S3 (private bucket for CNICs, public bucket for site assets) |
| Auth | Laravel Sanctum (token-based, used by both SPA and React Native) |
| Payments | Stripe (cards, subscriptions) + PayPal |
| Mobile wallets | EasyPaisa + JazzCash for direct disbursement |
| Email | Mailgun or AWS SES |
| SMS / OTP | Twilio or Jazz SMS API |
| Push | Firebase Cloud Messaging + APNs (via Expo on the mobile side) |

Conventions:

- All API routes live under `/api`. JSON only. No web/blade views except the admin email templates.
- Validation lives in Form Request classes — never inline in controllers.
- Controllers stay thin — orchestrate services and return API Resources.
- Services in `app/Services` hold business logic.
- Every admin write action is recorded via the `AuditService` (see §10).
- All money is stored in **PKR** as `DECIMAL(12,2)`. No currency conversion on the backend.
- All timestamps are UTC, ISO-8601 in responses (`created_at` -> `createdAt` via API resources).

API Resource conventions:

- camelCase keys in responses.
- Sensitive fields (CNIC numbers, donor PII, EasyPaisa numbers) are conditionally exposed in resources based on `$request->user()->admin_level` — see §11.
- Errors follow the shape `{ "message": "...", "errors": { "field": ["..."] } }` for 422, otherwise `{ "message": "..." }`.

---

## 2. Folder Layout

```
app/
├── Console/Commands/
│   ├── ExpireOldRequests.php
│   └── ProcessRecurringDonations.php
├── Events/
│   ├── DonationCompleted.php
│   ├── DonationRequestApproved.php
│   ├── DonationRequestFullyFunded.php
│   └── BeneficiaryApproved.php
├── Exceptions/Handler.php
├── Http/
│   ├── Controllers/
│   │   ├── Auth/
│   │   ├── Donor/
│   │   ├── Beneficiary/
│   │   ├── Admin/
│   │   ├── Public/
│   │   ├── NotificationController.php
│   │   └── WebhookController.php
│   ├── Middleware/
│   │   ├── EnsureRole.php
│   │   ├── EnsureAdminLevel.php
│   │   ├── EnsureAccountActive.php
│   │   └── AuditAction.php
│   ├── Requests/
│   └── Resources/
├── Jobs/
├── Listeners/
├── Models/
├── Services/
└── Policies/
```

---

## 3. Database Models

All migrations live in `database/migrations/`. Run `php artisan migrate` to apply.

### 3.1 `users`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | BIGINT UNSIGNED | PK |
| `name` | VARCHAR(80) | NOT NULL |
| `email` | VARCHAR(191) | UNIQUE, nullable (NULL for phone-only beneficiaries) |
| `phone` | VARCHAR(20) | UNIQUE, nullable (NULL for email-only donors) |
| `email_verified_at` | TIMESTAMP | nullable |
| `phone_verified_at` | TIMESTAMP | nullable, set after SMS OTP confirmed |
| `password` | VARCHAR(255) | bcrypt cost 12 |
| `role` | ENUM | `donor`, `beneficiary`, `admin` |
| `admin_level` | ENUM nullable | `super`, `request`, `finance`, `support` (only when `role=admin`) |
| `status` | ENUM | `pending`, `active`, `suspended`, `rejected`. Default `pending` |
| `nationality` | VARCHAR(60) | nullable |
| `is_anonymous` | TINYINT(1) | default 0 |
| `remember_token` | VARCHAR(100) | nullable |
| `created_at` / `updated_at` | TIMESTAMPS | |

### 3.2 `beneficiary_profiles`
One-to-one with `users`. Created right after a beneficiary signs up.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | BIGINT UNSIGNED | PK |
| `user_id` | BIGINT UNSIGNED | FK -> users, UNIQUE, CASCADE |
| `cnic_number` | VARCHAR(13) | UNIQUE, NOT NULL — deduplication key |
| `cnic_photo_front_url` | VARCHAR(500) | S3 path |
| `cnic_photo_back_url` | VARCHAR(500) | S3 path |
| `profile_photo_url` | VARCHAR(500) | nullable |
| `address` | TEXT | NOT NULL |
| `city` | VARCHAR(80) | NOT NULL |
| `family_size` | TINYINT UNSIGNED | NOT NULL |
| `family_circumstances` | TEXT | NOT NULL |
| `household_id` | BIGINT UNSIGNED | nullable, FK -> households |
| `easypaisa_number` | VARCHAR(15) | nullable |
| `jazzcash_number` | VARCHAR(15) | nullable |
| `verified_at` | TIMESTAMP | nullable |
| `verified_by` | BIGINT UNSIGNED | FK -> users.id |
| `internal_notes` | TEXT | nullable |
| `created_at` / `updated_at` | TIMESTAMPS | |

### 3.3 `donation_requests`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | BIGINT UNSIGNED | PK |
| `beneficiary_id` | BIGINT UNSIGNED | FK -> users |
| `category_id` | BIGINT UNSIGNED | FK -> categories |
| `title` | VARCHAR(100) | NOT NULL |
| `description` | TEXT | NOT NULL |
| `amount_requested` | DECIMAL(12,2) | NOT NULL, > 0 |
| `amount_funded` | DECIMAL(12,2) | default 0 |
| `status` | ENUM | `draft`, `pending_review`, `active`, `partially_funded`, `fully_funded`, `completed`, `rejected`, `withdrawn` |
| `urgency` | ENUM | `regular`, `urgent` |
| `is_zakat_eligible` | TINYINT(1) | default 0 — only flipped after Ulma confirmation |
| `zakat_confirmed_by` | BIGINT UNSIGNED | nullable, FK -> users |
| `disbursement_method` | ENUM | `platform`, `easypaisa`, `jazzcash` |
| `target_date` | DATE | nullable |
| `approved_by` | BIGINT UNSIGNED | nullable |
| `approved_at` | TIMESTAMP | nullable |
| `rejection_reason` | TEXT | nullable |
| `internal_notes` | TEXT | nullable |
| `funds_released_at` | TIMESTAMP | nullable |
| `funds_released_by` | BIGINT UNSIGNED | nullable, FK -> users |
| `created_at` / `updated_at` | TIMESTAMPS | |

### 3.4 `donations`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | BIGINT UNSIGNED | PK |
| `donor_id` | BIGINT UNSIGNED | FK -> users |
| `request_id` | BIGINT UNSIGNED | FK -> donation_requests |
| `amount` | DECIMAL(12,2) | NOT NULL, > 0 |
| `is_anonymous` | TINYINT(1) | copied from donor profile at donation time |
| `message` | VARCHAR(200) | nullable |
| `payment_method` | ENUM | `stripe`, `paypal`, `easypaisa`, `jazzcash` |
| `payment_intent_id` | VARCHAR(255) | nullable, indexed |
| `status` | ENUM | `pending`, `completed`, `failed`, `refunded` |
| `is_recurring` | TINYINT(1) | default 0 |
| `recurring_interval` | ENUM | `monthly` |
| `recurring_subscription_id` | VARCHAR(255) | Stripe sub id |
| `next_charge_date` | DATE | nullable |
| `created_at` / `updated_at` | TIMESTAMPS | |

### 3.5 `categories`
`id`, `name` (unique), `description`, `icon`, `is_active` (default 1), `created_by`, timestamps.

### 3.6 Supporting tables
- **`request_documents`** — `id`, `request_id`, `file_url`, `file_name`, `file_type` (`pdf|jpg|png`), `uploaded_by`, `created_at`.
- **`notifications`** — `id`, `user_id`, `type`, `title`, `body`, `data` (JSON), `channel` (SET of `push,email,sms`), `is_read`, `sent_at`, `created_at`.
- **`category_follows`** — `id`, `donor_id`, `category_id`, `notify_on_new_request` (default 1), `created_at`.
- **`charities`** — `id`, `name`, `description`, `website_url`, `logo_url`, `is_active`, `sort_order`, timestamps.
- **`audit_logs`** — `id`, `admin_id`, `action`, `target_type`, `target_id`, `before_state` (JSON), `after_state` (JSON), `ip_address`, `created_at`.
- **`households`** — stub: `id`, `head_beneficiary_id`, `address`, `total_members`, timestamps. Linked manually by admin in a later phase.
- **`team_members`** — `id`, `name`, `title`, `bio`, `photo_url`, `sort_order`, `is_active`, timestamps.
- **`blog_posts`** — `id`, `title`, `slug` (unique), `author`, `category`, `excerpt` (VARCHAR 240), `content_html` (LONGTEXT), `cover_image_url`, `is_published`, `published_at` (nullable), `created_by` (FK -> users.id, nullable), timestamps. Powers the public `/blogs` listing and detail pages. Content is stored as HTML produced by the in-app rich-text editor.
- **`success_stories`** — `id`, `title`, `slug` (unique), `beneficiary_name`, `category`, `amount_raised` (DECIMAL 12,2), `city`, `summary` (VARCHAR 240), `content_html` (LONGTEXT), `cover_image_url`, `is_published`, `published_at` (nullable), `created_by` (FK -> users.id, nullable), timestamps. Powers the public `/success-stories` and `/success-stories/{slug}` pages.

### 3.7 Eloquent relationships
| Model | Relationship | Target |
| --- | --- | --- |
| User | hasOne | BeneficiaryProfile |
| User | hasMany | DonationRequest (as beneficiary) |
| User | hasMany | Donation (as donor) |
| User | hasMany | CategoryFollow |
| User | hasMany | Notification |
| BeneficiaryProfile | belongsTo | User |
| BeneficiaryProfile | belongsTo | Household |
| DonationRequest | belongsTo | User (beneficiary) |
| DonationRequest | belongsTo | Category |
| DonationRequest | hasMany | Donation |
| DonationRequest | hasMany | RequestDocument |
| Donation | belongsTo | User (donor) |
| Donation | belongsTo | DonationRequest |
| Category | hasMany | DonationRequest, CategoryFollow |
| AuditLog | belongsTo | User (admin) |
| AuditLog | morphTo | target |

---

## 4. API Routes (`routes/api.php`)

All routes return JSON. The frontend sends `Authorization: Bearer <sanctum-token>`.

### 4.1 Public routes (no auth)
| Method | URI | Controller |
| --- | --- | --- |
| GET | `/requests` | `Public\DonationRequestController@index` (filterable, paginated) |
| GET | `/requests/{id}` | `Public\DonationRequestController@show` |
| GET | `/categories` | `Public\CategoryController@index` (active only) |
| GET | `/charities` | `Public\CharityController@index` |
| GET | `/team` | `Public\TeamController@index` |
| GET | `/blogs` | `Public\BlogController@index` (published only, sorted by `publishedAt` desc) |
| GET | `/blogs/{idOrSlug}` | `Public\BlogController@show` — accepts numeric id or slug |
| GET | `/success-stories` | `Public\SuccessStoryController@index` (published only) |
| GET | `/success-stories/{idOrSlug}` | `Public\SuccessStoryController@show` |
| POST | `/auth/register/donor` | `Auth\RegisterController@donor` |
| POST | `/auth/register/beneficiary` | `Auth\RegisterController@beneficiary` |
| POST | `/auth/login` | `Auth\LoginController@login` |
| POST | `/auth/social/{provider}` | `Auth\SocialAuthController@handle` |
| POST | `/auth/verify-otp` | `Auth\LoginController@verifyOtp` |
| POST | `/auth/forgot-password` | `Auth\PasswordResetController@send` |
| POST | `/auth/reset-password` | `Auth\PasswordResetController@reset` |
| POST | `/donations/webhook` | `WebhookController@handle` (Stripe / PayPal) |

### 4.2 Donor routes — `auth:sanctum + role:donor`
| Method | URI | Notes |
| --- | --- | --- |
| GET | `/donations/my` | donor history with filters |
| POST | `/donations` | create + return Stripe `client_secret` |
| DELETE | `/donations/{id}/recurring` | cancel subscription |
| GET / PATCH | `/profile` | donor profile |
| GET / POST / DELETE | `/category-follows` | follow / unfollow |
| GET | `/notifications` | paginated |
| PATCH | `/notifications/{id}/read` | one |
| PATCH | `/notifications/read-all` | all |

### 4.3 Beneficiary routes — `auth:sanctum + role:beneficiary + status:active`
| Method | URI | Notes |
| --- | --- | --- |
| GET | `/requests/my` | own requests |
| POST | `/requests` | create — `pending_review` |
| PUT | `/requests/{id}` | only when status `draft` or `pending_review` |
| DELETE | `/requests/{id}` | withdraw |
| POST | `/requests/{id}/documents` | upload to S3 |
| GET | `/donations/received` | only donor name if not anonymous |
| GET / PATCH | `/profile` | limited fields |

### 4.4 Admin routes — `auth:sanctum + role:admin`, scoped further by `admin_level` middleware

| Method | URI | Required level |
| --- | --- | --- |
| GET | `/admin/users` | support+ |
| GET | `/admin/users/{id}` | support+ (fields scoped) |
| PATCH | `/admin/users/{id}/status` | support (deactivate only), super (all) |
| PATCH | `/admin/users/{id}/admin-level` | super |
| GET | `/admin/beneficiaries/pending` | request+ |
| POST | `/admin/beneficiaries/{id}/review` | request+ |
| GET | `/admin/requests/queue` | request+ |
| PATCH | `/admin/requests/{id}/review` | request+ |
| PATCH | `/admin/requests/{id}/zakat-confirm` | request+ (with Ulma flag) |
| GET | `/admin/disbursements/pending` | finance+ |
| PATCH | `/admin/disbursements/{id}/confirm` | finance+ |
| GET / POST / PUT / DELETE | `/admin/categories` | super |
| GET / POST / PUT / DELETE | `/admin/charities` | super |
| GET / POST / PUT / DELETE | `/admin/team` | super |
| GET / POST / PUT / DELETE | `/admin/blogs` | super (also returns drafts) |
| GET / POST / PUT / DELETE | `/admin/success-stories` | super (also returns drafts) |
| GET | `/admin/reports/donations` | finance+ |
| GET | `/admin/reports/export` | finance+ (CSV/PDF) |
| GET | `/admin/dashboard/stats` | all admins (scoped) |
| GET | `/admin/audit-log` | super |

`admin_level:request,super` etc. is enforced both by middleware **and** by the controller — never trust UI.

---

## 5. Forms & Validation

Every form is a Form Request class. Examples:

### 5.1 `RegisterDonorRequest`
```php
return [
  'fullName'             => 'required|string|min:2|max:80',
  'email'                => 'required|email|unique:users,email',
  'phone'                => 'nullable|string|regex:/^\+?\d{10,15}$/',
  'password'             => 'required|string|min:8|confirmed',
  'nationality'          => 'required|string|max:60',
  'anonymousMode'        => 'boolean',
  'termsAccepted'        => 'accepted',
];
```

### 5.2 `RegisterBeneficiaryRequest`
```php
return [
  'fullName'            => 'required|string|min:2|max:80',
  'phone'               => ['required', 'regex:/^\+?\d{10,15}$/', Rule::unique('users','phone')],
  'cnicNumber'          => ['required', 'digits:13', Rule::unique('beneficiary_profiles','cnic_number')],
  'cnicPhotoFront'      => 'required|file|mimes:jpg,jpeg,png|max:5120',
  'cnicPhotoBack'       => 'required|file|mimes:jpg,jpeg,png|max:5120',
  'profilePhoto'        => 'nullable|file|mimes:jpg,jpeg,png|max:5120',
  'address'             => 'required|string|min:10|max:300',
  'city'                => 'required|string|max:80',
  'familySize'          => 'required|integer|min:1|max:30',
  'familyCircumstances' => 'required|string|min:50|max:2000',
  'easypaisaNumber'     => 'nullable|digits:11',
  'jazzcashNumber'      => 'nullable|digits:11',
  'password'            => 'required|string|min:8|confirmed',
  'anonymousMode'       => 'boolean',
  'termsAccepted'       => 'accepted',
];
```

### 5.3 `CreateDonationRequestForm`
```php
return [
  'title'               => 'required|string|min:10|max:100',
  'description'         => 'required|string|min:50|max:2000',
  'urgency'             => 'required|in:regular,urgent',
  'targetDate'          => 'nullable|date|after:today',
  'categoryId'          => 'required|exists:categories,id,is_active,1',
  'amountRequested'     => 'required|numeric|min:500|max:' . config('easygiv.max_request_amount'),
  'disbursementMethod'  => 'required|in:platform,easypaisa,jazzcash',
  // When the beneficiary picks a mobile-wallet disbursement, the form captures the
  // receiving wallet number for that specific request. Falls back to the value on
  // beneficiary_profiles if not provided. 11 digits, starts with 03.
  'easypaisaNumber'     => 'required_if:disbursementMethod,easypaisa|nullable|regex:/^03\d{9}$/',
  'jazzcashNumber'      => 'required_if:disbursementMethod,jazzcash|nullable|regex:/^03\d{9}$/',
  'isZakatEligible'     => 'boolean',
  'documents'           => 'nullable|array|max:5',
  'documents.*'         => 'file|mimes:pdf,jpg,jpeg,png|max:5120',
];
```

### 5.4 `CreateDonationRequest`
```php
return [
  'requestId'         => 'required|exists:donation_requests,id,status,active',
  'amount'            => 'required|numeric|min:100|max:1000000',
  'donationType'      => 'required|in:one-time,recurring',
  'recurringInterval' => 'required_if:donationType,recurring|in:monthly',
  'isAnonymous'       => 'boolean',
  'message'           => 'nullable|string|max:200',
  'paymentMethod'     => 'required|in:stripe,paypal,easypaisa,jazzcash',
  // Wallet number captured on the donor donate form when paymentMethod is a mobile wallet.
  // Format: 11 digits starting with 03 (Pakistan mobile). The Angular form shows the input
  // conditionally and validates the same regex client-side before submit.
  'easypaisaNumber'   => 'required_if:paymentMethod,easypaisa|nullable|regex:/^03\d{9}$/',
  'jazzcashNumber'    => 'required_if:paymentMethod,jazzcash|nullable|regex:/^03\d{9}$/',
];
```

### 5.5 `ReviewBeneficiaryRequest` & `ReviewDonationRequestForm`
- `decision`: `required|in:approve,reject,request_info,escalate`
- Conditional: `rejectionReasonCode` if `decision=reject`; `cnicVerified` checkbox required if `decision=approve` (beneficiary review).
- `internalNotes`: `nullable|string|max:1000`.

All input is sanitized via `strip_tags`. SQL is via Eloquent only — no raw queries.

---

## 6. Payment Flows

### 6.1 Stripe (donor pays)
1. `POST /api/donations` → backend creates `Donation` row (`status=pending`) and a Stripe **PaymentIntent**.
2. Backend returns `client_secret`.
3. Frontend uses Stripe.js to confirm.
4. Stripe sends webhook to `POST /api/donations/webhook`.
5. Backend verifies signature with the configured webhook secret.
6. Backend updates `Donation.status = completed`, increments `donation_requests.amount_funded`, dispatches `DonationCompleted` event.
7. Listeners fire: send receipt to donor, SMS to beneficiary, evaluate `fully_funded` transition.

### 6.2 EasyPaisa / JazzCash disbursement (admin pays beneficiary)
1. Finance Admin sees `fully_funded` requests where `disbursement_method != platform`.
2. Admin transfers manually via their EasyPaisa / JazzCash business account.
3. Admin uploads the receipt screenshot (S3) and posts `PATCH /api/admin/disbursements/{id}/confirm` with `transfer_reference` and the file.
4. Backend sets `funds_released_at`, `funds_released_by`, status -> `completed`. Beneficiary gets SMS.

### 6.3 Recurring
- `is_recurring = true` creates a Stripe subscription; `recurring_subscription_id` stored.
- Scheduled command `ProcessRecurringDonations` runs daily; Stripe handles charge cadence; we just record new `Donation` rows on the `invoice.payment_succeeded` webhook.

---

## 7. Request Status State Machine

| From | To | Trigger | Side effects |
| --- | --- | --- | --- |
| — | `draft` | beneficiary save | none |
| `draft` | `pending_review` | beneficiary submit | admin queue notification |
| `pending_review` | `active` | request admin approve | beneficiary SMS, public listing, category-followers notified |
| `pending_review` | `rejected` | request admin reject | beneficiary SMS with reason |
| `active` | `partially_funded` | system on donation | beneficiary push |
| `active`/`partially_funded` | `fully_funded` | system on donation | beneficiary SMS + push, all donors emailed, request flagged for disbursement |
| `fully_funded` | `completed` | finance admin confirm | beneficiary SMS, Funds Released badge |
| any | `withdrawn` | beneficiary | hidden from public; existing donations flagged for refund (manual) |

The transitions live in `App\Services\DonationRequestService::transitionTo($request, $newStatus)`. Always go through this service — never assign `status` directly.

---

## 8. Notifications

`App\Services\NotificationService` accepts a recipient `User`, a notification `type` and a payload. It writes to `notifications` and queues channel-specific jobs.

Trigger points (each is implemented as a Listener for a domain Event):

| Event | Recipient | Channel | Body template |
| --- | --- | --- | --- |
| New beneficiary registered | all Request Admins | email + DB | "New beneficiary pending review: {name}" |
| Beneficiary approved | beneficiary | sms + DB | "Your account has been approved..." |
| Beneficiary rejected | beneficiary | sms + DB | "Your registration was not approved: {reason}" |
| Request submitted | all Request Admins | email + DB | "New request pending review: {title}" |
| Request approved | beneficiary | sms + DB | "Your request {title} is now live." |
| Request rejected | beneficiary | sms + DB | "Your request was not approved: {reason}" |
| New request in followed category | follower donors | push + DB | "New {category} request: {title}" |
| Donation completed | donor | email | receipt |
| Donation completed | beneficiary | sms + DB | "{Donor or Anonymous} donated PKR {amount}..." |
| Request 50% funded | beneficiary | push + DB | "Your request is 50% funded!" |
| Request fully funded | beneficiary | sms + push + DB | "Your request is fully funded!" |
| Request fully funded | all donors to it | email + DB | "The request you donated to is now fully funded." |
| Funds disbursed | beneficiary | sms + DB | "Your funds of PKR {amount} have been released..." |
| Large request escalated | super admin | email + DB | "Request {title} for PKR {amount} requires your authorization." |

---

## 9. Anonymity rules

**Donor anonymity**:
- `users.is_anonymous` is the donor's profile-level default.
- At donation time, copy `is_anonymous` onto the `donations` row. This snapshot wins forever.
- API: when a beneficiary fetches `/donations/received`, return `donor_name = "Anonymous"` whenever `donations.is_anonymous = true`.
- Admins (Request Admin and above) always see real donor names through `Admin\` controllers.

**Beneficiary anonymity**:
- `users.is_anonymous = true` -> public API returns `name = "Beneficiary #{id}"` and hides `profile_photo_url`.
- Anonymous mode cannot be toggled while a request is in `active` / `partially_funded` / `fully_funded` — return 422 with reason "Cannot change anonymous mode while a request is live."
- Admins always see full beneficiary details.

---

## 10. Audit logging

Every admin write must call `AuditService::log($admin, $action, $target, $before, $after)`.

The recommended way is the `AuditAction` middleware — apply it to admin write routes and pass a custom `action` key via route metadata. The middleware snapshots the model, runs the controller, snapshots after, diffs and inserts the row.

`audit_logs` records: actor, action key (e.g. `beneficiary.approved`, `request.rejected`, `disbursement.confirmed`), polymorphic target, before/after JSON, IP. Only Super Admin may read this table.

---

## 11. Field-level field scoping (admin Resources)

Use API Resources with conditional fields:

```php
public function toArray($request): array
{
    $level = optional($request->user())->admin_level;

    return [
        'id'        => $this->id,
        'name'      => $this->name,
        'email'     => $this->when($level === 'super' || $level === 'support', $this->email),
        'phone'     => $this->when($level !== 'finance', $this->phone),
        'cnic'      => $this->when(in_array($level, ['super','request']), optional($this->beneficiaryProfile)->cnic_number),
        'wallets'   => $this->when($level === 'super' || $level === 'finance', [
            'easypaisa' => optional($this->beneficiaryProfile)->easypaisa_number,
            'jazzcash'  => optional($this->beneficiaryProfile)->jazzcash_number,
        ]),
    ];
}
```

The full visibility matrix is in §13 of the project plan. Keep the controllers honest — never let a route return data its caller's level isn't allowed to see.

---

## 12. CNIC deduplication

- DB-level `UNIQUE` constraint on `beneficiary_profiles.cnic_number`.
- Form Request `Rule::unique('beneficiary_profiles', 'cnic_number')` runs first for a friendlier 422.
- Do **not** expose a public "is this CNIC registered?" endpoint — would leak which CNICs are in the system.
- Admins searching by CNIC use `/admin/users?cnic=...` (Request Admin and above).

---

## 13. Zakat workflow

1. Beneficiary checks `is_zakat_eligible` when creating a request — value stored as `0` initially regardless of input.
2. Request appears in admin queue with a Zakat flag visible to Request Admin.
3. Admin contacts Ulma out-of-band (or via internal chat).
4. On confirmation, admin posts `PATCH /admin/requests/{id}/zakat-confirm` — backend sets `is_zakat_eligible = 1`, `zakat_confirmed_by = admin.id`, audit-logs the action.
5. Public listing shows the Zakat badge only when `is_zakat_eligible = 1`.

---

## 14. Queue jobs & scheduled commands

`Jobs/`:
- `SendDonationReceipt` — fired by `DonationCompleted`.
- `SendNotification` — generic worker called by `NotificationService`.
- `ProcessStripeWebhook` — verify and dispatch.
- `GenerateReport` — runs CSV/PDF generation, stores in S3, emails Finance Admin a signed download link.

`Console/Commands/`:
- `ExpireOldRequests` — daily; flags requests past `target_date` for admin attention.
- `ProcessRecurringDonations` — Stripe handles cadence, this command reconciles edge cases and updates `next_charge_date`.

In `app/Console/Kernel.php`:
```php
$schedule->command('easygiv:expire-old-requests')->dailyAt('02:00');
$schedule->command('easygiv:reconcile-recurring')->dailyAt('03:00');
```

Production server runs:
```
* * * * * cd /var/www/easygiv && php artisan schedule:run >> /dev/null 2>&1
php artisan queue:work --tries=3 --backoff=10
```

---

## 15. Security implementation

| Concern | Implementation |
| --- | --- |
| Auth tokens | Sanctum bearer tokens, stored client-side (Expo SecureStore on mobile, httpOnly cookie on web SPA) |
| Password hashing | bcrypt cost 12 |
| CNIC photos | Private S3 bucket, accessed only via 1-hour signed URLs generated by `FileUploadService::signedUrl()` |
| Field scoping | Conditional fields in API Resources (see §11) |
| CSRF | Built-in for web; not needed for Sanctum API tokens |
| Rate limiting | `throttle:60,1` on `/api/*`, `throttle:5,1` on `/api/auth/*` |
| Input sanitization | Form Requests strip tags on text fields |
| XSS | Frontend handles output safely; backend never returns HTML |
| SQL injection | Eloquent only, no raw concatenation |
| File upload | Validate mime + size on server; store in S3, never in `public/` |
| TLS | Enforce HTTPS via middleware + HSTS header |
| Audit | Every admin write logged via `AuditAction` middleware (§10) |

---

## 16. Bootstrapping the first Super Admin

Add a console command `php artisan easygiv:create-super-admin` that prompts for name, email and password, creates the user with `role=admin`, `admin_level=super`, `status=active`. This is the only way to mint the first admin — there is no UI for self-registering as admin.

After the first super admin exists, additional admin users are created via `PATCH /admin/users/{id}/admin-level` (super only).

---

## 17. Frontend contract — what the Angular app expects

The Angular project consumes JSON with **camelCase** keys. The base URL is `environment.apiUrl`. All requests carry a Sanctum token and expect the responses below.

### Auth

`POST /auth/login` → 200
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+92...",
    "role": "donor",
    "adminLevel": null,
    "status": "active",
    "isAnonymous": false,
    "nationality": "Pakistan",
    "createdAt": "2026-01-15T10:00:00.000000Z"
  },
  "token": "..."
}
```

### Lists

Paginated lists return:
```json
{
  "data": [ /* items */ ],
  "meta": { "currentPage": 1, "lastPage": 4, "perPage": 20, "total": 80 }
}
```

### Donation request shape (camelCase, computed `fundingPercentage`)

```json
{
  "id": 101,
  "beneficiaryId": 11,
  "beneficiaryName": "Aisha Khan",
  "categoryId": 2,
  "category": { "id": 2, "name": "Medical" },
  "title": "...",
  "description": "...",
  "amountRequested": 250000,
  "amountFunded": 187500,
  "fundingPercentage": 75,
  "status": "partially_funded",
  "urgency": "urgent",
  "isZakatEligible": true,
  "disbursementMethod": "platform",
  "targetDate": "2026-06-15",
  "approvedAt": "2026-04-10T10:00:00.000000Z",
  "city": "Lahore",
  "imageUrl": "https://.../...",
  "donorsCount": 38,
  "createdAt": "2026-04-09T08:30:00.000000Z"
}
```

The API Resource is responsible for camelCasing and computing `fundingPercentage`.

### Auth flow on the frontend

1. The Angular `AuthService` stores `{user, token}` in `localStorage` under `easygiv_auth`.
2. An HTTP interceptor adds `Authorization: Bearer <token>` to every request to `environment.apiUrl`.
3. Role-based route guards already exist: `authGuard`, `roleGuard('donor'|'beneficiary'|'admin')`, `adminLevelGuard(['super','request', ...])`.
4. The login form supports `donor`, `beneficiary` and `admin` roles. For `admin` it also picks an `adminLevel` — make sure the API echoes back the correct `adminLevel` so the frontend renders the right sidebar (see `src/app/admin/shared/admin-permissions.ts`).

### Pages currently calling each endpoint (Angular -> Backend)

| Angular page | Endpoint(s) |
| --- | --- |
| Public `/browse`, `/request/:id` | `GET /requests`, `GET /requests/{id}` |
| Auth `/auth/login`, `/auth/register/*` | `POST /auth/login`, `POST /auth/register/{donor,beneficiary}` |
| Donor `/donor/dashboard` | `GET /donations/my`, `GET /admin/dashboard/stats` (donor-scoped — returned subset) |
| Donor `/donor/browse` | `GET /requests` |
| Donor `/donor/donate/:id` | `POST /donations` (returns Stripe `clientSecret`) |
| Donor `/donor/donations` | `GET /donations/my` |
| Donor `/donor/follows` | `GET /category-follows`, `POST /category-follows`, `DELETE /category-follows/{id}` |
| Beneficiary `/beneficiary/dashboard` | `GET /requests/my` |
| Beneficiary `/beneficiary/create-request` | `POST /requests`, `POST /requests/{id}/documents` |
| Beneficiary `/beneficiary/my-requests` | `GET /requests/my`, `PUT /requests/{id}`, `DELETE /requests/{id}` |
| Beneficiary `/beneficiary/received` | `GET /donations/received` |
| Admin `/admin/dashboard` | `GET /admin/dashboard/stats` |
| Admin `/admin/beneficiary-approvals` | `GET /admin/beneficiaries/pending`, `POST /admin/beneficiaries/{id}/review` |
| Admin `/admin/request-review` | `GET /admin/requests/queue`, `PATCH /admin/requests/{id}/review`, `PATCH /admin/requests/{id}/zakat-confirm` |
| Admin `/admin/disbursements` | `GET /admin/disbursements/pending`, `PATCH /admin/disbursements/{id}/confirm` |
| Admin `/admin/users` | `GET /admin/users`, `PATCH /admin/users/{id}/status`, `PATCH /admin/users/{id}/admin-level` |
| Admin `/admin/reports` | `GET /admin/reports/donations`, `GET /admin/reports/export` |
| Admin `/admin/categories` | CRUD `/admin/categories` |
| Admin `/admin/charities` | CRUD `/admin/charities` |
| Admin `/admin/team` | CRUD `/admin/team` |
| Admin `/admin/audit-log` | `GET /admin/audit-log` |
| Admin `/admin/blogs` | CRUD `/admin/blogs` |
| Admin `/admin/success-stories` | CRUD `/admin/success-stories` |
| Public `/success-stories` (and `/success-stories/:slug`) | `GET /success-stories`, `GET /success-stories/{slug}` |

When the API contract drifts, update both this document and the Angular `core/models/*.ts` interfaces in the same PR.

---

## 18. Project phase plan

| Phase | Weeks | Deliverables |
| --- | --- | --- |
| 1 — Foundation | 1–3 | Auth (donor + beneficiary), OTP, email verify, Sanctum tokens, S3 uploads, role middleware, audit middleware skeleton |
| 2 — Core features | 4–7 | Categories, requests CRUD, admin approval workflow, public browse, donor dashboard, email notifications |
| 3 — Payments & full admin | 8–11 | Stripe + PayPal, recurring, EasyPaisa/JazzCash disbursement, all 4 admin roles, reports + export, complete notification system, full audit log |
| 4 — Polish & launch | 12–14 | Social OAuth, anonymous modes, team/charity CMS, performance, security audit, deploy |
| 5 — React Native | 15–20 | Mobile app reusing this same API |

---

## 19. Configuration values to coordinate

These live in `config/easygiv.php` and must match the values the Angular app expects:

| Key | Suggested default | Notes |
| --- | --- | --- |
| `max_request_amount` | 1,000,000 PKR | hard cap on `amount_requested` |
| `large_request_threshold` | 50,000 PKR | requests above this are escalated to Super Admin |
| `disbursement_threshold` | 10,000 PKR | below this, default `disbursement_method` is mobile-wallet |
| `recurring_intervals` | `['monthly']` | start with monthly only |
| `zakat_admin_role` | `request` | who flips the `is_zakat_eligible` flag |

These should be exposed via `GET /api/config/public` (a small read-only endpoint) so the frontend can render correct min/max values without redeploying.

---

## 20. Testing

- Feature tests for every controller action, in `tests/Feature/`.
- One-test-per-rule for Form Requests under `tests/Unit/Requests/`.
- Use a real MySQL test database via `RefreshDatabase` — never SQLite (the schema uses ENUMs and JSON).
- Stripe is tested with fixtures of webhook payloads under `tests/fixtures/stripe/`.
- The full state-machine in §7 is covered by `DonationRequestServiceTest`.

---

## 21. Glossary

- **Beneficiary** — verified individual receiving aid. Phone is primary identifier. CNIC is the dedup key.
- **Donor** — fund provider. Email is primary identifier.
- **Disbursement** — moving funds out of the platform to the beneficiary, either via internal Platform Wallet or via EasyPaisa/JazzCash.
- **Zakat** — religious obligation; only marked eligible after Ulma confirmation by admin.
- **Ulma** — religious advisor consulted out of system; their confirmation is recorded as a Request Admin action.

---

## 22. Frontend implementation notes (Angular SPA)

This section documents how the Angular 21 app is structured today so future work doesn't drift from existing decisions. Update this section in the same PR whenever the SPA changes shape.

### 22.1 Layout architecture
- **Public website** (`app/website/*`) uses `Layout` (`website/layout/layout.ts`), which renders `<app-header>` + `<app-footer>` from `app/components/{header,footer}`. Anything not on the public site MUST NOT include `<app-header>`/`<app-footer>` — those are reserved for marketing pages only.
- **Donor portal** (`app/donor/layout/donor-layout.ts`) and **Beneficiary portal** (`app/beneficiary/layout/beneficiary-layout.ts`) are full-height shells with their own `.portal-wrap` sidebar (logo, nav links, footer with "Signed in as / Sign out"). They do not embed the public header/footer.
- **Admin shell** (`app/admin/layout/admin-shell.ts`) is a fixed dark sidebar + top header. The sidebar has its own scroll region (`.admin-sidebar .nav` is `overflow-y: auto`) and a non-scrolling footer (`.sidebar-footer`) that holds the "Logged in as / Sign out" button. The admin user-menu in the header no longer offers "Sign out" — logout lives only in the sidebar.
- **Logout** is wired through `AuthService.logout()` (router → `/auth/login`) and is reachable from: admin sidebar footer, donor portal sidebar footer, beneficiary portal sidebar footer.

### 22.2 PrimeNG icons & button styling
- **PrimeIcons** are loaded via CDN in `src/index.html` (`<link rel="stylesheet" href="https://unpkg.com/primeicons@7.0.0/primeicons.css">`) because the `primeicons` npm package isn't installed. If we ever add `primeicons` to `package.json`, switch to the npm import and drop the CDN link.
- **Global button rule** in `src/styles.css` scopes the dark-secondary background to filled buttons only:
  ```css
  .p-button-secondary:not(.p-button-text):not(.p-button-outlined):not(.p-button-link):not(.p-button-icon-only) { ... }
  ```
  This is critical — without the `:not(...)` chain, every text/icon-only/outlined "secondary" button across admin tables (edit/delete/view) renders as a solid black square. Don't reintroduce a broad `.p-button-secondary { background: black }` rule.
- **Inline base styles** for `.eg-card input[pinputtext]`, `.p-inputtext`, and textareas exist so forms look reasonable before PrimeNG hydrates (avoids the FOUC reported on `/beneficiary/profile`).

### 22.3 Admin pages
| Admin page | File | Notes |
| --- | --- | --- |
| Dashboard | `admin/dashboard/admin-dashboard.ts` | Charts via `primeng/chart`; KPIs filtered by `auth.adminLevel()` |
| Beneficiary approvals | `admin/beneficiary-approvals/*` | Modal renders CNIC images via native `<img>` with `(error)` fallback chain → `img/user-1.png` / `img/user-2.png` → hide. Don't reintroduce `<p-image>` here — the seed paths 404'd. |
| Request review | `admin/request-review/*` | Approval/rejection dialogs |
| Disbursements | `admin/disbursements/*` | Finance-only |
| User management | `admin/users/users.ts` | View dialog, Reset-password confirm, Suspend/Re-activate flow with optimistic state mutation, CSV export from current filter |
| Reports | `admin/reports/reports.ts` | Donations report, export |
| Categories | `admin/categories/admin-categories.ts` | Create/edit/delete with confirm dialog |
| Charity directory | `admin/charities/admin-charities.ts` | Create/edit dialog with name/desc/url/logo/sortOrder/active + delete confirm |
| Team members | `admin/team/admin-team.ts` | Add/edit dialog (name/title/bio/photoUrl/sort/active) + delete confirm. Action buttons use `[text]` so they don't render black. |
| **Blog posts** | `admin/blogs/admin-blogs.ts` | List + dialog form (cover URL, slug, author, category, excerpt, rich-text content, publish toggle). Saves through `ContentStoreService.saveBlog`. |
| **Success stories** | `admin/success-stories/admin-success-stories.ts` | List + dialog form (cover URL, slug, beneficiary name, category, city, amount raised, summary, rich-text content, publish toggle). Saves through `ContentStoreService.saveStory`. |
| Audit log | `admin/audit-log/audit-log.ts` | Super-admin only |

The admin sidebar groups (defined in `admin/shared/admin-permissions.ts`) are: **Main**, **Operations**, **Insights**, **Content** (blog posts, success stories), **Configuration** (categories, charities, team, audit log).

### 22.4 Rich-text editor
- `app/shared/components/rich-text-editor/rich-text-editor.component.ts` — a no-dependency editor built on `contenteditable` + `document.execCommand` with a toolbar (heading select, bold/italic/underline, lists, alignment, link, image, clear formatting). Implements `ControlValueAccessor`, so it slots into reactive forms via `formControlName` or `[(ngModel)]`.
- Output is HTML stored in `contentHtml` on `BlogPost` / `SuccessStory`. The public site renders that field with `[innerHTML]`.
- When wiring the Laravel API: the backend MUST sanitize the inbound HTML server-side (e.g. `mews/purifier` allowing `p, h2, h3, blockquote, pre, ul, ol, li, strong, em, u, a, img`). The editor is convenient but the SPA does not run a sanitizer on submit — that is the backend's job before persisting.

### 22.5 Content store (`app/core/services/content-store.service.ts`)
- Holds blogs and success stories in two signals (`blogsSignal`, `storiesSignal`) with computed `publishedBlogs` / `publishedStories` views.
- **Persistence is currently `localStorage`** (keys `easygiv_blogs`, `easygiv_stories`) seeded with sample posts/stories — this is a stand-in for the missing backend.
- When the Laravel API ships, replace the localStorage read/write with HTTP calls (`/admin/blogs`, `/admin/success-stories`, public `/blogs`, `/success-stories`) and convert the signals to `toSignal(httpGet)` or a small CRUD service. Keep the `getBlog(idOrSlug)` / `getStory(idOrSlug)` accessor signatures stable — both the admin and public components depend on them.
- `slug` is auto-generated from `title` on save when the input is blank.

### 22.6 Form behavior worth preserving
- **Beneficiary create-request** (`beneficiary/create-request/*`) is a 4-step wizard. Step 1 / 2 each have their own `FormGroup`. The "Continue" button calls `next()`, which runs `markAllAsTouched()` and surfaces inline `<small class="field-error">` messages plus a top-level `<p-message>` warning so users always see why advancement is blocked (the most common cause was the `description` 50-char min). Don't silently `return` from `next()` again.
- **Beneficiary create-request — wallet number**: Step 2 conditionally shows an EasyPaisa or JazzCash number input when the user picks that disbursement method. A group-level validator on `step2` enforces 11-digit `^03\d{9}$` and emits `easypaisa{Required,Invalid}` / `jazzcash{Required,Invalid}` errors which `walletDisbursementError()` formats for the user. Backend §5.3 mirrors these rules.
- **Donor donate** (`donor/donate/donor-donate.ts`) does the same: when `paymentMethod` is `easypaisa` or `jazzcash`, an inline highlighted block appears asking for the wallet number, with the same regex and the same `<p-message>` summary. Backend §5.4 mirrors these rules.
- **Beneficiary registration** (`auth/register-beneficiary/*`) already collects optional EasyPaisa/JazzCash numbers in step 3 — those become the default disbursement targets on the profile if the request-level fields are left blank.

### 22.7 Public website wiring
- `/blogs` (`website/blogs/blogs-index/*`) and `/blogs/:blogId` (`website/blogs/show/*`) read from `ContentStoreService.publishedBlogs()` / `getBlog(id)`. Detail page renders `post.contentHtml` via `[innerHTML]`. Falls back to a "no posts yet" empty state.
- `/success-stories` and `/success-stories/:slug` (`website/success-stories/success-stories.ts`) — single component handles both list and detail via the `:slug` param. Lookup goes through `ContentStoreService.getStory(idOrSlug)`.
- Home page `Latest News` slider (`website/home/home.html`, `home.ts`) renders the top 4 entries from `publishedBlogs()`.
- The "Success Stories" link in the public header (`components/header/header.html`) routes to `/success-stories`.

### 22.8 Things to NOT do
- Don't add `<app-header>` or `<app-footer>` to anything under `app/donor/`, `app/beneficiary/`, or `app/admin/` — those panels render their own shells.
- Don't add a duplicate "Sign out" button in donor/beneficiary/admin page bodies — logout is in the sidebar of each shell.
- Don't broaden `.p-button-secondary` styling — see §22.2.
- Don't store rich-text content as anything other than HTML; the editor + the `[innerHTML]` rendering on the public site assume HTML.

---

## 23. Backend extensions (added in this iteration)

The frontend grew faster than the API spec. These are the contracts the SPA already assumes — implement them in Laravel before swapping the localStorage stores out.

### 23.1 New tables

| Table | Columns | Notes |
| --- | --- | --- |
| **`events`** | `id`, `title`, `slug` (unique), `description` (VARCHAR 240), `content_html` (LONGTEXT), `city`, `venue`, `starts_at` (DATETIME), `ends_at` (DATETIME nullable), `cover_image_url`, `register_url`, `is_published`, `created_by` (FK users.id), timestamps | Powers `/events` and `/events/:slug` on the public site. |
| **`faq_items`** | `id`, `question`, `answer` (TEXT), `category`, `sort_order`, `is_published`, timestamps | Public `/faq` groups by `category`. |
| **`testimonials`** | `id`, `author_name`, `author_role`, `quote` (VARCHAR 320), `rating` (TINYINT 1–5), `photo_url`, `sort_order`, `is_published`, timestamps | Surfaced on home / about pages. |
| **`content_categories`** | `id`, `name`, `slug` (unique with `scope`), `scope` ENUM(`blog`,`success_story`), `is_active` | Tags that show up in the blog/story admin and on public listings. |
| **`policy_documents`** | `key` (PK, ENUM `privacy`/`terms`), `title`, `content_html` (LONGTEXT), updated_at | Single-row-per-key. The key is the natural primary. |
| **`bank_accounts`** | `id`, `user_id` (FK users.id), `account_title`, `bank_name`, `branch_code`, `account_number`, `iban`, `swift_code`, `status` ENUM(`unverified`,`pending`,`verified`,`rejected`), `verified_by` (FK users.id), `verified_at`, `rejection_reason`, timestamps | One row per user; super-admin verifies. Used by donor (refunds), beneficiary (disbursement), and the platform itself (admin profile records the Easygiv operating account). |
| **`donation_proofs`** | `id`, `donation_id` (FK donations.id), `channel` ENUM(`easypaisa`,`jazzcash`,`bank`,`other`), `wallet_number`, `reference`, `screenshot_url`, `status` ENUM(`pending`,`confirmed`,`rejected`), `reviewed_by`, `reviewed_at`, timestamps | Holds the screenshot + transaction reference for any donation submitted via the "Other" payment method. Finance Admin confirms before the donation flips to `completed`. |

### 23.2 User extras

Add three nullable columns to `users` (or split them into a one-to-one `user_profiles` table — your call):

- `address` VARCHAR(300)
- `city` VARCHAR(80)
- `social_links` JSON — keys: `facebook`, `twitter`, `instagram`, `linkedin`, `youtube`, `whatsapp`. The SPA's `UserStoreService` and the donor/beneficiary/super-admin profile pages already read/write this exact shape.

`donations` gains:
- `proof_id` BIGINT UNSIGNED nullable, FK -> `donation_proofs.id`. Set when the donation was created via the "Other" channel.

### 23.3 New / updated endpoints

Public:
- `GET /events`, `GET /events/{idOrSlug}` — published only.
- `GET /faq` — published only, sorted by `sort_order`.
- `GET /testimonials` — published only, sorted by `sort_order`.
- `GET /policies/{key}` where `key` ∈ `privacy`, `terms`.
- `GET /content-categories?scope=blog|success_story` — active only.

Admin (`auth:sanctum + role:admin`, super only unless noted):
- `GET / POST / PUT / DELETE /admin/events`
- `GET / POST / PUT / DELETE /admin/faq`
- `GET / POST / PUT / DELETE /admin/testimonials`
- `GET / POST / PUT / DELETE /admin/content-categories`
- `GET /admin/policies`, `PUT /admin/policies/{key}` — edits the single policy doc.
- `GET /admin/profile` — admin's own profile (any admin level), `PUT /admin/profile` — same.
- `GET /admin/bank-accounts?status=pending` — finance + super; `PATCH /admin/bank-accounts/{id}/verify`, `PATCH /admin/bank-accounts/{id}/reject` (with `reason`).
- `GET /admin/donations/proofs?status=pending` — finance + super; `PATCH /admin/donations/{id}/confirm-proof` flips `donations.status` to `completed`.

Donor:
- `POST /auth/change-password` — `currentPassword`, `newPassword` (min 8), `passwordConfirmation`.
- `POST /donations` (existing) — when `paymentMethod=other`, also requires `channel`, `walletNumber` (if EasyPaisa/JazzCash), `reference`, `screenshot` (multipart). Donation enters `pending` status with a linked `donation_proofs` row.

Donor + Beneficiary + Admin:
- `GET /me/bank-account`, `PUT /me/bank-account` — the user's own bank record. PUT resets `status` to `pending` and clears `verified_at`/`rejected_*` so it goes back to the verification queue.

### 23.4 Donation flow updates

The donor donate page (`donor/donate/donor-donate.ts`) now offers exactly **three** top-level methods:

1. **Stripe (Credit/Debit Card)** — backend creates a PaymentIntent and returns `clientSecret` as before. Frontend opens a "Redirecting to Stripe…" dialog while it forwards. Donation row goes `pending → completed` on the Stripe webhook.
2. **PayPal** — frontend shows a "Coming soon" dialog and never submits. The backend should still accept `paymentMethod=paypal` once integrated.
3. **Other (manual transfer)** — frontend forces the donor to pick an `otherChannel` (`easypaisa` / `jazzcash` / `bank`), enter a `reference`, optionally a `walletNumber` (for the wallet channels), and **upload a screenshot**. The backend creates a `donations` row in `pending` + a `donation_proofs` row with `status=pending`. Finance Admin confirms via `PATCH /admin/donations/{id}/confirm-proof`.

Validation already enforced client-side (mirror it in `CreateDonationRequest` Form Request):
- `paymentMethod` ∈ `stripe`, `paypal`, `other`.
- `otherChannel` required when `paymentMethod=other` ∈ `easypaisa`, `jazzcash`, `bank`.
- `walletNumber` required if `otherChannel ∈ easypaisa,jazzcash` — `^03\d{9}$`.
- `reference` required when `paymentMethod=other`.
- `screenshot` required when `paymentMethod=other` — image file ≤ 5 MB.

### 23.5 Receipt generation

The donor donations page renders receipts client-side via a styled popup window + `window.print()` — no server PDF needed for the demo. **For production**, expose `GET /donations/{id}/receipt.pdf` that returns a server-rendered receipt (DomPDF / Browsershot / Snappy) with the same fields the client builds in `shared/utils/receipt.ts`: `receiptNumber` (`EG-` + zero-padded id), donor name (or "Anonymous"), donor email, payment method label, payment reference, request title, beneficiary name, amount in PKR, message, donation timestamp.

---

## 24. Frontend round 2 — UI standardisation

Round 1 (§22) wired the data. Round 2 standardised the look. Don't roll these back.

### 24.1 Button system

Three canonical variants, enforced in `src/styles.css`:

| Variant | Use it for | How to write it |
| --- | --- | --- |
| **Filled primary (orange)** | Page CTA, dialog "Save", "Donate now" | `<p-button styleClass="p-button-primary" …>` |
| **Outlined secondary (white + border)** | Cancel, "Back", "Close", non-CTA actions | `<p-button severity="secondary" [outlined]="true" …>` |
| **Outlined icon-only (square 36×36)** | Row actions (view/edit/delete), header icons (toggle/search/bell), toolbar exports | `<p-button icon="pi pi-…" />` (any severity is fine; the global rule re-shapes it) |

The global rules in `src/styles.css`:
- `.p-button.p-button-primary` — height 38, radius 10, weight 600, orange bg.
- `.p-button.p-button-outlined` — height 38, radius 10, weight 600, white bg + border.
- Any labelled `[text]` button inside `.admin-shell` / `.portal-wrap` / `.p-dialog` is **forced** to render as outlined-secondary so dialogs don't ship with bare "ghost" Cancel buttons.
- Any icon-only button inside the same scopes is **forced** to a 36×36 bordered square (40×40 inside `.admin-header .hdr-icon-btn`).
- Danger variants (`.p-button-danger`) inherit the same shape with red border / text.

The admin header's previously-bare `<button class="toggle-btn">` was replaced with a real `<p-button>` so it inherits the icon-button style.

### 24.2 Status badges (single-line)

Global rule on `.p-tag` and `app-status-badge .status-badge`:
```css
white-space: nowrap !important;
display: inline-flex !important;
align-items: center;
gap: 6px;
line-height: 1.2;
```
Don't override per-page — it's intentional that they never wrap.

### 24.3 Dashboard KPI grid

`.kpi-grid` is **forced** to 4 columns on desktop (≥1100 px), 2 columns ≥600 px, 1 column below. Don't switch back to `auto-fit minmax` — the user explicitly wanted them on one row.

### 24.4 Light admin sidebar

The admin sidebar is now white-on-light to match the donor/beneficiary portals. The collapsed-state and footer logout button still work; if you re-introduce dark mode, set the same overrides on a wrapper class (e.g. `.admin-sidebar.theme-dark`) instead of changing the base.

### 24.5 Shared components added in round 2

| Component | Path | Used by |
| --- | --- | --- |
| `ListToolbarComponent` | `shared/components/list-toolbar/*` | Donor donations, Beneficiary my-requests, Admin events / FAQ / testimonials. Provides search input + per-list filters + PDF/Excel/CSV/Print export buttons. |
| `ImageUploadComponent` | `shared/components/image-upload/*` | Charity logo, team photo, event cover, story cover + gallery, testimonial photo, profile avatars. Implements `ControlValueAccessor` so it slots into reactive forms. Bound value is a string URL (or base64 data URL after the user picks a file). |
| `BankDetailsComponent` | `shared/components/bank-details/*` | Donor / beneficiary / super-admin profiles. Inputs: `[value]` and `[showAdminControls]`. Outputs: `(save)` and `(statusChange)`. Status pill colours: `unverified=secondary`, `pending=warn`, `verified=success`, `rejected=danger`. |

### 24.6 Export utilities (`shared/utils/export-utils.ts`)

Zero-deps. Each list page passes a `columns: ExportColumn[]` array (header + field/getter):
- `exportToCsv(filename, rows, columns)` — RFC 4180 with BOM.
- `exportToExcel(filename, rows, columns)` — HTML-table with `.xls` extension; opens natively in Excel.
- `exportToPdf(title, rows, columns)` / `printList(...)` — open a styled HTML report in a popup and trigger `window.print()`.

Don't reach for `xlsx` / `jsPDF` packages unless we need real cell formatting or layouts — these helpers cover all current needs.

### 24.7 Receipt utility (`shared/utils/receipt.ts`)

Same pattern as export-utils — `downloadDonationReceipt(input)` opens a styled popup with the receipt and auto-prints. Server-side PDF generation should later replace this for archival; until then, this keeps "save as PDF" usable from any browser.

### 24.8 Admin page inventory (added or updated)

| Page | Path | Notes |
| --- | --- | --- |
| Events | `/admin/events` | Full CRUD with rich-text body, cover upload, list toolbar, exports. |
| FAQ | `/admin/faq` | CRUD with sort order; categorised on the public side. |
| Testimonials | `/admin/testimonials` | Avatar upload + 1–5 star rating. |
| Blog/Story Categories | `/admin/content-categories` | Tagged with `scope` (`blog` or `success_story`). |
| Privacy & Terms | `/admin/policies` | Tabbed editor (rich text) writing to `policy_documents` rows. |
| Admin profile | `/admin/profile` | Visible to all admin levels. Editable email/phone/address/city/social + bank account. |
| Charity directory | `/admin/charities` | Now with logo upload + preview thumbnails in the list. |
| Team members | `/admin/team` | Photo upload + preview thumbnails. |
| Beneficiary My Requests | `/beneficiary/my-requests` | Now has a View dialog (modal) showing image, badges, KV grid, progress bar — plus list-toolbar exports. |

Public-side new pages: `/events`, `/events/:slug`, `/faq`, `/privacy`, `/terms`, plus the existing `/success-stories[/:slug]` got a gallery section + impact-card.

### 24.9 Donor change-password

`/donor/change-password` — separate page (not a dialog) so it gets a clean URL for sharing. Linked from the donor sidebar and from the profile page. Uses PrimeNG `<p-password>` with the strength meter on the new-password field. Group-level validator enforces `newPassword === confirmPassword`. Backend should expose `POST /auth/change-password` with the same fields.

### 24.10 What still requires user action

- **Logo background remover** (item #1 from the round-2 task list): cannot be run from a code agent. User uploads `easygiv_logo.png` to remove.bg (or runs ImageMagick locally) and replaces `public/img/easygiv_logo.png` with the transparent version. The header / footer references to it stay the same.

---

## 25. Frontend round 3 — Polish & wiring

This round was about gluing the chrome together: making every nav link land somewhere real, fixing seed data so images actually render, and adding a comprehensive responsive layer so the SPA works on mobile / tablet / desktop. Don't roll these back.

### 25.1 Sidebar HTML rebuilt

The admin sidebar previously rendered a `<ul>` with a mix of `<div class="section-label">` and `<li>` siblings. That is invalid HTML — `<ul>` may only contain `<li>` — and the browser's parser-error recovery was reparenting the section labels and pushing trailing `<li>` items into a **second flex column** on the right edge of the sidebar (a stack of orphan icons). The fix:

- `<ul class="nav">` → `<nav class="nav">`.
- Each section is wrapped in its own `<div class="nav-group">` containing the section label + its `<a class="nav-item">` children.
- Every interactive row (nav links + the Sign-out button) uses the same `.nav-item` class with `width: 100%; min-height: 42px; flex-direction: row; gap: 12px; box-sizing: border-box`. Fixed 22 px icon column, fluid label.
- `.nav` is locked to `flex-direction: column; flex-wrap: nowrap; align-items: stretch; overflow-y: auto`. Nothing can flow into a second column anymore — overflow scrolls the existing column instead.

If you re-introduce nav grouping, **don't** put non-`<li>` children directly inside a `<ul>`. Keep the `<div class="nav-group">` wrapper.

### 25.2 Brand logo replaces the orange "E" badge

- All three sidebars (admin, donor portal, beneficiary portal) now render `<img src="img/easygiv_logo.png" class="brand-logo">` instead of the placeholder `<span class="logo-mark">E</span>`.
- `.admin-sidebar .brand .brand-logo` is `width: 100%; max-width: 200px; height: 48px; object-fit: contain` when expanded; clamps to 44×44 when collapsed.
- `.portal-wrap .portal-brand .brand-logo` is `width: 100%; max-width: 180px; height: 44px; object-fit: contain`.
- The legacy `.logo-mark` rule is preserved as a fallback in case anywhere still references it.

### 25.3 Dashboard

- KPI grid stayed as **`repeat(4, minmax(0, 1fr))` → `repeat(2, …)` ≤1100 px → `1fr` ≤600 px**. We tried `grid-auto-flow: column; overflow-x: auto` for "all in one row" and rolled it back — it's not responsive enough.
- Super-admin dashboard now shows exactly 4 top-line KPIs (Total funds raised, Funds raised this month, Total donors, Active beneficiaries). The pending-counts cards were removed; those queues already live as tables further down the page.
- Chart row is now `<div class="dashboard-charts">` with `grid-template-columns: 2fr 1fr` collapsing to `1fr` ≤1100 px. Each chart is wrapped in `<div class="chart-wrap">` (`position: relative; width: 100%; height: 280px; min-width: 0`) and the underlying `<p-chart>` + `<canvas>` are forced to `width: 100% !important; height: 100% !important`.
- Both `donutOptions` and `trendOptions` set `responsive: true; maintainAspectRatio: false`. Without `maintainAspectRatio: false`, Chart.js renders at its intrinsic aspect ratio and pushes past the column edge. **Don't drop these flags** when adding new charts.

### 25.4 Button system — final polish

The unified icon-button rule from §24.1 was tightened so the glyph centres exactly:

```css
.admin-shell .p-button.p-button-icon-only,
.portal-wrap .p-button.p-button-icon-only,
.p-dialog   .p-button.p-button-icon-only,
.list-toolbar .p-button.p-button-icon-only,
.row-actions  .p-button.p-button-icon-only {
  width: 36px !important; height: 36px !important;
  display: inline-flex !important;
  align-items: center !important; justify-content: center !important;
  line-height: 1 !important;
}
/* The inner span PrimeNG injects has its own margin/padding — reset it */
…  .p-button.p-button-icon-only .p-button-icon,
…  .p-button.p-button-icon-only > i {
  margin: 0 !important; padding: 0 !important;
  font-size: 1rem !important; line-height: 1 !important;
  width: auto !important; height: auto !important;
  display: inline-flex !important;
  align-items: center !important; justify-content: center !important;
}
/* The Angular wrapper element shouldn't add wrapper height */
… p-button.p-element { display: inline-flex; line-height: 0; }
```

The header "toggle / search / bell" buttons inside `.admin-header .hdr-icon-btn` get the same treatment at 40×40.

### 25.5 Comprehensive responsive layer

Single source of truth for breakpoints now lives at the bottom of `src/styles.css`:

- **Tablet ≤ 992 px** — content padding shrinks; **every** inline 2-column grid (`1fr 1fr`, `2fr 1fr`, `1fr 2fr`, `320px 1fr`, `260px 1fr`) and class-based grid (`.form-grid`, `.bank-grid`, `.kv`) collapses to one column via `[style*="grid-template-columns: …"]` selectors. Dialogs cap at 92 vw.
- **Phone ≤ 600 px** — page headers stack (title block + full-width action button), 3-column inline grids collapse to 1, list-toolbar wraps so search becomes its own row, charts shorten to 220 px, dialogs become 96 vw with full-width footer buttons, admin header tightens (only the avatar shows on the right; user-name hides), KPI cards drop to 1 column.
- **Tiny ≤ 420 px** — breadcrumb crumbs hide to recover vertical space, header title shrinks.

The `[style*="grid-template-columns: …"]` selectors mean new pages inherit the responsive behaviour as long as you keep using those familiar inline grid shapes. Class-based grids should be added to the `.form-grid, .bank-grid, .kv` rule when introduced.

### 25.6 Admin header — search + notifications now wired

The header's previously-decorative search and bell icons are now functional:

**Search dialog** (`<p-dialog>`, 640 px):
- Live search across donation requests (title/description/beneficiary/city), beneficiaries (name/CNIC/phone/city), and users (name/email/phone/role).
- Results grouped by type, capped at 30, each row routes to the relevant admin page on click (`/admin/request-review`, `/admin/beneficiary-approvals`, `/admin/users`).
- Loads data lazily on first open from `MockDataService.getRequests / getBeneficiaries / getUsers`.

**Notifications popover** (`<p-popover>`, 380 px):
- Bell badge shows the **real** unread count derived from `notifications().filter(n => !n.isRead).length` and disappears when zero.
- Each notification has an icon (per type — beneficiary/request/donation/disbursement), title, body, relative timestamp ("just now", "5 min ago", "3 days ago"), and an orange dot if unread.
- Click marks-as-read AND routes to the relevant page (e.g. request notifications open `/admin/request-review` with `?requestId=…` if data carries it).
- "Mark all as read" header link, "View all notifications" footer link.

When the Laravel API ships, replace `MockDataService.getNotifications` with `GET /notifications?recipient=admin` and have `markAllRead()` POST to `/admin/notifications/read-all`.

### 25.7 Admin header user-menu wiring

`menuItems` in `admin-header.ts` now have real `command` handlers — previously they did nothing. The menu opens "My Profile" → `/admin/profile`, then a separator, then "Sign out" → `auth.logout()`. (The user reduced the menu from three to two items + separator + sign out; that edit was kept.)

### 25.8 Home page wired to dynamic data

The hardcoded swiper slides and event cards on `/home` were placeholder HTML pointing at dead static URLs (`donation-details.html`, `event-details.html`, `donations.html`). Replaced with `@for` loops:

- **Donations slider** (`@for (d of donations(); track d.id)`) — pulled from `MockDataService.getRequests()` filtered to `active / partially_funded / fully_funded`. Title and "Donate now" both `[routerLink]="['/request', d.id]"`.
- **Events grid** (`@for (e of events(); track e.id)`) — pulled from `ContentStoreService.publishedEvents().slice(0, 4)`. Title + "Event Details" both `[routerLink]="['/events', e.slug]"`. "Explore More" header CTA goes to `/events`.
- Banner "Make Donation" CTA now routes to `/browse`.
- Each card image gets `(error)="onCardImgError($event)"` — falls back to `donation-1.jpg`, hides the element if even that fails.

### 25.9 Seed image paths fixed

The seeds in `MockDataService.requests` and `ContentStoreService` referenced files that **don't exist** in `public/img/` (`donations-img-1.png` … `donations-img-5.png`). Real assets are `donation-1.jpg` … `donation-4.jpg`, `event-img.jpg`, `event-details.jpg`, `donation-details-img.jpg`. All seed image paths were corrected.

Important: localStorage keys in `ContentStoreService` were **bumped from `*` to `*_v2`** (`easygiv_blogs_v2`, `easygiv_stories_v2`, `easygiv_events_v2`) so anyone with the old broken seed cached locally automatically picks up the new defaults. **If you change a seed in the future, bump the key again** or users will keep their stale localStorage.

### 25.10 Website request-detail page — breadcrumbs + image fallback

`/request/:id` was rebuilt:

- New `<section class="ul-breadcrumb">` at the top matching the about-us page pattern: `Home › Browse Requests › <title>`.
- Hero became a real `<img>` inside `.rd-hero` (`object-fit: cover; height: 360px; 220 px on mobile`) with a chained `(error)` handler — falls back to `donation-details-img.jpg` → `donation-1.jpg` → hides.
- Tags overlay on top of the hero image instead of crowding above the title.
- Meta row: city / posted date / beneficiary, each with a `pi-` icon.
- `.rd-grid` is `2fr 1fr` collapsing to `1fr` at ≤992 px; sticky aside drops to static on tablet/mobile.

Use this same pattern (breadcrumb section + native `<img>` with onError chain + responsive `.rd-grid`) when adding any other public detail page.

### 25.11 Footer rewrite

Footer was a hardcoded mess of dead `*.html` URLs. Now standalone with `RouterLink` + `CommonModule`:

- **Quick Links section** rebuilt — **removed** "Our Services". Now shows: Home · About Us · **Browse Requests** · Success Stories · Events · Blogs · FAQ · Contact Us.
- **Recent Posts widget** is dynamic — pulls 2 most recent published blog posts from `ContentStoreService.publishedBlogs()`. Each card routes to `/blogs/:id`.
- **Newsletter "Privacy Policy"** mention links to `/privacy`.
- **Bottom bar** — `Terms & Conditions` → `/terms`, `Privacy Policy` → `/privacy`. Copyright year is `{{ year }}` (live `new Date().getFullYear()`) instead of the legacy vendor JS that filled `#footer-copyright-year`.
- Logo image links back to `/home`.

### 25.12 Things to NOT do (round 3 additions)

- Don't put non-`<li>` children directly inside a `<ul>` (admin sidebar regression risk — see §25.1).
- Don't drop `responsive: true; maintainAspectRatio: false` on Chart.js options. Wrap charts in a `.chart-wrap` (or equivalent fixed-height container) so they have something to fit into.
- Don't add a new admin/portal page without `min-width: 0` on its grid items if it has a chart, table, or long-text column inside a multi-column grid — without it, those children overflow horizontally.
- Don't change a `ContentStoreService` seed without bumping its localStorage key — existing users will keep the stale cached version.
- Don't reintroduce `donations-img-*.png` paths anywhere — those files don't exist. Use `donation-1.jpg` … `donation-4.jpg`.
- Don't link to `*.html` files (`donations.html`, `event-details.html`, `services.html`, etc.) anywhere — they don't exist; use Angular `routerLink` to the SPA route.

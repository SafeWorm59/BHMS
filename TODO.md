+# BHMS Laravel + React Integration — Implementation Tracker

## Phase 1: Laravel 11 Backend
- [x] 1.1 Create Laravel 11 project in `backend/`
- [x] 1.2 Install Sanctum, Reverb, required packages
- [x] 1.3 Configure CORS, Sanctum, database for MySQL
- [x] 1.4 Create all 11 database migrations
- [x] 1.5 Create all Models with relationships
- [x] 1.6 Create Gates/Policies for role-based access
- [x] 1.7 Create API Controllers (Auth, Dashboard, Rooms, Tenants, Payments, Issues, Messages, Notifications, Reports, Inquiries, Settings)
- [x] 1.8 Create Form Request validation classes
- [x] 1.9 Create Broadcast Events for realtime
- [x] 1.10 Create Scheduled Commands (monthly invoices, daily overdue)
- [x] 1.11 Create Seeders with sample data
- [x] 1.12 Set up API routes and channel authorization
- [x] 1.13 Configure Laravel Reverb

## Phase 2: Frontend API Layer
- [x] 2.1 Create `src/lib/api.ts` — Axios client with Sanctum CSRF
- [x] 2.2 Create `src/lib/schemas.ts` — Zod validation schemas
- [x] 2.3 Create `src/lib/echo.ts` — Laravel Echo client
- [x] 2.4 Rewrite `src/components/role-provider.tsx` for real auth
- [x] 2.5 Create `src/components/auth-guard.tsx`
- [x] 2.6 Create all TanStack Query hooks (`useAuth`, `useRooms`, `useTenants`, `usePayments`, `useIssues`, `useNotifications`, `useDashboard`, `useReports`, `useSettings`, `useInquiries`, `useRealtime`)

## Phase 3: Wire Up Pages
- [x] 3.1 Update `App.tsx` with auth guards
- [x] 3.2 Update `Login.tsx` with real auth
- [x] 3.3 Update `Dashboard.tsx` with real stats/charts/activity
- [x] 3.4 Update `Rooms.tsx` with real CRUD + pagination
- [x] 3.5 Update `Tenants.tsx` with real CRUD + avatar upload + RHF+Zod
- [x] 3.6 Update `Rent.tsx` with real payments + bulk generate + mark paid
- [x] 3.7 Update `Issues.tsx` with real chat + Echo realtime
- [x] 3.8 Update `Notifications.tsx` with real data + Echo
- [x] 3.9 Update `Reports.tsx` with real aggregated data + export
- [x] 3.10 Update `Settings.tsx` with real profile/password/preferences
- [x] 3.11 Update `MyPortal.tsx` with tenant-only data + issue reporting
- [x] 3.12 Update `Explore.tsx` with real available rooms + inquiry
- [x] 3.13 Update `Topbar.tsx` with real notifications + user data

## Phase 5: Staff Restriction (Option A)
- [x] 5.1 Sidebar: Removed Dashboard, Rooms, Tenants, Payments, Reports, Settings from Staff
- [x] 5.2 Routes: Staff API endpoints restricted to only Issues and Notifications
- [x] 5.3 Frontend routes: Staff AuthGuard redirects / → /issues
- [x] 5.4 Login redirect: Staff lands on /issues after login
- [x] 5.5 Topbar: Hide Settings menu items for Staff
- [x] 5.6 IssuePolicy: Staff can view and update any issue
- [x] 5.7 AuthServiceProvider: Registered IssuePolicy
- [x] 4.5 Frontend build passes successfully

## Backend Setup Steps
1. `cd backend && composer install`
2. `cp .env.example .env` — configure MySQL DB credentials
3. `php artisan key:generate`
4. `php artisan migrate --seed`
5. `php artisan serve` (API on :8000)
6. `php artisan reverb:start` (WebSocket server)

## Frontend Setup Steps
1. `cd haven-hub-main && npm install`
2. `npm run dev` (Vite dev server on :8080)

## Default Login Credentials (from seeder)
- **Owner:** jane@bhms.app / password
- **Staff:** rico@bhms.app / password
- **Tenant:** maria.s@example.com / password


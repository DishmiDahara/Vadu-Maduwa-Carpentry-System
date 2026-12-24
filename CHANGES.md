# Wadu Maduwa (WoodCraftPro) — Admin Overhaul Changelog

## Phase 1 Checkpoint — Backend Security, Core Models & REST APIs
- **Housekeeping**: Updated `.gitignore` to exclude `woodcraftpro-frontend/woodcraftpro-frontend/`, `uploads/`, and `.env*`; removed the nested-copy `postbuild` script from `woodcraftpro-frontend/package.json` and deleted the nested copy.
- **Security**:
  - Added `JwtAuthenticationFilter` (`OncePerRequestFilter`) and wired it in `SecurityConfig` so every admin and write endpoint (plus dormant `/api/bills`, `/api/payments`, `/api/quotations`) requires a valid Bearer JWT.
  - Added `LoginAttemptService` (5 failures / 15-minute lockout) and removed the plain-text/`admin123` backdoor from `AuthController`; added `GET /api/auth/me` and `POST /api/auth/change-password`.
  - Added `DataInitializer` to BCrypt-hash any legacy plain-text passwords and bootstrap initial admin user, workshop settings, and default categories.
  - Externalized DB credentials, JWT secret, CORS origins (supporting localhost + Vercel/Netlify HTTPS origins), and upload folder via environment variables in `application.properties`.
- **New & Fixed Backend Modules (Zero Pricing)**:
  - `CustomOrder`, `OrderStatusHistory`, `OrderNote`, `OrderAttachment` + `CustomOrderController` (`/api/custom-orders`): sequential `WM-YYYY-0001` numbers, 24h duplicate detection, structured + workshop-verified dimensions, quantity, scheduling dates, priority, carpenter assignment, order source, 10-stage status pipeline with required reason for `ON_HOLD`/`CANCELLED`, status history, internal notes, attachments, bulk status, duplicate, archive/restore, filtering, sorting, pagination.
  - `FileUploadController` (`/api/uploads`, `/api/uploads/public`, `GET /api/uploads/{filename}`): real disk persistence replacing `blob:` URLs.
  - `CustomerProfile` + `CustomerController` (`/api/customers`): phone-normalized customer directory aggregating orders & inquiries with notes/tags.
  - `Inquiry` + `InquiryController` (`/api/inquiries`): search/date filters, internal notes, standardized `NEW`/`CONTACTED`/`COMPLETED` statuses, and `POST /api/inquiries/{id}/convert-to-order`.
  - `Feedback` + `FeedbackController` (`/api/feedback`): public submit (`PENDING`), public approved listing, admin moderation (`APPROVED`/`HIDDEN`/`DELETE`).
  - `WorkshopSettings` + `SettingsController` (`/api/settings`, `/api/settings/public`): DB-backed workshop profile, carpenters list, and WhatsApp templates (no currency/pricing).
  - `Product` + `ProductController`: accepts both `categoryId` and `category` object, supports `featured`, `displayOrder`, `additionalImagesJson`, and `/duplicate`; `basePrice` stays dormant and `@JsonIgnore`d.
  - `GalleryController`: added `PUT /api/gallery/{id}` for editing showcase photos.
  - `DashboardController` + `HealthController`: real server-side actionable KPIs, pipeline counts, needs-attention alerts, 6-month trend, product/district/wood breakdowns, upcoming deliveries, notification feed, and global search (no financial metrics).
- **Verified**: `./mvnw.cmd -q -DskipTests package` exited with code `0`.

## Phase 2 Checkpoint — Frontend API, Auth, Settings Context & Styles
- Upgraded `src/services/api.js`: env-driven `VITE_API_BASE_URL`, JWT `Authorization` interceptor, automatic 401 session-expiry handling, removed silent `localStorage` fallbacks from admin operations, added real upload and full CRUD endpoints.
- Added `src/utils/workshopHelpers.js`: shared status/priority/source constants, Sri Lankan phone normalizer, WhatsApp template renderer, ISO date formatters, CSV exporter (no prices), and printable Workshop Job Card generator (no prices).
- Added `src/context/WorkshopSettingsContext.jsx`: single source of truth fetching `/api/settings/public` for public website components.
- Hardened `src/pages/AdminLoginPage.jsx`: removed pre-filled credentials and 1-click demo login; added accessible alerts and session-expired feedback.
- Updated `src/App.jsx`: guards `admin-dashboard` behind valid JWT session, hides public `<Navbar />` inside Admin Dashboard to eliminate double headers, and listens for `wadu:session-expired`.
- Added `.animate-scale-up` and `.animate-shake` to `src/index.css` and removed unused pricing badge classes.

## Phase 3 Checkpoint — Modular Admin Dashboard
- Replaced monolithic `AdminDashboard.jsx` with a slim orchestrator backed by modular components in `src/components/admin/`:
  - `AdminUI.jsx`: accessible modal (`role="dialog"`, `aria-modal`, `Esc` close), `ConfirmDialog`, `ReasonDialog` (replacing all `window.confirm` and `alert` calls), `StatusBadge` (icon + label + color), `ImageUploadField` (real file upload + live preview), `ErrorBanner`, `EmptyState`, and `Toast`.
  - `AdminOverviewTab.jsx`: date-range filter, 6 actionable non-financial KPI cards, clickable 10-stage order pipeline strip, Needs Attention alerts, Upcoming Deliveries, Quick Actions, and inline SVG/CSS charts (6-month orders trend, orders by product/wood/district).
  - `AdminOrdersTab.jsx` & `OrderModals.jsx`: Table + Kanban board toggle, mobile card layout, multi-filter/sort/pagination, bulk status updates, archive/restore, CSV export (zero pricing), printable Workshop Job Card (zero pricing), full Order Detail modal (workshop-verified measurements, scheduling dates, carpenter assignment, priority, attachments upload/delete, internal notes, status history timeline, templated WhatsApp & tel: links), and New/Edit Custom Order modal.
  - `AdminCustomersTab.jsx`: phone-normalized customer directory with repeat-customer indicator, order & inquiry history drawer, tags/notes editor, and CSV export.
  - `AdminInquiriesTab.jsx`: search/status/date filters, fixed `customerPhone` / `customerEmail` field mapping, real WhatsApp/Call actions, internal notes, one-click Convert to Custom Order, and CSV export.
  - `AdminCatalogTab.jsx`: dynamic Category CRUD modal + Product CRUD with real image upload, additional images, featured/displayOrder/availability toggles, duplicate action, and zero pricing fields.
  - `AdminGalleryTab.jsx`: full Add/Edit/Delete with real image upload, valid default category (`Wooden Doors`), and completion date.
  - `AdminFeedbackTab.jsx`: moderation queue (Approve / Hide / Delete) with Pending/Approved/Hidden filters.
  - `AdminSettingsTab.jsx`: server-saved workshop profile, carpenters roster, editable WhatsApp status templates, and Change Password form.
- Fixed sidebar layout (non-scrolling fixed rail, actionable badges for New/Pending orders, New inquiries, Pending reviews), global search bar, notification bell + browser tab title count, and real server connection status indicator (`Server Connected` / `Server Offline`).
- **Verified**: `npm --prefix woodcraftpro-frontend run build` and `npm --prefix woodcraftpro-frontend run lint` both passed with exit code `0` (0 errors).

## Phase 4 Checkpoint — Public Website Server Wiring & Verification
- **CustomOrderPage (`src/pages/CustomOrderPage.jsx`)**:
  - Customer-uploaded design photos now upload to `/api/uploads/public` (persistent server storage) instead of dead `blob:` URLs, while keeping instant local preview and never posting `blob:` URLs to the server.
  - Corrected dimension labels (`Height / Length (cm)`, `Width (cm)`, `Thickness (cm)`) and added Quantity, optional Email, and optional Preferred Completion Date fields.
  - Submits custom orders to `POST /api/custom-orders` (receiving sequential `WM-YYYY-XXXX` reference) **alongside** the existing WhatsApp submission flow (using live workshop WhatsApp number from `useWorkshopSettings()`).
  - Removed leftover unused 3D/360 state and zero-pricing verified.
- **ContactPage (`src/pages/ContactPage.jsx`)**:
  - Wired contact form submission to `POST /api/inquiries` with loading, error, and confirmation states, plus automatic prefill of `productInterest` from catalog clicks.
  - Reads live address, phone, office phone, email, Google Maps link, and opening hours from `useWorkshopSettings()`.
- **FeedbackPage (`src/pages/FeedbackPage.jsx`)**:
  - Loads approved reviews from `GET /api/feedback/public` (graceful fallback when backend is offline).
  - Wired review submission to `POST /api/feedback` (`PENDING` moderation queue) with honest confirmation text (no fake immediate publish, no `alert()`).
- **CatalogPage (`src/pages/CatalogPage.jsx`) & GalleryPage (`src/pages/GalleryPage.jsx`)**:
  - Load live products/categories (`GET /api/products`, `GET /api/categories`) and showcase photos (`GET /api/gallery`) with `resolveMediaUrl(...)`, filtering to `available !== false`, dynamic category pills, and graceful offline fallback.
  - Clicking a catalog product inquiry pre-fills that product in `ContactPage`.
- **Footer (`src/components/Footer.jsx`)**:
  - Uses `useWorkshopSettings()` for unified address, Google Maps link, hotline/office phone, WhatsApp link, email, and working hours (eliminating conflicting hardcoded contact info).
- **Backend Unit Tests & Full Verification**:
  - Added JUnit 5 + Mockito tests: `PhoneUtilTest`, `SecurityComponentsTest` (JWT, 5-attempt lockout, `@JsonIgnore basePrice` verification), and `CustomOrderControllerTest` (sequential order numbers, required-field validation, `ON_HOLD`/`CANCELLED` reason enforcement, zero pricing).
  - Verified `cd woodcraftpro-backend ; .\mvnw.cmd test package`: **10/10 tests passed, BUILD SUCCESS**.
  - Verified `npm --prefix woodcraftpro-frontend run build` and `npm --prefix woodcraftpro-frontend run lint`: **0 errors, BUILD SUCCESS**.
  - Verified case-sensitive zero-pricing audit across all admin and custom-order files: **0 pricing fields, calculations, or labels**.

## Security & UI Cleanup — Remove Public Admin Portal Button & Hardcoded Credentials
- **Navbar (`src/components/Navbar.jsx`) & `LanguageContext.jsx`**: Removed the public `Admin Portal` (`ඇඩ්මින් පිවිසුම` / `நிர்வாகி உள்நுழைவு`) button from desktop and mobile navigation so visitors no longer see an admin login button on the public navbar. Only already-authenticated admins see `Admin Desk` and `Logout`.
- **Direct Admin URL Route (`src/App.jsx`)**: Added URL path/hash routing (`/admin` or `#/admin`) so the workshop owner can open the Staff Portal directly via URL without a public navbar link.
- **Credential Removal (`application.properties`, `DataInitializer.java`, `JwtTokenProvider.java`)**: Removed all hardcoded DB usernames/passwords, default admin bootstrap password, and fallback JWT signing secret from source files. Configuration now relies strictly on environment variables (`SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `APP_JWT_SECRET`, `APP_ADMIN_USERNAME`, `APP_ADMIN_PASSWORD`) or local-only `application-local.properties` (ignored by git).

## Global Official Icons & Complete Pricing Removal Audit
- **Official SVG Icons (`lucide-react`)**:
  - Verified zero emojis remain anywhere in `woodcraftpro-frontend` or `README.md`.
  - Standardized category & service icons across [HomePage.jsx](woodcraftpro-frontend/src/pages/HomePage.jsx), [ServicesPage.jsx](woodcraftpro-frontend/src/pages/ServicesPage.jsx), and [AboutPage.jsx](woodcraftpro-frontend/src/pages/AboutPage.jsx) (`DoorOpen`, `Grid2x2`, `Layers`, `Columns3`), replacing remaining text arrow symbols (`&rarr;`, `→`) in [AdminInquiriesTab.jsx](woodcraftpro-frontend/src/components/admin/AdminInquiriesTab.jsx) and [OrderModals.jsx](woodcraftpro-frontend/src/components/admin/OrderModals.jsx) with official `ArrowRight` icons.
  - Replaced `BadgePercent` in [TrustProofSection.jsx](woodcraftpro-frontend/src/components/TrustProofSection.jsx) with `SlidersHorizontal`.
- **Complete Pricing/Quote Text Removal**:
  - Updated remaining quotation/budget/pricing copy in [TrustProofSection.jsx](woodcraftpro-frontend/src/components/TrustProofSection.jsx), [HomePage.jsx](woodcraftpro-frontend/src/pages/HomePage.jsx), [CustomOrderPage.jsx](woodcraftpro-frontend/src/pages/CustomOrderPage.jsx), and all three languages (`EN`, `SI`, `TA`) in [LanguageContext.jsx](woodcraftpro-frontend/src/context/LanguageContext.jsx).
- **Verified**: `npm --prefix woodcraftpro-frontend run build` & `lint` passed (`0` errors).

## Product Inquiry Image in WhatsApp Messages
- Added `resolveAbsoluteMediaUrl(url)` in [api.js](woodcraftpro-frontend/src/services/api.js) to convert relative `/images/...` and `/api/uploads/...` paths into clickable absolute HTTPS URLs for WhatsApp messages (while excluding temporary `blob:`/`data:` URLs).
- Updated [CatalogPage.jsx](woodcraftpro-frontend/src/pages/CatalogPage.jsx), [HomePage.jsx](woodcraftpro-frontend/src/pages/HomePage.jsx), [GalleryPage.jsx](woodcraftpro-frontend/src/pages/GalleryPage.jsx), and [App.jsx](woodcraftpro-frontend/src/App.jsx) so every **Inquire / Order** action passes normalized product title, category, and image URL and scrolls smoothly to the inquiry view.
- Upgraded [ContactPage.jsx](woodcraftpro-frontend/src/pages/ContactPage.jsx) to show the selected product preview card (image, title, category, clear button), include the selected product name, category, and full Product Image URL in WhatsApp messages and saved inquiries, and provide a direct **Send Inquiry via WhatsApp (with Image)** button on the form and post-submit confirmation.
- Updated [CustomOrderPage.jsx](woodcraftpro-frontend/src/pages/CustomOrderPage.jsx) to include the shareable design/reference image URL in WhatsApp custom order messages.

## Workshop WhatsApp Number Update (`076 328 8611`)
- Updated default WhatsApp number to `94763288611` (`076 328 8611`) across [WorkshopSettingsContext.jsx](woodcraftpro-frontend/src/context/WorkshopSettingsContext.jsx), [ContactPage.jsx](woodcraftpro-frontend/src/pages/ContactPage.jsx), [CustomOrderPage.jsx](woodcraftpro-frontend/src/pages/CustomOrderPage.jsx), [Footer.jsx](woodcraftpro-frontend/src/components/Footer.jsx), [SettingsController.java](woodcraftpro-backend/src/main/java/com/woodcraftpro/controller/SettingsController.java), and [DataInitializer.java](woodcraftpro-backend/src/main/java/com/woodcraftpro/config/DataInitializer.java) (including automatic migration of the prior default row on startup).
- Added `formatSriLankaLocalPhone` and optional fallback support to `normalizeSriLankaPhone` in [workshopHelpers.js](woodcraftpro-frontend/src/utils/workshopHelpers.js) so `076 328 8611 (WhatsApp)` renders clearly on both the Contact page and Footer.
- Replaced primary contact number defaults (`077 376 9849`) with `076 328 8611` across [WorkshopSettingsContext.jsx](woodcraftpro-frontend/src/context/WorkshopSettingsContext.jsx), [ContactPage.jsx](woodcraftpro-frontend/src/pages/ContactPage.jsx), [Footer.jsx](woodcraftpro-frontend/src/components/Footer.jsx), [workshopHelpers.js](woodcraftpro-frontend/src/utils/workshopHelpers.js), [SettingsController.java](woodcraftpro-backend/src/main/java/com/woodcraftpro/controller/SettingsController.java), and [DataInitializer.java](woodcraftpro-backend/src/main/java/com/woodcraftpro/config/DataInitializer.java).

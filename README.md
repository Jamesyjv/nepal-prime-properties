# Nepal Prime Properties - Internal Operations Web App

A responsive internal operations web app custom-built for **Nepal Prime Properties**, a real estate company operating in Kathmandu Valley and Nepal. Designed for a tight-knit team of 3 to 5 members to manage property inventory, buyers, owners, deals pipeline, finances, commissions, and field-level activity logs.

---

## 🌟 Tech Stack & Architecture

- **Frontend & Framework**: Next.js 16 (React 19, App Router) + Tailwind CSS (v4)
- **Deployment**: Configured for standard zero-config deployment on **Vercel Free Plan**
- **Database & Auth**: Supabase (PostgreSQL with strict Row Level Security, email + password auth, and storage for property photos)
- **State & Real-Time Sync**: Hybrid dual-mode (instant local storage persistence out-of-the-box + live real-time Supabase synchronization when keys are provided)

---

## 🎨 Design System

- **Color Palette**:
  - Primary Orange: `#F97316` (Tailwind `orange-500`)
  - Orange Hover: `#EA580C` (Tailwind `orange-600`)
  - Light Orange Tint: `#FFF7ED` (Tailwind `orange-50`) for cards, active states, and hover accents
  - Backgrounds: Clean Pure White `#FFFFFF`
  - Typography: Dark Gray `#1F2937` (`text-gray-900`) and Muted Gray `#6B7280` (`text-gray-500`)
- **Responsive Layout**:
  - **Desktop**: Sleek, fixed sidebar navigation on the left
  - **Mobile**: Sticky bottom tab bar navigation (Dashboard, Properties, Deals, Clients, and slide-up More drawer for Finance, Activity Log, and Team Settings)
  - **Responsive Tables**: All table views automatically transform into card layouts on mobile screens
  - **Touch Targets**: Minimum 44px tap-friendly buttons throughout

---

## 📋 Features by Page

### 1. Dashboard (`/`)
- **Key Metrics**:
  - Total Properties, Available, In Progress, Closed
  - Expected Commission (from active pipeline deals)
  - Earned Commission (from closed deals only)
  - This Month's closed earnings
- **Urgent Overdue Follow-ups**: Highlighted in red with client name, phone tap-to-call, and due date
- **Active Pipeline Deals Summary**: Quick status of ongoing high-value negotiations
- **Live Team Activity Feed**: Recent field-level changes across the platform

### 2. Properties Inventory (`/properties`)
- **Dual View Modes**: Switch between Grid Cards and Table View (auto-cards on mobile)
- **Search & Filters**: By title, property type, status, location/municipality, price range, and assigned team member
- **Nepali Real Estate Fields**:
  - Title, Type (Land / House / Apartment / Commercial)
  - Municipality, Ward number, Kitta Number (कित्ता नं.)
  - **Land Measurement**: Dual unit toggle between **Ropani-Aana-Paisa-Daam (RAPD)** and **Square Feet (Sq. Ft.)** with automatic conversion:
    - 1 Ropani = 16 Aana = 5,476 sq. ft.
    - 1 Aana = 4 Paisa = 342.25 sq. ft.
    - 1 Paisa = 4 Daam = 85.56 sq. ft.
    - 1 Daam = 21.39 sq. ft.
  - Road width (e.g. 20 ft pitched) and Facing direction (East, West, North, South, etc.)
  - Asking Price in NPR with Nepali numbering formatting (`1,00,000` / `50,00,000`)
  - Owner (linked from Clients directory)
  - Lalpurja status (Available, In Bank, With Owner, Under Transfer)
  - Internal notes & status (Available, In Progress, Sold)
- **Media & Location**:
  - Google Maps location link with an **"Open in Maps"** button
  - Photo upload & gallery with **Full-Screen Lightbox Viewer**
  - Photo album link field (Google Drive or Facebook albums)
  - Video link field (YouTube or Google Drive) with an **"Open video"** button
- **Audit Information**: Displays *"Added by [name] on [date]"* and *"Last edited by [name] on [date]"* on every property

### 3. Clients Directory (`/clients`)
- **Client Types**: Buyers (with budget in NPR) and Property Owners
- **Fields**: Name, phone (with direct `tel:` tap-to-call), email (`mailto:`), lead source (Facebook, Referral, Walk-in, Broker), assigned team member, next follow-up date, notes
- **Overdue Detection**: Red warning badges and alerts if `next_follow_up < today`
- **Client Profile Modal**:
  - Detailed overview of client
  - **Linked Properties**: Automatically shows all properties listed by this owner
  - **Deal History**: Displays all deals involving this client
  - Added by and Last edited by audit metadata

### 4. Deals Pipeline (`/deals`)
- **8 Stages**: `Inquiry` → `Site Visit` → `Negotiation` → `Token Received` → `Agreement Signed` → `Lalpurja Transfer` → `Closed` / `Cancelled`
- **Interactive Kanban Board**: Horizontal drag-and-scroll pipeline view + Table view
- **Deal Information**: Linked property, linked buyer, agreed price, token amount, commission % (default 2%), auto-calculated commission amount, closing lead member
- **Commission Splits**: Percentage and amount allocation per team member
- **5-Point Document Checklist**:
  1. Lalpurja (लालपुर्जा) copy
  2. Citizenship (नागरिकता) copies
  3. Tax clearance (कर चुक्ता प्रमाणपत्र)
  4. Trace map & field book (नक्सा ट्रेस)
  5. Written agreement (राजिनामा/सम्झौता)
- **CRITICAL BUSINESS RULES**:
  - **Rule 1**: A property is marked **"Sold"** and commission is **"Earned"** **ONLY** when the deal reaches `Closed`. Before that, commission is `Expected`.
  - **Rule 2**: If a deal is marked `Cancelled`, the property automatically returns to `Available` status and the commission is removed from expected totals.
  - **Rule 3**: Moving a deal to `Closed` triggers a **Mandatory Confirmation Dialog** explaining the permanent financial and inventory updates.

### 5. Finance & Profit Analytics (`/finance`)
- **Key Cards**:
  - **Net Profit** = Earned Commission minus Expenses
  - Total Earned Commission (Closed deals)
  - Total Operational Expenses
  - Total Expected Commission (Pending deals)
- **Monthly Orange Performance Chart**: Interactive bar chart comparing earned commissions vs expenses over time
- **Commission per Team Member**: Breakdown of earned and expected commission per member based on deal splits
- **Expenses Management**:
  - Categories: `ads`, `photography`, `fuel`, `brokerage payout`, `other`
  - Add expense modal with amount in NPR, date, and receipt note
  - Delete expense capability

### 6. Activity Log (`/activity`)
- **Field-Level Audit Trail**:
  - Tracks every `create`, `edit`, `delete`, and `status_change` across properties, clients, deals, and expenses
  - Shows user name, exact timestamp, action badge, record type, record name, and exact field changes:
    - E.g. *"Asking price: NPR 50,00,000 → NPR 48,00,000"*
    - E.g. *"Status: Available → In Progress"*
    - E.g. *"Stage: Lalpurja Transfer → Closed"*
- **Search & Filters**: By team member, record type, action type, and date
- **Immutable & Secure**: Log entries cannot be edited or deleted by anyone (enforced in code and database RLS)

### 7. Team & Access Controls (`/team`, `/login`, `/signup`)
- **Capacity**: Maximum **5 team accounts** enforced
- **First Account is Admin**: Can remove users and update the shared access code
- **Shared Team Access Code**: Required during signup and validated server-side
- **Self-Service**: Users can log in, log out, change their own password, and reset forgotten passwords by email
- **Quick Switcher**: One-click demo login buttons for easy local testing

---

## 🛠️ Setup & Local Development

### 1. Clone & Install Dependencies
```bash
git clone <repo-url>
cd "Nepal Prime Properties "
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Add your Supabase project credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```
*(Note: If `.env.local` is empty, the application seamlessly runs in local preview mode with realistic pre-seeded Nepal properties and deals).*

### 3. Run Supabase Database Schema
Open your Supabase project dashboard, navigate to the **SQL Editor**, and execute the script found in:
```
supabase/schema.sql
```
This automatically sets up:
- `team_settings`, `profiles`, `properties`, `clients`, `deals`, `expenses`, and `activity_logs` tables
- Row Level Security (RLS) on all tables
- Append-only security policy on `activity_logs` (SELECT and INSERT only)
- Public storage bucket `property-photos` with authenticated upload policies

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production Build
```bash
npm run build
npm start
```

---

## 🚀 Deploying to Vercel (Free Plan)

1. Push your repository to GitHub.
2. Sign in to [Vercel](https://vercel.com) and click **"New Project"**.
3. Import this repository.
4. Add the following Environment Variables in the Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Click **Deploy**. Vercel will build and deploy the Next.js application at a free `*.vercel.app` domain. No custom domain or paid tier required!

---

## 🏢 Demo Accounts

Default Team Access Code: **`PRIME2026`**

Pre-configured team members:
1. **Rohan Shrestha** (`rohan@nepalprime.com`) — *Admin*
2. **Pooja Sharma** (`pooja@nepalprime.com`) — *Member*
3. **Bikash Thapa** (`bikash@nepalprime.com`) — *Member*
4. **Sunita Gurung** (`sunita@nepalprime.com`) — *Member*

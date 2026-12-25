# Santorini Consular & Travel — Client Portal & Admin Desk

International passport, visa, and private airline booking portal built with **Next.js 15 (App Router, TypeScript)**, **Tailwind CSS**, **Prisma ORM**, and **PostgreSQL**.

## Quick Local Setup

1. **Create the local PostgreSQL database** (if not created yet):
   ```powershell
   createdb -U postgres santorini
   ```
2. **Update `.env`** with your local PostgreSQL password:
   ```env
   DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/santorini?schema=public"
   ADMIN_EMAIL="admin@santoriniconsular.com"
   ADMIN_PASSWORD="SantoriniAdmin2026!"
   STORAGE_DIR="./storage/uploads"
   ```
3. **Push the Prisma schema & seed initial services, admin account, and demo client**:
   ```powershell
   cd C:\Users\pc\Desktop\santorini
   npm run db:push
   npm run db:seed
   ```
4. **Start the development server**:
   ```powershell
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Optional — Visual Database Editor (Prisma Studio)**:
   ```powershell
   npm run db:studio
   ```

## Default Seeded Accounts (after `npm run db:seed`)

- **Admin Officer Desk (`/admin`)**:
  - Email: `admin@santoriniconsular.com`
  - Password: `SantoriniAdmin2026!`
- **Demo Client Account (`/portal`)** *(includes an approved Santorini Passport dossier `SNT-PAS-4091` and a quoted flight request `SNT-FLT-8104`)*:
  - Email: `elena.vance@example.com`
  - Password: `ClientPass2026!`

## Key Features Implemented
- **Direction B (Diplomatic Passport Heritage)** identity: Passport Navy (`#0E1B33`), Diplomatic Burgundy (`#6B1D2F`), Brushed Brass (`#A6833A`), Security Paper (`#F8F7F3`), Forest Verified (`#1B5E4B`), `Newsreader` + `IBM Plex Sans` + `IBM Plex Mono`.
- **Authenticated Client Portal (`/portal`)**: Account registration with **profile portrait upload**, guided 4-step passport/visa application wizard (`/portal/apply`), concierge airline booking desk (`/portal/flights/new`), private dossiers with **conditional Santorini Passport booklet artwork**, live invoice & approval cards, and inline document re-uploads.
- **Admin Approval Desk (`/admin`)**: Searchable review queues for passport/visa applications and flight bookings, inline document verification/re-upload flagging, one-click **Approve**, **Issue Invoice**, **Confirm Paid**, and **Mark Ticketed** actions, plus live service & agency contact editors.
- **Windows Note**: Always run `npm run build` from the canonical path `C:\Users\pc\Desktop\santorini` (capital `Desktop`) to avoid duplicate React module casing warnings on Windows.

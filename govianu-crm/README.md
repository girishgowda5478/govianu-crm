# Govianu CRM

A CRM dashboard for managing leads, customers, property enquiries and follow-ups across the Govianu group's four platforms:
PartnerMyBusiness.ai, RentMySite.ai, NomadLivings.com and Govianu.com.

Built with React 18 + Vite 5, plain CSS, React Router and Lucide icons. Data is stored in the browser's localStorage.

## Features

| Page | What it does |
| --- | --- |
| Dashboard | Total, new and converted leads, follow-ups due today, 6-month conversion chart, leads by platform, recent enquiries, upcoming follow-ups |
| Leads | Sortable, paginated table; add, edit and delete (with confirmation); search; filter by status, source, employee and platform; CSV export |
| Lead details | All lead fields, one-click Call / WhatsApp / Email, pipeline stage control, notes, follow-up history |
| Pipeline | Seven stages (New to Lost); move leads by drag and drop, arrow buttons or a stage dropdown; filter by platform and employee |
| Follow-ups | Overdue, today, upcoming, completed and all; schedule, edit notes, mark done, change status, delete |
| Projects | Nine projects across the four platforms, each linked to its customer enquiries |

All forms validate required fields (including Indian mobile numbers and email format). Filters live in the URL, so a filtered view can be bookmarked or shared.

## Run locally

Requires Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build locally
```

## Deploy to Vercel

1. Push this folder to a new GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Govianu CRM"
   git branch -M main
   git remote add origin https://github.com/<your-username>/govianu-crm.git
   git push -u origin main
   ```
2. On vercel.com, sign in with GitHub, click **Add New > Project** and import the repository.
3. Keep the detected settings (Framework: Vite, Build: `npm run build`, Output: `dist`) and click **Deploy**.
4. Share the `https://<project>.vercel.app` URL. Every later `git push` redeploys automatically.

`vercel.json` rewrites all routes to `index.html`, so links like `/leads/lead_001` work on refresh.

## Data and demo notes

- Sample data (34 leads, 9 projects, follow-ups) is generated relative to today's date, so there are always follow-ups due today, overdue and upcoming.
- Each visitor's changes are saved in their own browser only.
- **Reset demo data** (top-right user menu) restores the original sample data.
- Project names, people and numbers are illustrative demo content.

## Project structure

```
src/
  main.jsx, App.jsx         entry point and routes
  context/                  CrmContext (state + localStorage), UiContext (toasts, lead form)
  data/                     constants and sample data
  utils/helpers.js          dates, validation, formatting, CSV export
  components/
    layout/                 Sidebar, Topbar, AppLayout
    common/                 Modal, ConfirmDialog, badges, Avatar, FormField, EmptyState
    dashboard/              StatCard, ConversionChart, PlatformBreakdown
    leads/                  LeadFormModal, LeadFilters, LeadTable, Pagination
    followups/              FollowUpFormModal, FollowUpItem, FollowUpList
  pages/                    Dashboard, Leads, LeadDetails, Pipeline, FollowUps, Projects, NotFound
  styles/                   global, layout and one stylesheet per page
```

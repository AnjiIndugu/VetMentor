| Prompt | Title | Status |
| --- | --- | --- |
| P1 | Study and rules | Done |
| P2 | Safety check | Done |
| P3 | Vite and data | Pending |
| P4 | Move code | Pending |
| P5 | Safe events | Pending |
| P6 | Learning-site layout | Pending |
| P7 | Home | Pending |
| P8 | Breeds | Pending |
| P9 | Drugs and Diseases | Pending |
| P10 | Tools | Pending |
| P11 | Practice | Pending |
| P12 | Progress | Pending |
| P13 | Login and database | In progress |
| P14 | Deploy | In progress |
| P15 | Final check | Pending |

Additional scoped changes: the standalone Sim tab and its implementation were removed. The Breeding cross simulator and Rations tools remain. P2 captures the current 8-tab app and intentionally skips the removed Sim case. The persisted-theme bootstrap now runs after its icon helper is initialized, avoiding a reload error. P13 is in progress; the Supabase project and workspace schema are configured, the student-count RPC responds, cloud workspace sync is wired, and guest progress is ephemeral. The user reports that Supabase email delivery is fixed and progress restoration works. Signup now distinguishes immediate sessions from accounts requiring email confirmation; pending accounts receive a clear instruction to confirm, then log in. The resend-confirmation control remains removed. P14 is in progress; `npm run build:netlify` and `npm run build:vercel` create clean static upload folders with the app served as `index.html`. The current Netlify app is accessible at `/netlify-dist/index.html`; its domain root returned 404 during the last check. A `.gitignore` now excludes dependencies, generated deploy folders, and environment files. The Vercel package is ready, but no GitHub repository/remote or Vercel deployment has been created. P15 remains pending. P3–P12 remain pending.

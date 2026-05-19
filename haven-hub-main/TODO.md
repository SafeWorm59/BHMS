- [x] Fix blank login: update `src/lib/api.ts` to work even if `VITE_API_URL` is missing (use `/api` and `/sanctum` proxy paths by default).
- [x] Fix React runtime crash: add missing `import React from "react";` in `src/App.tsx` (was causing `React is not defined` white blank page).
- [ ] Rebuild frontend.
- [ ] Run `npm run dev`, open `/login`, confirm it renders.
- [ ] If still blank, check browser console network for `/api/user` and CSRF cookie calls and then inspect backend logs.




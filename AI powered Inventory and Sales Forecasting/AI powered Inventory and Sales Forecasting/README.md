# AI Powered Inventory and Sales Forecasting

Login / Register page + Inventory Dashboard (plain HTML, CSS, JavaScript – no installs needed).

## Folder structure
```
inventorypro/
├── index.html          Login + Register page (start here)
├── dashboard.html      Dashboard (opens after login/register)
├── css/
│   ├── auth.css        Styles for index.html
│   └── dashboard.css   Styles for dashboard.html
├── js/
│   ├── session.js      Shared login-session helper
│   ├── auth.js         Login/Register logic
│   └── dashboard.js    Dashboard logic
└── README.md
```

## Run in VS Code
1. Open the `inventorypro` folder in VS Code (File > Open Folder).
2. Install the **Live Server** extension (by Ritwick Dey).
3. Right-click `index.html` > **Open with Live Server**.
4. Register an account -> the dashboard opens automatically.

## How it works
- Register/Login saves the user in the browser (`localStorage`) -> `js/session.js`
- `dashboard.html` checks the session first; no login = back to `index.html`
- Logout (sidebar) clears the session and returns to the login page

## Where to edit
| Want to change...            | Edit this file        |
|------------------------------|-----------------------|
| Login page look              | css/auth.css          |
| Login / validation logic     | js/auth.js            |
| Dashboard look               | css/dashboard.css     |
| Dashboard features / data    | js/dashboard.js       |

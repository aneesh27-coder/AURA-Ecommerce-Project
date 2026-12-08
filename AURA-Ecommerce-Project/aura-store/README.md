# AURA — E-commerce Website (Web Development Major Project)

A complete, responsive e-commerce website with a **User module** and an **Admin module**,
built with HTML5, CSS3 and vanilla JavaScript. No installation or server is required —
just open `index.html` in any modern browser (Chrome / Edge / Firefox).

## Login credentials
| Role  | Email              | Password  |
|-------|--------------------|-----------|
| Admin | admin@aura.com     | admin123  |
| User  | demo@aura.com      | demo123   |

You can also register a brand-new user account from the Sign-up page.

## Modules & pages (as per project brief)
**User**
| Requirement              | File            |
|--------------------------|-----------------|
| Registration page        | register.html   |
| Login page               | login.html      |
| Dashboard – products     | dashboard.html  |
| Specific product page    | product.html    |
| Add to cart / cart       | cart.html       |
| Order page – user details| checkout.html   |
| Payment – cash on delivery | payment.html  |
| Notification – order placed | toast + bell dropdown + confirmation screen |
| View my orders           | orders.html     |
| Logout                   | Logout button in navbar |

**Admin**
| Requirement              | File                    |
|--------------------------|-------------------------|
| Login page               | admin-login.html        |
| Dashboard                | admin-dashboard.html    |
| Add product page         | admin-add-product.html  |
| View orders page         | admin-orders.html       |
| View customers           | admin-customers.html    |
| Logout                   | Sidebar logout button   |

## Highlights
- Premium dark "midnight & gold" design, glassmorphism, 3D tilt cards, scroll reveals
- **Ambience:** animated aurora background, floating particles, cursor glow, and optional
  generative ambient music + soft sound effects (use the equalizer button in the navbar)
- Full form validation (registration, checkout, add product), password strength meter
- Live search, category filters and sorting; stock tracking and discount badges
- Cart with quantity control, free-delivery threshold (₹999), COD checkout flow with stepper
- Order tracking timeline, order cancellation (restores stock), per-user notifications
- Admin: revenue chart, status breakdown, add / edit / delete products (with live preview and
  image upload), order status management, order details modal, customer insights
- Route guards (users cannot open admin pages and vice-versa), fully responsive

## Data storage
The project is front-end only: data (users, products, orders, carts, notifications) is stored in the
browser's `localStorage`, seeded with sample products, customers and orders on first launch.
To reset everything, clear the site's localStorage (DevTools → Application → Local Storage → Clear).
Passwords are stored in plain text for demonstration only; a real deployment would use a
server-side database with hashed passwords.

## Folder structure
```
aura-store/
├─ index.html, register.html, login.html, dashboard.html, product.html,
│  cart.html, checkout.html, payment.html, orders.html
├─ admin-login.html, admin-dashboard.html, admin-add-product.html,
│  admin-orders.html, admin-customers.html
├─ css/style.css      (design system + ambience)
└─ js/app.js          (data layer, auth, cart, notifications, UI, sound)
```
Tip: fonts load from Google Fonts when online; the site falls back to system fonts offline.

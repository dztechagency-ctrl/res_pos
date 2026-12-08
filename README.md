# Restaurant POS — Final Demo Build

A single-restaurant, single-computer POS demo built with React and Vite. It uses IndexedDB in the browser for local persistence. There is no Express server, MongoDB database or internet connection requirement for normal local use.

## Run the project

Install dependencies once, then start the development server:

```bash
npm install
npm run dev
```

Open the local URL shown by Vite (normally `http://localhost:5173`). For a production build, run `npm run build` and use `npm run preview` to preview it.

## First login

The first launch seeds the sample menu and creates default local settings. Demo PINs:

- Admin: `1234`
- Cashier: `0000`

Sign in as Admin first and change both PINs in **Settings**. These PINs provide basic role separation for this local demo only. They are stored in this browser's IndexedDB and are not production-grade authentication or protection against someone with access to the computer/browser profile.

## Included features

### POS and orders

- Dine-in, Takeaway and Delivery order types, including table selection for Dine-in.
- Menu category filters, item photos, quantity controls, discount and tax calculations.
- Place Order saves the order, clears the cart, stays on New Order and automatically opens the receipt print dialog. The button is temporarily disabled while the order is being saved to prevent duplicate orders.
- Order workflow: New → Preparing → Served → Paid.
- Payment methods: Cash, Card and Online.
- Each order stores a snapshot of item names and prices; later menu edits do not change previous orders or receipts.

### Menu management (Admin)

- Add, edit and delete food items, categories, prices and availability.
- Upload optional item photos. Photos are resized/compressed in the browser and saved locally in IndexedDB.
- Unavailable items are hidden from the cashier's ordering menu.

### Reports and daily closing

- Sales reports and daily cash closing are grouped on one **Reports & closing** page.
- Today, Last 7 days and This month report views.
- Paid sales, paid-order count, average order, payment-method breakdown and best sellers.
- Only orders marked Paid are included in sales reports.

### Daily closing (Admin and Cashier)

- Select a local business date, enter opening cash and counted cash.
- Cash sales, card/online sales, total paid sales and order count are calculated from paid orders.
- Expected cash = opening cash + cash sales.
- Cash difference = counted cash − expected cash.
- A saved closing can be reopened and updated for that date.

### Restaurant settings and backup (Admin)

- Restaurant name, phone, address, logo, default tax and receipt thank-you line.
- Local Admin and Cashier PIN changes.
- Backup and restore controls are included on the Settings page.
- Receipts include restaurant details and logo when configured.

### 80mm receipt printing

- Clicking **Place order & print** saves the order and opens the browser print dialog automatically.
- An order can also be opened later from Orders and printed again using Print receipt.
- In the browser print dialog, select the installed thermal printer, set 80mm paper, use zero/minimum margins and disable browser headers/footers where available.
- Browser print dialog is used. Silent printing and direct printer control are not included.
- The physical printer and its driver have not been tested as part of this software package. Confirm alignment and cutting on the restaurant's actual printer before live use.

## Existing data and upgrade

The app keeps the same IndexedDB database name, `restaurant-pos-local`, and upgrades its schema from version 1 to version 2 by adding settings and daily-closing stores. Existing version 1 orders and menu entries are retained. The initial sample menu is seeded only when the menu store is empty. Before opening this final build, close any older Batch 1 or Batch 2 POS tabs so they do not block the IndexedDB schema upgrade. If the app reports that an upgrade is blocked, close every old POS tab in that browser and reload the final build.

## Important limits

- Data is stored in the current browser profile on this computer. It does not automatically sync to another PC or browser.
- Clearing browser site data, deleting the browser profile or losing the computer can remove local records. Use regular backups and keep backup files in a safe location.
- This is a single-computer demo. The local PIN role selector is not a substitute for server-side authentication. Multi-computer access, cloud sync, inventory, supplier management and silent printer integration are not included.
- The sample menu is illustrative. Replace it with the restaurant's actual items, prices and photos before use.

## Final test checklist

1. Sign in as Admin using the current PIN. Change the demo PINs in Settings and verify logout/login.
2. Add a menu item with a photo, edit its price/category, mark it unavailable and verify it disappears from New Order. Mark it available again.
3. Place a Dine-in order, then a Takeaway or Delivery order. Confirm each order is saved, the cart clears and the app stays on New Order.
4. Move an order through Preparing and Served, open its bill, confirm a Cash/Card/Online payment and reopen the paid receipt.
5. Check Today sales and payment breakdown on Reports & closing. Confirm unpaid orders are excluded.
6. Enter opening/count cash on the same Reports & closing page, save it and check expected cash and difference.
7. Open Settings, download a backup, then restore it and confirm orders, menu photos, settings and closing records return.
8. Click Place order & print and confirm the browser print dialog opens automatically. Use 80mm settings, then test the actual thermal printer and check width, alignment, text size and paper cutting.
9. Refresh the browser and verify that orders and menu changes remain saved.

Do not clear browser data during testing unless you have already downloaded a backup.

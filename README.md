# Sushant Mobile — Web Storefront & Owner Management System

A responsive bilingual (**मराठी / English**) web application with **Light & Dark Themes** built for **Sushant Mobile (Phaltan, Dist. Satara)**, separating the public customer website from the PIN-protected Owner Control Desk.

## Features

### 1. Customer Storefront (Public View)
- **Official Branding & Logo:** Custom vector logo matching Sushant Mobile's orange-arc wordmark and circular repair emblem.
- **Light & Dark Theme Toggle:** Switch anytime between clean daylight **Light Mode** and sleek **Dark Mode**.
- **Live Smartphone Stock:** Shows daily available phones AND recently **SOLD** phones (`All / Available / Sold` + Brand filter + EMI indicator + WhatsApp Buy).
- **Sell Your Second-Hand Mobile Form:** Customers can enter their phone model, condition, box/bill status, and **Expected Selling Price (₹)** to submit an offer directly to the Owner Desk or inquire on WhatsApp.
- **Live Repair Status Tracker:** Track repair progress across 5 stages by Job ID (e.g., `SM-1041`) or phone number, plus online repair booking.
- **Previous Offers Archive:** Dedicated archive section showing past ended festival campaigns (such as the 15 August Independence Day Free Gift offer and Diwali Dhamaka).

### 2. Owner Control Desk (PIN-Protected — Default PIN: `1234`)
Click **ओनर लॉगिन / Owner Login** in the top header and enter PIN `1234` (changeable inside **Offers, PIN & Backup**):
- **Daily Stock Control:** Add new or second-hand phones, edit prices, mark phones **SOLD / Available**, remove listings, and search by **IMEI**.
- **Customer Sell & Exchange Offers:** View customer inquiries with their **Asking Price (₹)**, update status, and reply via 1-click WhatsApp.
- **Repair Job Cards:** Create tickets, update repair stages, edit technician notes/costs, send Marathi WhatsApp updates, and print job slips.
- **Billing / GST POS:** Tap-to-add phones (with IMEI) & accessories, toggle **18% GST (HSN 8517)**, auto-deduct stock, send WhatsApp bill summaries, and print invoices.
- **Offers, PIN & JSON Backup:** Edit the live storefront banner, update Owner PIN, and export/restore daily JSON backups (`localStorage` persisted).

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

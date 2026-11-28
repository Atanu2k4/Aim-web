# Saaya User Portal (`Aim-user-Web`) — User Experience & Functional Audit

**Date:** 2026-11-28  
**Portal:** Harit Vikas · Saaya Customer Portal

---

## 1. Overview
This audit reviews how the **Saaya User Portal** works from an **end user's (customer's) perspective**—covering sign-in, device visibility, live monitoring, charts, data export, account management, and edge cases.

---

## 2. User Journey & Feature Audit

### A. Landing & Sign-In (`/`, `/login`)
- **What the user sees:**
  - Visiting the site automatically checks if the user is signed in.
  - Signed-out users are sent to the **Login** page with Harit Vikas / Saaya branding.
  - Signed-in users go straight to their **Overview** dashboard.
- **Sign-In & Password Recovery:**
  - Users sign in with their **Email** and **Password**.
  - Includes a **Show/Hide Password** toggle and **Enter** key submission.
  - Clear, human-friendly error messages for empty fields, invalid email, wrong password, or too many failed attempts.
  - **Forgot Password?** button sends a password reset email to the entered address and confirms when sent.
- **User Gap / Note:**
  - There is **no self-registration (Sign Up)** page. Customer accounts are expected to be provisioned by an admin and linked to their email/UID.

---

### B. Device Privacy & Access Control ("Only My Devices")
- **What the user sees:**
  - After logging in, the portal loads **only the devices assigned to that specific user**.
  - Devices belonging to other customers are never shown in the Overview, Device List, or Account page.
  - If a user manually types another device's ID into the URL (e.g. `/dashboard/devices/OTHER_ID`), the portal blocks access and displays an **Access Denied** screen with a button back to their own dashboard.
- **Inactive Account Handling:**
  - If a customer's account is marked `inactive`, they are prevented from viewing the dashboard and shown an **Account Inactive** notice with a Sign Out button.
- **No Devices Assigned State:**
  - If a user logs in before any device is linked to their profile, they see a clear **"No devices assigned yet"** message explaining to contact Harit Vikas support.

---

### C. Dashboard Overview (`/dashboard`)
- **Personalized Greeting:** Welcomes the user by their profile name (or email prefix) and displays their account status badge (`active`).
- **Quick Summary Cards:**
  - **My Devices:** Total number of devices assigned to the user.
  - **Online Now:** How many of their devices are currently online.
  - **Offline:** How many are disconnected.
  - **Low Battery:** Count of assigned devices below 20% battery.
- **Assigned Device Cards:**
  - Each device card shows its Device ID, Online/Offline status, Last Seen time, Battery %, and quick live readings (**Temperature**, **Moisture**, **pH**).
  - Clicking any card opens that device's full telemetry page.
- **Manual Refresh:** A **Refresh** button lets the user re-fetch their latest device list and status anytime.

---

### D. My Devices List (`/dashboard/devices`)
- **Search & Filter:**
  - Users can search their devices by Device ID.
  - Filter tabs allow switching between **All**, **Online**, and **Offline** devices with live counts.
- **Table View:**
  - Displays Device ID, Status, Battery %, quick Temp/Moisture reading, Last Seen timestamp, and an **Open** link to view full details.

---

### E. Device Telemetry & History (`/dashboard/devices/[id]`)
- **Live Sensor Snapshot:**
  - Updates automatically in real time as the device reports new readings:
    - **Temperature (°C)**, **Moisture (%)**, **pH**, **EC**
    - **Nitrogen (N)**, **Phosphorus (P)**, **Potassium (K)**
    - **Battery (%)**, **Last Updated** timestamp, and **GPS Coordinates** (if reported).
- **Three Interactive Tabs:**
  1. **Charts & Trends:**
     - **Daily Sensor Trend:** Pick any date and any metric (Temp, Moisture, pH, EC, N, P, K) to view a minute-by-minute line chart.
     - **Monthly & Yearly Averages:** Bar charts showing daily averages for the current month and monthly averages for the current year.
  2. **Raw Readings:**
     - Table of individual sensor uploads with date filter (or "All Dates") and row-limit selector (`25`, `50`, `100`, `250` rows).
  3. **Daily & Monthly Summaries:**
     - Pre-calculated daily averages (up to 14 recent days) and monthly averages (up to 6 recent months) with reading counts.
- **CSV Data Export:**
  - **Export CSV** modal lets users download readings for a **Specific Date**, a **Date Range**, or **All** available readings.
  - Summaries tab also includes a one-click **Export Daily CSV** button.

---

### F. Account Page (`/dashboard/account`)
- Displays the user's **Name**, **Email**, **Account Status**, **Auth UID**, and **Customer Record ID**.
- Lists all **Assigned Devices** as clickable shortcuts.
- Provides a **Send Password Reset Email** button in the Security section.

---

### G. Navigation & Comfort Features
- **Theme Toggle:** Light and Dark mode switch in the top bar (remembers user preference across visits).
- **Mobile Friendly:** Responsive sidebar collapses into a slide-out menu on mobile screens.
- **Breadcrumbs:** Top bar shows where the user is (`Saaya > My Devices > DEVICE_ID`) for easy navigation.

---

## 3. User-Side Limitations & Suggestions for Future Improvement

| Area | Current Behavior | Suggestion |
| :--- | :--- | :--- |
| **Language Support** | English only | Add multi-language support (e.g., Hindi/regional languages) like the admin dashboard if farmers/field users prefer local languages. |
| **Live Updates on Overview** | Overview & Device List update on page load or clicking **Refresh**; full real-time updates happen inside each device's detail page. | Add automatic live updates on the Overview cards if users keep the main screen open as a wallboard. |
| **Custom Device Nicknames** | Devices are shown by their hardware ID (e.g., `NDEV1`, `BC30`). | Allow users to give friendly names (e.g., *"North Field Sensor"*) for easier recognition. |
| **Export Validation** | Uses browser `alert()` popups if dates are missing or no readings are found. | Replace browser alerts with inline toast/banner notifications for a smoother feel. |
| **Alerts & Notifications** | Low battery count is shown on the Overview, but there are no push/email alerts or threshold settings. | Add optional alerts when a device goes offline or moisture/battery drops below a user-defined threshold. |

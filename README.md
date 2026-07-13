# Expense Tracker (Expense Pro) Walkthrough

We have successfully built and verified the **Expense Pro** Expense Tracker React application.

## Features Implemented

1. **Dashboard Overview**:
   - Total Expenses card.
   - Current Month Expenses tracking.
   - Average transaction size statistics.
   - Dynamic breakdown percentages for categories displayed via custom progress bars.
   - Quick-access Recent Expenses panel.

2. **CRUD (Manage Expenses)**:
   - Complete grid table display of expenses.
   - Add new expenses via structured forms.
   - Edit any existing expense inline.
   - Safe delete confirmation popup.

3. **Search & Filter**:
   - Live query searching on title and description.
   - Dropdown filter by expense category.
   - Double-metric sorting options (Sort by Date ascending/descending, Sort by Amount ascending/descending).

4. **Local Storage Persistence**:
   - Fully custom `useLocalStorage` React state hook.
   - Pre-populated with rich placeholder data upon first load, persisting all edits and removals dynamically across page reloads.

5. **Client-side Router**:
   - Custom `useRouter` reactive hook syncing layout view matches with HTML hash change events (`#/dashboard`, `#/expenses`, `#/add-expense`).

---

## Technical Details & Architecture

- **Theme & Variables**: Custom vanilla styling inside [index.css](file:///c:/Users/Shwetank%20Rai/Desktop/ExpenseTracker/src/index.css) utilizing custom CSS variables, glassmorphism panel properties, and HSL gradients.
- **State Orchestrator**: [App.jsx](file:///c:/Users/Shwetank%20Rai/Desktop/ExpenseTracker/src/App.jsx) holds global state controls, binding components together with responsive layout sidebars.

---

## Visual Verification

Here is the premium dashboard preview:

![Expense Pro Dashboard](/C:/Users/Shwetank Rai/.gemini/antigravity-ide/brain/14a2b5e7-404e-42cd-aa9d-fbf4f19aa559/main_dashboard_1783657604150.png)

Here is the newly polished form preview:

![Expense Pro Polished Form](/C:/Users/Shwetank Rai/.gemini/antigravity-ide/brain/14a2b5e7-404e-42cd-aa9d-fbf4f19aa559/expense_form_polish_1783657962299.png)

## Appwrite Backend Integration

We integrated Appwrite as a Backend-as-a-Service (BaaS) for real-time cloud data storage:
- **Cloud Service**: [appwrite.js](file:///c:/Users/Shwetank%20Rai/Desktop/ExpenseTracker/src/lib/appwrite.js) initializes the Appwrite client and manages document list, create, update, and delete calls.
- **Graceful Fallback**: If Appwrite is not configured in `.env`, the app falls back automatically to `localStorage` and shows a warning alert banner with instructions.
- **Status Indicator**: Sidebar includes an automatic visual status card stating whether the application is running in "Local Offline Mode" or "Appwrite Connected" cloud synchronization.

Here is the dashboard showcasing the offline notice banner and status card:

![Expense Pro Appwrite Fallback Mode](/C:/Users/Shwetank Rai/.gemini/antigravity-ide/brain/14a2b5e7-404e-42cd-aa9d-fbf4f19aa559/offline_mode_status_1783658853252.png)









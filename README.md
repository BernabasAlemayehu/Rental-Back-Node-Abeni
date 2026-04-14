# 🏢 Commercial Property ERP System (SaaS) – Clean Version

## 📌 1. System Overview

A **web-based multi-tenant property management system (SaaS)** that:

* Manages **multiple commercial buildings**
* Supports different unit types:
  * Offices
  * Shops
  * Cafeteria spaces
  * Apartments
* Handles:
  * Tenants
  * Rent & payments
  * Utilities
* Allows **multiple companies** to use the system via **subscription plans**

---

# 🧩 2. Core Modules

## 🏬 Property & Unit Management

* Manage multiple buildings
* Each building contains:
  * Offices, Shops, Cafeteria, Apartments
* Unit details:
  * Size (sqm)
  * Floor
  * Type
  * Rent price
  * Status (Available / Occupied / Maintenance)

---

## 👤 Tenant Management

* Tenant profile:
  * Name, phone
  * National ID / Passport (file upload)
* Assign tenant to unit
* Contract management:
  * Start date / End date
  * Agreement file upload

---

## 📄 Rental Contracts

* Lease agreements
* Payment frequency (monthly/yearly)
* Auto reminders

---

## 💰 Rent & Payment Management

* Automatic monthly rent generation
* Payment tracking:
  * Paid / Unpaid / Late
* Late fee calculation
* Invoice & receipt generation
* Payment history

---

## ⚡ Utility Management

Track per unit:
* Water
* Electricity
* Internet

Features:
* Meter reading input
* Automatic bill calculation
* Utility invoices
* Payment tracking

👉 Formula:
```
Bill = (Current Reading - Previous Reading) × Rate
```

---

## 🧾 Expense & Basic Accounting

* Track expenses:
  * Maintenance
  * Security
  * Cleaning
* Reports:
  * Income vs Expense
  * Profit per building

---

## 👥 Simple HR Management

* Staff management:
  * Guards, cleaners, admin
* Salary tracking
* Basic attendance (optional)
* Role management

---

## 📊 Dashboard & Reports

* Total income (rent + utilities)
* Occupancy rate
* Outstanding payments
* Monthly reports

---

# 💳 3. SaaS Subscription System

## Plans Example:
* Free Trial
* Basic (1 building)
* Standard (3–5 buildings)
* Premium (Unlimited)

## Features:
* Monthly / yearly billing
* Limit:
  * Buildings
  * Units
  * Users
* Account activation/deactivation

---

# 🧠 4. Multi-Tenant Architecture
(Advanced)
* Separate database per company

---

# 🗂️ 5. Database Structure (Simplified)
Main tables:
* Companies
* Users
* Buildings
* Floors
* Units
* Tenants
* Contracts
* Payments
* Utilities
* Employees
* Subscriptions

---

# ⚙️ 6. Technology Stack

### Backend
* Node Typescript
* Sequelize

### Frontend
* React Typescript

---

### Database
* PostgreSQL

---

### Payments
* Stripe OR local Ethiopian systems (Telebirr, banks)

---

# 🔄 7. System Flow
1. Company signs up
2. Selects subscription plan
3. Adds buildings
4. Adds units
5. Registers tenants
6. Creates contracts
7. System generates rent invoices
8. Tracks payments and utilities

---

# 🚀 8. Development Roadmap

## Phase 1 (MVP – Start Small)
✅ Authentication
✅ Buildings & Units
✅ Tenants & Contracts
✅ Rent tracking

---

## Phase 2
* Utilities
* Dashboard & reports

---

## Phase 3
* HR module
* Subscription system

---

## Phase 4
* SMS / Email notifications
* Online payments

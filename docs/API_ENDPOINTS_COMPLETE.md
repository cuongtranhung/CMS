# API Endpoints Complete List - All 10 Modules

**Project**: Sports Court Management System
**Base URL**: http://localhost:5002/api
**Total Endpoints**: 200+ endpoints needed

---

## ✅ MODULE 1: COURT MANAGEMENT (15 endpoints)

### Implemented ✅ (9 endpoints)
```
GET    /api/courts                          - Get all courts
GET    /api/courts/by-venue/{venueId}       - Courts by venue
POST   /api/courts/available                - Check availability
GET    /api/courts/by-status/{status}       - Courts by status
GET    /api/courts/{id}                     - Court detail
POST   /api/courts                          - Create court
PUT    /api/courts/{id}                     - Update court
PATCH  /api/courts/{id}/status              - Update status
DELETE /api/courts/{id}                     - Delete court (soft)
```

### Needed ⏳ (6 endpoints)
```
GET    /api/courts/{id}/pricing             - Get pricing rules
POST   /api/courts/{id}/pricing             - Add pricing rule
PUT    /api/courts/{id}/pricing/{ruleId}    - Update pricing
DELETE /api/courts/{id}/pricing/{ruleId}    - Delete pricing

GET    /api/courts/{id}/maintenance         - Maintenance history
POST   /api/courts/{id}/maintenance         - Add maintenance record

GET    /api/courts/{id}/analytics           - Court performance analytics
```

---

## ✅ MODULE 2: BOOKING SYSTEM (20 endpoints)

### Implemented ✅ (10 endpoints)
```
GET    /api/bookings                        - Get all bookings (with filters)
GET    /api/bookings/upcoming/{userId}      - Upcoming bookings
GET    /api/bookings/{id}                   - Booking detail
POST   /api/bookings                        - Create booking
PUT    /api/bookings/{id}                   - Update booking
POST   /api/bookings/{id}/confirm           - Confirm booking
POST   /api/bookings/{id}/cancel            - Cancel booking
POST   /api/bookings/{id}/complete          - Complete booking
```

### Needed ⏳ (10 endpoints)
```
GET    /api/bookings/calendar/day           - Day view data
GET    /api/bookings/calendar/week          - Week view data
GET    /api/bookings/calendar/month         - Month view data

POST   /api/bookings/recurring              - Create recurring bookings
POST   /api/bookings/group                  - Create group booking

POST   /api/bookings/{id}/checkin           - Check-in
POST   /api/bookings/{id}/checkout          - Check-out
POST   /api/bookings/{id}/no-show           - Mark no-show

GET    /api/bookings/conflicts              - Get booking conflicts
GET    /api/bookings/waitlist               - Get waitlist
POST   /api/bookings/waitlist               - Add to waitlist
PUT    /api/bookings/waitlist/{id}          - Update waitlist
```

---

## ⏳ MODULE 3: PAYMENT & BILLING (25 endpoints)

### Needed (25 endpoints)
```
# Payments
GET    /api/payments                        - Get all payments (with filters)
GET    /api/payments/{id}                   - Payment detail
GET    /api/payments/by-booking/{bookingId} - Payments by booking
GET    /api/payments/by-user/{userId}       - Payments by user
GET    /api/payments/pending                - Pending payments
GET    /api/payments/statistics             - Payment statistics
POST   /api/payments                        - Create payment
POST   /api/payments/{id}/refund            - Process refund
POST   /api/payments/{id}/cancel            - Cancel payment

# Invoices
GET    /api/invoices                        - Get all invoices
GET    /api/invoices/{id}                   - Invoice detail
POST   /api/invoices                        - Generate invoice
PUT    /api/invoices/{id}                   - Update invoice
POST   /api/invoices/{id}/send              - Send invoice via email
POST   /api/invoices/{id}/mark-paid         - Mark as paid

# Debt Management
GET    /api/debt                            - Get all debts (AR)
GET    /api/debt/overdue                    - Overdue debts
GET    /api/debt/aging-report               - Aging report
POST   /api/debt/reminder                   - Send payment reminder
POST   /api/debt/payment-plan               - Create payment plan

# Payment Methods & Settings
GET    /api/payment-methods                 - Available payment methods
GET    /api/payment-settings                - Payment configuration
PUT    /api/payment-settings                - Update settings

# Analytics
GET    /api/payments/analytics              - Payment analytics
GET    /api/payments/analytics/by-method    - Revenue by method
GET    /api/payments/analytics/trends       - Revenue trends
```

---

## ⏳ MODULE 4: MEMBERSHIP (20 endpoints)

### Needed (20 endpoints)
```
# Membership Plans
GET    /api/membership-plans                - Get all plans
GET    /api/membership-plans/{id}           - Plan detail
GET    /api/membership-plans/active         - Active plans
POST   /api/membership-plans                - Create plan
PUT    /api/membership-plans/{id}           - Update plan
DELETE /api/membership-plans/{id}           - Delete plan
PATCH  /api/membership-plans/{id}/status    - Toggle active/inactive

# Memberships
GET    /api/memberships                     - Get all memberships
GET    /api/memberships/{id}                - Membership detail
GET    /api/memberships/by-user/{userId}    - User's membership
POST   /api/memberships                     - Create membership
PUT    /api/memberships/{id}                - Update membership
POST   /api/memberships/{id}/renew          - Renew membership
POST   /api/memberships/{id}/cancel         - Cancel membership

# Membership Actions
POST   /api/memberships/{id}/freeze         - Freeze membership
POST   /api/memberships/{id}/unfreeze       - Unfreeze membership
POST   /api/memberships/{id}/upgrade        - Upgrade plan
POST   /api/memberships/{id}/downgrade      - Downgrade plan

# Analytics
GET    /api/memberships/analytics           - Membership analytics
GET    /api/memberships/expiring            - Expiring soon
```

---

## ⏳ MODULE 5: CRM (30 endpoints)

### Needed (30 endpoints)
```
# Customers
GET    /api/customers                       - Get all customers
GET    /api/customers/{id}                  - Customer detail
GET    /api/customers/{id}/360              - Customer 360° view
POST   /api/customers                       - Create customer
PUT    /api/customers/{id}                  - Update customer
DELETE /api/customers/{id}                  - Delete customer
GET    /api/customers/search                - Search customers

# Segments
GET    /api/segments                        - Get all segments
GET    /api/segments/{id}                   - Segment detail
GET    /api/segments/{id}/members           - Segment members
POST   /api/segments                        - Create segment
PUT    /api/segments/{id}                   - Update segment
DELETE /api/segments/{id}                   - Delete segment
GET    /api/segments/rfm-matrix             - RFM matrix data

# Loyalty
GET    /api/loyalty/points/{userId}         - User loyalty points
POST   /api/loyalty/points/add              - Add points
POST   /api/loyalty/points/redeem           - Redeem points
GET    /api/loyalty/transactions/{userId}   - Point transactions
GET    /api/loyalty/tiers                   - Loyalty tiers config
PUT    /api/loyalty/tiers/{id}              - Update tier
GET    /api/loyalty/statistics              - Loyalty statistics

# Communication
POST   /api/communication/email             - Send email
POST   /api/communication/sms               - Send SMS
POST   /api/communication/push              - Send push notification
GET    /api/communication/history           - Communication history

# Support Tickets
GET    /api/tickets                         - Get all tickets
GET    /api/tickets/{id}                    - Ticket detail
POST   /api/tickets                         - Create ticket
PUT    /api/tickets/{id}                    - Update ticket
POST   /api/tickets/{id}/reply              - Add reply
POST   /api/tickets/{id}/close              - Close ticket

# Analytics
GET    /api/customers/analytics             - Customer analytics
GET    /api/customers/churn-prediction      - Churn prediction
GET    /api/customers/clv                   - Customer lifetime value
```

---

## ⏳ MODULE 6: TOURNAMENT (25 endpoints)

### Needed (25 endpoints)
```
# Tournaments
GET    /api/tournaments                     - Get all tournaments
GET    /api/tournaments/{id}                - Tournament detail
POST   /api/tournaments                     - Create tournament
PUT    /api/tournaments/{id}                - Update tournament
DELETE /api/tournaments/{id}                - Delete tournament
GET    /api/tournaments/upcoming            - Upcoming tournaments
GET    /api/tournaments/ongoing             - Ongoing tournaments

# Participants
GET    /api/tournaments/{id}/participants   - Participants list
POST   /api/tournaments/{id}/register       - Register participant
DELETE /api/tournaments/{id}/participants/{pId} - Remove participant
PUT    /api/tournaments/{id}/participants/{pId}/seed - Update seeding

# Brackets
GET    /api/tournaments/{id}/bracket        - Get bracket
POST   /api/tournaments/{id}/bracket/generate - Generate bracket
PUT    /api/tournaments/{id}/bracket        - Update bracket

# Matches
GET    /api/tournaments/{id}/matches        - All matches
GET    /api/matches/{matchId}               - Match detail
PUT    /api/matches/{matchId}/score         - Update score
POST   /api/matches/{matchId}/complete      - Complete match
GET    /api/tournaments/{id}/schedule       - Match schedule

# Results & Prizes
GET    /api/tournaments/{id}/standings      - Current standings
GET    /api/tournaments/{id}/results        - Final results
GET    /api/tournaments/{id}/prizes         - Prize distribution
POST   /api/tournaments/{id}/prizes/distribute - Distribute prizes

# Media & Analytics
GET    /api/tournaments/{id}/photos         - Photo gallery
POST   /api/tournaments/{id}/photos         - Upload photo
GET    /api/tournaments/{id}/analytics      - Tournament analytics
```

---

## ⏳ MODULE 7: STAFF MANAGEMENT (25 endpoints)

### Needed (25 endpoints)
```
# Staff
GET    /api/staff                           - Get all staff
GET    /api/staff/{id}                      - Staff detail
POST   /api/staff                           - Create staff
PUT    /api/staff/{id}                      - Update staff
DELETE /api/staff/{id}                      - Delete staff
GET    /api/staff/by-role/{role}            - Staff by role

# Roles & Permissions
GET    /api/roles                           - Get all roles
GET    /api/roles/{id}                      - Role detail
PUT    /api/roles/{id}/permissions          - Update permissions

# Shifts
GET    /api/shifts                          - Get all shifts
GET    /api/shifts/calendar                 - Shift calendar view
POST   /api/shifts                          - Create shift
PUT    /api/shifts/{id}                     - Update shift
DELETE /api/shifts/{id}                     - Delete shift
POST   /api/shifts/{id}/assign              - Assign staff

# Time Off
GET    /api/time-off                        - Time off requests
POST   /api/time-off                        - Create request
PUT    /api/time-off/{id}/approve           - Approve request
PUT    /api/time-off/{id}/reject            - Reject request

# Attendance
GET    /api/attendance                      - Attendance records
POST   /api/attendance/checkin              - Check-in
POST   /api/attendance/checkout             - Check-out
GET    /api/attendance/summary/{staffId}    - Attendance summary

# Performance & Payroll
GET    /api/staff/{id}/performance          - Performance metrics
GET    /api/staff/{id}/kpi                  - KPI scorecard
GET    /api/staff/{id}/commission           - Commission calculation
GET    /api/payroll                         - Payroll summary
POST   /api/payroll/generate                - Generate payroll
```

---

## ⏳ MODULE 8: INVENTORY (30 endpoints)

### Needed (30 endpoints)
```
# Equipment
GET    /api/equipment                       - Get all equipment
GET    /api/equipment/{id}                  - Equipment detail
POST   /api/equipment                       - Create equipment
PUT    /api/equipment/{id}                  - Update equipment
DELETE /api/equipment/{id}                  - Delete equipment
GET    /api/equipment/by-category/{cat}     - By category
GET    /api/equipment/available             - Available for rental

# Rentals
GET    /api/rentals                         - Get all rentals
GET    /api/rentals/{id}                    - Rental detail
GET    /api/rentals/active                  - Active rentals
POST   /api/rentals                         - Create rental
PUT    /api/rentals/{id}/return             - Return equipment
GET    /api/rentals/overdue                 - Overdue rentals

# Sales (Retail POS)
GET    /api/sales                           - Get all sales
GET    /api/sales/{id}                      - Sale detail
POST   /api/sales                           - Create sale (POS transaction)
POST   /api/sales/{id}/refund               - Process refund

# Stock Management
GET    /api/stock                           - Stock list
GET    /api/stock/{id}                      - Stock item detail
PUT    /api/stock/{id}                      - Update stock
GET    /api/stock/alerts                    - Low stock alerts
POST   /api/stock/adjustment                - Stock adjustment

# Purchase Orders
GET    /api/purchase-orders                 - Get all POs
GET    /api/purchase-orders/{id}            - PO detail
POST   /api/purchase-orders                 - Create PO
PUT    /api/purchase-orders/{id}            - Update PO
POST   /api/purchase-orders/{id}/receive    - Receive stock

# Inventory Count
POST   /api/inventory/count                 - Physical count
GET    /api/inventory/variance              - Count variance report

# Equipment Maintenance
GET    /api/equipment/{id}/maintenance      - Maintenance history
POST   /api/equipment/{id}/maintenance      - Add maintenance record

# Analytics
GET    /api/inventory/analytics             - Inventory analytics
GET    /api/inventory/turnover              - Turnover rate
GET    /api/inventory/top-rented            - Top rented items
GET    /api/inventory/top-sold              - Top sold products
```

---

## ✅ MODULE 3: PAYMENT & BILLING (25 endpoints)

### Needed (25 endpoints)
```
# Payments
GET    /api/payments                        - Get all payments
GET    /api/payments/{id}                   - Payment detail
GET    /api/payments/by-booking/{bookingId} - Payments by booking
GET    /api/payments/by-user/{userId}       - Payments by user
GET    /api/payments/pending                - Pending payments
GET    /api/payments/statistics             - Payment statistics
POST   /api/payments                        - Process payment
POST   /api/payments/{id}/refund            - Process refund
POST   /api/payments/{id}/cancel            - Cancel payment
POST   /api/payments/bulk                   - Bulk payment processing

# Invoices
GET    /api/invoices                        - Get all invoices
GET    /api/invoices/{id}                   - Invoice detail
GET    /api/invoices/by-customer/{customerId} - Customer invoices
POST   /api/invoices                        - Generate invoice
PUT    /api/invoices/{id}                   - Update invoice
POST   /api/invoices/{id}/send              - Send invoice email
POST   /api/invoices/{id}/mark-paid         - Mark as paid
GET    /api/invoices/{id}/pdf               - Download PDF

# Debt Management
GET    /api/debt                            - All debts (AR)
GET    /api/debt/overdue                    - Overdue debts
GET    /api/debt/aging-report               - Aging report
POST   /api/debt/{id}/reminder              - Send reminder
POST   /api/debt/{id}/payment-plan          - Create payment plan

# Analytics
GET    /api/payments/analytics              - Payment analytics
GET    /api/payments/analytics/by-method    - By payment method
GET    /api/payments/analytics/trends       - Revenue trends
GET    /api/payments/dashboard              - Payment dashboard data
```

---

## ⏳ MODULE 4: MEMBERSHIP (20 endpoints)

### Needed (20 endpoints)
```
# Plans
GET    /api/membership-plans                - All plans
GET    /api/membership-plans/{id}           - Plan detail
GET    /api/membership-plans/active         - Active plans
GET    /api/membership-plans/public         - Public-facing plans
POST   /api/membership-plans                - Create plan
PUT    /api/membership-plans/{id}           - Update plan
DELETE /api/membership-plans/{id}           - Delete plan

# Memberships
GET    /api/memberships                     - All memberships
GET    /api/memberships/{id}                - Membership detail
GET    /api/memberships/by-user/{userId}    - User membership
POST   /api/memberships                     - Create membership
PUT    /api/memberships/{id}                - Update membership
POST   /api/memberships/{id}/freeze         - Freeze
POST   /api/memberships/{id}/unfreeze       - Unfreeze
POST   /api/memberships/{id}/upgrade        - Upgrade
POST   /api/memberships/{id}/downgrade      - Downgrade
POST   /api/memberships/{id}/cancel         - Cancel
POST   /api/memberships/{id}/renew          - Renew

# Analytics
GET    /api/memberships/analytics           - Analytics
GET    /api/memberships/expiring            - Expiring soon
```

---

## ⏳ MODULE 5: CRM (30 endpoints)

### Needed (30 endpoints)
```
# Customers
GET    /api/customers                       - All customers
GET    /api/customers/{id}                  - Customer detail
GET    /api/customers/{id}/profile-360      - 360° profile
POST   /api/customers                       - Create customer
PUT    /api/customers/{id}                  - Update customer
DELETE /api/customers/{id}                  - Delete customer
GET    /api/customers/search                - Search

# Segments
GET    /api/segments                        - All segments
GET    /api/segments/{id}                   - Segment detail
GET    /api/segments/{id}/customers         - Segment members
POST   /api/segments                        - Create segment
PUT    /api/segments/{id}                   - Update segment
DELETE /api/segments/{id}                   - Delete segment
GET    /api/segments/rfm-matrix             - RFM matrix

# Loyalty Points
GET    /api/loyalty/points/{userId}         - User points
POST   /api/loyalty/points/earn             - Earn points
POST   /api/loyalty/points/redeem           - Redeem points
POST   /api/loyalty/points/adjust           - Manual adjustment
GET    /api/loyalty/transactions/{userId}   - Transactions
GET    /api/loyalty/tiers                   - Tier configuration

# Communication
POST   /api/communication/email             - Send email
POST   /api/communication/sms               - Send SMS
POST   /api/communication/push              - Send push
GET    /api/communication/history           - History

# Support Tickets
GET    /api/tickets                         - All tickets
GET    /api/tickets/{id}                    - Ticket detail
POST   /api/tickets                         - Create ticket
PUT    /api/tickets/{id}                    - Update ticket
POST   /api/tickets/{id}/reply              - Add reply
POST   /api/tickets/{id}/close              - Close ticket

# Analytics
GET    /api/customers/analytics             - Analytics
GET    /api/customers/churn-prediction      - Churn prediction
GET    /api/customers/clv                   - CLV report
```

---

## ✅ MODULE 0: VENUES (8 endpoints)

### Implemented ✅ (8 endpoints)
```
GET    /api/venues                          - Get all venues
GET    /api/venues/by-city/{city}           - Venues by city
GET    /api/venues/active                   - Active venues
GET    /api/venues/{id}                     - Venue detail
GET    /api/venues/{id}/with-courts         - Venue with courts
POST   /api/venues                          - Create venue
PUT    /api/venues/{id}                     - Update venue
DELETE /api/venues/{id}                     - Delete venue
```

---

## ⏳ MODULE 9: ANALYTICS & REPORTING (20 endpoints)

### Needed (20 endpoints)
```
# Dashboard & Reports
GET    /api/analytics/executive             - Executive dashboard
GET    /api/analytics/revenue               - Revenue reports
GET    /api/analytics/revenue/charts        - Revenue charts data
GET    /api/analytics/utilization           - Utilization dashboard
GET    /api/analytics/utilization/heatmap   - Heatmap data

# Financial Reports
GET    /api/reports/profit-loss             - P&L statement
GET    /api/reports/cash-flow               - Cash flow statement
GET    /api/reports/aging                   - AR/AP aging
GET    /api/reports/trial-balance           - Trial balance

# Operational Reports
GET    /api/reports/operational             - Operational metrics
GET    /api/reports/booking-metrics         - Booking KPIs
GET    /api/reports/staff-performance       - Staff performance
GET    /api/reports/cohort-analysis         - Cohort retention

# Predictive Analytics
GET    /api/analytics/forecast              - Demand forecast
GET    /api/analytics/pricing-optimization  - Pricing recommendations
GET    /api/analytics/revenue-projection    - Revenue projection

# Custom Reports
GET    /api/reports/custom                  - Saved custom reports
POST   /api/reports/custom                  - Create custom report
POST   /api/reports/custom/{id}/run         - Run custom report
DELETE /api/reports/custom/{id}             - Delete report

# Scheduled Reports
GET    /api/reports/scheduled               - Scheduled reports
POST   /api/reports/scheduled               - Schedule report
DELETE /api/reports/scheduled/{id}          - Delete schedule

# Export
POST   /api/reports/export                  - Export report (Excel/PDF/CSV)
```

---

## ⏳ MODULE 10: MARKETING (25 endpoints)

### Needed (25 endpoints)
```
# Campaigns
GET    /api/campaigns                       - All campaigns
GET    /api/campaigns/{id}                  - Campaign detail
POST   /api/campaigns                       - Create campaign
PUT    /api/campaigns/{id}                  - Update campaign
DELETE /api/campaigns/{id}                  - Delete campaign
POST   /api/campaigns/{id}/launch           - Launch campaign
POST   /api/campaigns/{id}/pause            - Pause campaign
GET    /api/campaigns/{id}/statistics       - Campaign stats

# Email Marketing
POST   /api/marketing/email/send            - Send email
GET    /api/marketing/email/templates       - Email templates
POST   /api/marketing/email/templates       - Create template
PUT    /api/marketing/email/templates/{id}  - Update template

# SMS Marketing
POST   /api/marketing/sms/send              - Send SMS
GET    /api/marketing/sms/credits           - SMS credits balance

# Vouchers
GET    /api/vouchers                        - All vouchers
GET    /api/vouchers/{id}                   - Voucher detail
GET    /api/vouchers/validate/{code}        - Validate voucher
POST   /api/vouchers                        - Create voucher
PUT    /api/vouchers/{id}                   - Update voucher
DELETE /api/vouchers/{id}                   - Delete voucher

# Referral Program
GET    /api/referrals                       - Referral stats
GET    /api/referrals/{userId}              - User referrals
POST   /api/referrals/{userId}/refer        - Create referral

# Marketing Automation
GET    /api/automation/workflows            - All workflows
POST   /api/automation/workflows            - Create workflow
PUT    /api/automation/workflows/{id}       - Update workflow
POST   /api/automation/workflows/{id}/activate - Activate

# A/B Testing
GET    /api/ab-tests                        - All tests
POST   /api/ab-tests                        - Create test
GET    /api/ab-tests/{id}/results           - Test results

# Analytics
GET    /api/marketing/analytics             - Marketing analytics
GET    /api/marketing/roi                   - ROI metrics
GET    /api/marketing/funnel                - Conversion funnel
```

---

## 📊 SUMMARY

### Implemented ✅
- **Module 0 (Venues)**: 8/8 endpoints
- **Module 1 (Courts)**: 9/15 endpoints
- **Module 2 (Bookings)**: 10/20 endpoints
- **Total Implemented**: 27 endpoints

### Needed ⏳
- **Module 1**: 6 endpoints
- **Module 2**: 10 endpoints
- **Module 3**: 25 endpoints
- **Module 4**: 20 endpoints
- **Module 5**: 30 endpoints
- **Module 6**: 25 endpoints
- **Module 7**: 25 endpoints
- **Module 8**: 30 endpoints
- **Module 9**: 20 endpoints
- **Module 10**: 25 endpoints
- **Total Needed**: 216 endpoints

### Grand Total
**Implemented**: 27 endpoints ✅
**Needed**: 216 endpoints ⏳
**Total**: 243 endpoints

---

## 🎯 PRIORITY ORDER

### Phase 1 (CRITICAL) - 70 endpoints
- Module 2: Booking (10 remaining)
- Module 3: Payment (25 endpoints)
- Module 4: Membership (20 endpoints)
- Module 1: Court (6 remaining)
- Module 5: CRM Loyalty (9 endpoints)

### Phase 2 (HIGH) - 81 endpoints
- Module 5: CRM Communication (21 remaining)
- Module 6: Tournament (25 endpoints)
- Module 8: Inventory Rental & POS (15 core)

### Phase 3 (MEDIUM) - 65 endpoints
- Module 7: Staff Core (15 endpoints)
- Module 8: Inventory Stock (15 remaining)
- Module 9: Analytics Core (15 endpoints)
- Module 10: Marketing Core (20 endpoints)

---

## 📝 LOCATION

**This File**: `/mnt/c/Users/Admin/source/repos/CMS/docs/API_ENDPOINTS_COMPLETE.md`

**Reference**:
- Implemented endpoints: docs/API_DOCUMENTATION.md
- Testing guide: docs/API_TESTING_GUIDE.md
- Live docs: http://localhost:5002/swagger

---

**Version**: 1.0
**Last Updated**: November 10, 2025
**Status**: Complete endpoint specification for all 10 modules

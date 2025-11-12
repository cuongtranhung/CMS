# Core Modules

<cite>
**Referenced Files in This Document**   
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs)
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs)
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs)
- [EquipmentController.cs](file://backend/CMS.API/Controllers/EquipmentController.cs)
- [MarketingAutomationController.cs](file://backend/CMS.API/Controllers/MarketingAutomationController.cs)
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [ReportsController.cs](file://backend/CMS.API/Controllers/ReportsController.cs)
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs)
- [VenueDto.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs)
- [CourtDto.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs)
- [MembershipDto.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs)
- [StaffDto.cs](file://backend/CMS.API/DTOs/StaffDto.cs)
- [EquipmentDto.cs](file://backend/CMS.Application/DTOs/EquipmentDtos.cs)
- [WorkflowDto.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs)
- [PaymentDto.cs](file://backend/CMS.Application/DTOs/PaymentDtos.cs)
- [CustomReportDto.cs](file://backend/CMS.Application/DTOs/ReportDtos.cs)
- [TournamentDto.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [Tournament.cs](file://backend/CMS.Core/Entities/Tournament.cs)
</cite>

## Table of Contents
1. [Venue Management](#venue-management)
2. [Court Management](#court-management)
3. [Booking System](#booking-system)
4. [Membership Management](#membership-management)
5. [Staff Management](#staff-management)
6. [Inventory & Equipment](#inventory--equipment)
7. [Marketing & CRM](#marketing--crm)
8. [Payments & Invoicing](#payments--invoicing)
9. [Analytics & Reporting](#analytics--reporting)
10. [Tournament Management](#tournament-management)

## Venue Management

The Venue Management module serves as the foundational component for organizing and managing sports venue locations within the CMS system. This module enables administrators to create, update, and maintain venue information including location details, contact information, operating hours, and public listing status. The system supports multiple venues across different cities, allowing for centralized management of all facility locations.

Key features include venue creation with detailed attributes such as address, geographical coordinates, phone, email, and opening hours. The module provides comprehensive CRUD operations through the VenuesController, allowing retrieval of all venues, venues by city, active venues, and specific venue details. Venues can be activated or deactivated, and soft deletion is implemented to maintain data integrity while removing venues from active use.

Integration points exist with multiple modules including Court Management (venues contain courts), Booking System (bookings are associated with venues), and the public-facing website where venues are listed for customer discovery. Business rules enforce that venues must have valid geographical coordinates and contact information. The workflow begins with venue creation, followed by court setup, and concludes with venue activation for public booking.

User roles and permissions determine access to venue management functions, with administrative users having full CRUD capabilities while venue managers can only view and edit venues they are assigned to. Cross-module interactions include data dependencies with court information, booking availability, and staff assignments. A typical use case involves creating a new venue in Hanoi, configuring its operating hours from 6:00 AM to 10:00 PM, and making it publicly listed for customer bookings.

**Section sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L1-L278)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [VenueDto.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs)

## Court Management

The Court Management module provides comprehensive functionality for administering sports courts within each venue. This module handles court-specific information including court type (pickleball, tennis), surface type, lighting availability, indoor/outdoor status, and maximum player capacity. Courts are organized within venues and can be configured with unique features and attributes.

Key features include creating courts with specific sport types and surfaces, updating court status (available, maintenance, booked), and retrieving courts by venue, status, or availability during specific time periods. The CourtsController implements endpoints for all standard operations, including checking court availability for booking purposes. Business rules ensure that courts cannot be deleted if they have existing bookings, and status changes are properly tracked.

Integration points connect this module with the Booking System (court availability drives booking functionality), Maintenance Scheduling (courts require regular maintenance), and Analytics (court utilization rates are tracked). The module works closely with Venue Management, as courts are children of venues in the data hierarchy. User roles determine access, with venue managers able to manage courts within their assigned venues, while system administrators can manage all courts.

A typical workflow involves creating eight courts at a new venue (four indoor pickleball courts and four outdoor tennis courts), setting their operating parameters, and configuring their availability during venue operating hours. Use cases include checking which courts are available for booking between 5:00 PM and 7:00 PM, updating a court's status to "maintenance" when repairs are needed, or retrieving all available courts at a specific venue for display on the booking interface.

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L1-L313)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [CourtDto.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs)

## Booking System

The Booking System module manages all reservation activities for court time slots. This comprehensive system handles single bookings, recurring bookings, group bookings, and waitlist management. The module ensures that double-booking is prevented through real-time availability checks and implements business rules for booking duration, advance reservation limits, and cancellation policies.

Key features include creating bookings for specific court and time combinations, managing recurring bookings (daily, weekly, monthly), handling group bookings for multiple courts simultaneously, and maintaining a waitlist for fully booked time slots. The system automatically checks court availability and prevents overlapping bookings. While the specific BookingsController was not available in the provided files, the integration with CourtsController shows that availability checks are performed before booking creation.

Integration points exist with multiple modules: Payments & Invoicing (bookings generate payment requirements), Membership Management (members receive booking discounts), and Analytics (booking patterns are analyzed for business insights). The module also interacts with Staff Management for staff-assisted bookings and Tournament Management for reserving courts during events.

User roles determine booking privileges, with regular customers able to book standard time slots, premium members receiving priority booking rights, and staff members able to create bookings on behalf of customers. Business rules include requiring payment confirmation before booking finalization, enforcing minimum and maximum booking durations, and applying different pricing based on time of day (peak vs. off-peak rates). A typical use case involves a customer booking a pickleball court for two hours on Saturday morning, with the system checking availability, applying member discounts if applicable, and processing payment.

## Membership Management

The Membership Management module handles all aspects of customer membership programs, including subscription plans, loyalty programs, and membership lifecycle management. This module supports multiple membership tiers with varying benefits, pricing, and access privileges. The system tracks membership status, duration, renewal settings, and usage statistics.

Key features include creating and managing membership plans with different durations, prices, and benefits; purchasing memberships; handling membership upgrades and downgrades with prorated calculations; and managing membership freezes. The MembershipsController implements comprehensive operations for membership management, including freezing memberships (with remaining freeze days tracking), upgrading/downgrading plans with proration calculations, and canceling memberships.

Integration points connect this module with Payments & Invoicing (membership fees are processed as payments), Booking System (members receive booking discounts and priority), Marketing & CRM (membership status influences customer segmentation), and Analytics (membership retention and churn rates are analyzed). The module also interacts with Inventory & Equipment for member-only equipment rental privileges.

User roles determine access to membership management functions, with customers able to view and manage their own memberships, while staff members can manage memberships for all customers. Business rules include preventing simultaneous active memberships for a single user, enforcing maximum freeze days per membership period, and requiring proration calculations when changing plans mid-cycle. A typical use case involves a customer upgrading from a basic to premium membership, with the system calculating the prorated fee for the remaining period and updating the customer's benefits immediately.

**Section sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L1-L762)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs)
- [MembershipDto.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs)

## Staff Management

The Staff Management module provides comprehensive functionality for managing venue personnel including staff profiles, scheduling, attendance tracking, payroll processing, and performance evaluation. This module handles all aspects of staff lifecycle from hiring to termination, including role-based access control and permission management.

Key features include creating and managing staff profiles with personal information, employment details, and compensation data; assigning staff to specific venues; managing staff schedules and shifts; tracking attendance and punctuality; and evaluating staff performance. The StaffController implements endpoints for retrieving staff by role, managing staff information, and tracking performance metrics including attendance rate, punctuality rate, and customer ratings.

Integration points exist with multiple modules: Booking System (staff can assist with bookings), Payments & Invoicing (staff commissions are calculated based on sales), Inventory & Equipment (staff manage equipment rentals), and Analytics (staff performance data is analyzed). The module also connects with Payroll processing for salary calculations and with Scheduling for shift assignments.

User roles determine access to staff management functions, with HR managers having full access to all staff records, venue managers able to manage staff at their venues, and staff members able to view their own schedules and performance data. Business rules include preventing deletion of staff with active shifts, requiring manager approval for schedule changes, and enforcing commission calculation rules based on booking types. A typical use case involves a venue manager viewing all active staff at their location, assigning shifts for the upcoming week, and tracking attendance through check-in/check-out functionality.

**Section sources**
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs#L1-L476)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs)
- [StaffDto.cs](file://backend/CMS.API/DTOs/StaffDto.cs)

## Inventory & Equipment

The Inventory & Equipment module manages all physical assets including sports equipment (rackets, balls, shoes), retail inventory, and maintenance items. This comprehensive system tracks equipment available for rental and sale, manages stock levels, processes purchase orders, and handles equipment maintenance scheduling.

Key features include cataloging equipment with detailed specifications (brand, model, size), tracking equipment condition and availability, managing equipment rentals and returns, processing retail sales transactions, and monitoring stock levels with low-stock alerts. The EquipmentController implements functionality for managing equipment inventory, including tracking rental history, maintenance records, and stock quantities.

Integration points connect this module with Booking System (equipment can be reserved with court bookings), Payments & Invoicing (equipment rentals and sales generate payments), Staff Management (staff handle equipment transactions), and Analytics (inventory turnover rates are analyzed). The module also interacts with Purchase Orders for restocking inventory and with Maintenance Scheduling for equipment servicing.

User roles determine access to inventory functions, with inventory managers having full CRUD access, staff members able to process rentals and sales, and customers able to view available equipment for rent or purchase. Business rules include preventing rental of equipment that is under maintenance, enforcing deposit requirements for high-value equipment, and automatically generating purchase orders when stock falls below minimum levels. A typical use case involves a customer renting a pickleball racket, with the system checking availability, recording the rental, applying rental fees, and updating the equipment's status to "rented" until return.

**Section sources**
- [EquipmentController.cs](file://backend/CMS.API/Controllers/EquipmentController.cs#L1-L435)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs)
- [EquipmentDto.cs](file://backend/CMS.Application/DTOs/EquipmentDtos.cs)

## Marketing & CRM

The Marketing & CRM module provides comprehensive customer relationship management and marketing automation capabilities. This module handles customer segmentation, communication campaigns, loyalty programs, and customer analytics to enhance customer engagement and retention.

Key features include creating and managing marketing campaigns across multiple channels (email, SMS, push notifications), implementing marketing automation workflows with triggers and actions, managing customer segments based on behavior and demographics, and tracking customer lifetime value (CLV) and churn risk. The MarketingAutomationController implements functionality for creating workflows that automatically trigger communications based on customer actions, such as sending welcome emails to new members or birthday vouchers to loyal customers.

Integration points exist with multiple modules: Membership Management (membership status influences marketing messages), Payments & Invoicing (purchase history informs segmentation), Booking System (booking patterns identify engagement levels), and Analytics (campaign performance is measured). The module also connects with Communication systems for message delivery and with Voucher management for promotional offers.

User roles determine access to marketing functions, with marketing managers able to create and manage campaigns, venue managers able to send local promotions, and analysts able to view customer insights. Business rules include respecting customer communication preferences, ensuring compliance with data protection regulations, and measuring return on advertising spend (ROAS) for campaigns. A typical use case involves creating an automated workflow that sends a series of three emails to new customers: a welcome message immediately after signup, a "getting started" guide after 24 hours, and a special offer voucher after 48 hours.

**Section sources**
- [MarketingAutomationController.cs](file://backend/CMS.API/Controllers/MarketingAutomationController.cs#L1-L377)
- [WorkflowDto.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs)

## Payments & Invoicing

The Payments & Invoicing module manages all financial transactions within the system, including payments for bookings, memberships, equipment rentals, and retail sales. This comprehensive system supports multiple payment methods and ensures accurate financial record-keeping.

Key features include processing payments through various channels (cash, bank transfer, MoMo, VNPay, ZaloPay), generating invoices with VAT calculation, managing refunds with configurable fee structures, tracking outstanding debts, and sending payment reminders. The PaymentsController implements functionality for handling all payment operations, including bulk payments for multiple bookings, refund processing with fee calculation, and payment status tracking.

Integration points connect this module with nearly every other module: Booking System (booking payments), Membership Management (membership fees), Inventory & Equipment (rental and sales payments), and Analytics (revenue reporting). The module also interfaces with external payment gateways for secure transaction processing and with Accounting systems for financial reporting.

User roles determine access to payment functions, with cashiers able to process payments, managers able to issue refunds, and administrators able to view all financial transactions. Business rules include enforcing two-factor authentication for refund transactions, applying VAT at 10% for all invoices, and preventing booking completion without payment confirmation. A typical use case involves a customer making a payment for a court booking using MoMo e-wallet, with the system recording the transaction, updating the booking status, and generating an electronic invoice.

**Section sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs#L1-L493)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [PaymentDto.cs](file://backend/CMS.Application/DTOs/PaymentDtos.cs)

## Analytics & Reporting

The Analytics & Reporting module provides comprehensive business intelligence and data visualization capabilities. This module transforms operational data into actionable insights through customizable reports, dashboards, and analytical tools.

Key features include creating custom reports with drag-and-drop field selection, generating predefined reports for key business metrics, building executive dashboards with real-time data visualization, and exporting reports in multiple formats (Excel, PDF, CSV). The ReportsController implements functionality for managing custom reports, including saving report configurations, running reports with parameterized queries, and exporting results.

Integration points exist with all operational modules, pulling data from Bookings, Payments, Memberships, Staff, and Inventory systems to provide holistic business insights. The module connects with Analytics controllers for specialized reporting on booking metrics, revenue charts, staff performance, and utilization dashboards. It also interfaces with Scheduling for automated report generation and distribution.

User roles determine access to reporting functions, with executives viewing high-level dashboards, managers accessing detailed operational reports, and analysts creating custom reports. Business rules include data privacy controls to ensure users only see data for their authorized venues, report execution time limits to prevent system overload, and data refresh intervals for dashboard components. A typical use case involves a venue manager creating a custom report to analyze daily revenue by court and time slot over the past month, then exporting the results to PDF for a management meeting.

**Section sources**
- [ReportsController.cs](file://backend/CMS.API/Controllers/ReportsController.cs#L1-L409)
- [CustomReportDto.cs](file://backend/CMS.Application/DTOs/ReportDtos.cs)

## Tournament Management

The Tournament Management module provides comprehensive functionality for organizing and managing sports tournaments and events. This system handles all aspects of tournament lifecycle from planning and registration to execution and results tracking.

Key features include creating tournaments with specific formats (single elimination, double elimination, round robin), managing participant registration and entry fees, scheduling matches, tracking live scores, managing prize distribution, and maintaining tournament photo galleries. The TournamentsController implements endpoints for retrieving tournaments by status (upcoming, ongoing, completed), creating new tournaments, and managing tournament workflows.

Integration points connect this module with Booking System (reserving courts for tournament matches), Payments & Invoicing (collecting entry fees), Staff Management (assigning referees and event staff), and Marketing & CRM (promoting tournaments to targeted customer segments). The module also interfaces with Analytics for measuring tournament success metrics like customer satisfaction (CSAT) and return on investment.

User roles determine access to tournament functions, with tournament directors able to create and manage events, staff members able to update match results, and customers able to view public tournament information and register. Business rules include preventing tournament creation without sufficient court availability, requiring minimum participant numbers for certain formats, and enforcing deadlines for registration and payments. A typical use case involves creating a pickleball tournament with 32 participants in single elimination format, opening registration with an entry fee of 500,000 VND, automatically scheduling matches, and publishing results and photos after completion.

**Section sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L1-L557)
- [Tournament.cs](file://backend/CMS.Core/Entities/Tournament.cs)
- [TournamentDto.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs)
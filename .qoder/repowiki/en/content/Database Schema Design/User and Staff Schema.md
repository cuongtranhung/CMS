# User and Staff Schema

<cite>
**Referenced Files in This Document**   
- [User.cs](file://backend/CMS.Core/Entities/User.cs)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs)
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs)
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs)
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs)
- [UserConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/UserConfiguration.cs)
- [StaffConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/StaffConfiguration.cs)
- [ShiftConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/ShiftConfiguration.cs)
- [AttendanceConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/AttendanceConfiguration.cs)
- [TimeOffConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/TimeOffConfiguration.cs)
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs)
- [staffService.ts](file://frontend/src/services/staffService.ts)
- [CheckInOut.tsx](file://frontend/src/pages/Staff/CheckInOut.tsx)
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx)
- [004_add_remaining_30_tables.sql](file://migrations/004_add_remaining_30_tables.sql)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [User and Staff Inheritance and Role-Based Access](#user-and-staff-inheritance-and-role-based-access)
3. [Shift Scheduling and Assignment](#shift-scheduling-and-assignment)
4. [Attendance Tracking with Geolocation](#attendance-tracking-with-geolocation)
5. [TimeOff Requests and Approval Workflow](#timeoff-requests-and-approval-workflow)
6. [Indexing and Query Patterns](#indexing-and-query-patterns)
7. [Conclusion](#conclusion)

## Introduction
This document provides a comprehensive overview of the User, Staff, Shift, Attendance, and TimeOff entities within the CMS system. It details the inheritance relationship between User and Staff, including role-based access control attributes. The Shift entity's scheduling logic, recurrence patterns, and assignment to Staff are explained. Attendance tracking with check-in/check-out timestamps and geolocation validation is documented. TimeOff requests with approval workflows and calendar integration are described. Indexing strategies for schedule optimization and reporting are included, along with examples of query patterns for payroll processing and staff availability.

## User and Staff Inheritance and Role-Based Access

The system implements an inheritance relationship between the User and Staff entities, where Staff inherits from User to represent employees with additional employment-specific attributes. The User entity serves as a base class for all system users, including customers, staff, and administrators, containing core personal information such as email, phone, name, and authentication credentials.

The Staff entity extends User by adding employment-specific properties including employee code, hire date, termination date, base salary, commission rate, payment method, emergency contact information, and performance tracking data. The relationship is established through a UserId property in the Staff entity that references the User entity for authentication purposes. This design allows staff members to have full user capabilities while maintaining additional employment records.

Role-based access control is implemented through the StaffRole enumeration and a Permissions property that stores JSON-formatted permission data. Different staff roles (such as manager, supervisor, or administrator) have distinct access levels and capabilities within the system. The configuration establishes a foreign key relationship between Staff and User with a SetNull delete behavior, ensuring that user authentication records can be maintained independently of employment status.

```mermaid
classDiagram
class User {
+Guid TenantId
+string Email
+string Phone
+string PasswordHash
+string FirstName
+string LastName
+DateTime? DateOfBirth
+string? Gender
+decimal? SkillLevel
+string Status
+string FullName
}
class Staff {
+Guid TenantId
+Guid? UserId
+Guid? VenueId
+string EmployeeCode
+string FirstName
+string LastName
+string Email
+string Phone
+StaffRole Role
+string Status
+DateTime HireDate
+DateTime? TerminationDate
+decimal BaseSalary
+decimal CommissionRate
+string PaymentMethod
+DateTime? DateOfBirth
+string? Gender
+string? Address
+string? EmergencyContact
+string? EmergencyPhone
+string? Permissions
+decimal? PerformanceRating
+DateTime? LastReviewDate
+double? LastLocationLat
+double? LastLocationLng
+string FullName
}
User <|-- Staff : "inherits"
Staff --> User : "references"
Staff --> Venue : "assigned to"
class Venue {
+Guid Id
+string Name
+string Address
}
```

**Diagram sources**
- [User.cs](file://backend/CMS.Core/Entities/User.cs)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs)
- [UserConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/UserConfiguration.cs)
- [StaffConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/StaffConfiguration.cs)

**Section sources**
- [User.cs](file://backend/CMS.Core/Entities/User.cs)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs)
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs)

## Shift Scheduling and Assignment

The Shift entity represents scheduled work periods for staff members and contains properties for shift date, start time, end time, shift type, and venue assignment. Shifts are assigned to specific staff members through the StaffId foreign key relationship. The system supports different shift types (Morning, Afternoon, Evening, Night) through the ShiftType enumeration.

Shift scheduling logic is implemented through both direct shift creation and template-based bulk operations. The backend provides endpoints for creating individual shifts as well as bulk creation of multiple shifts. Shift templates can be defined with specific start and end times, days of the week, and venue assignments, allowing for efficient scheduling of recurring patterns.

The configuration establishes relationships between Shift and both Staff and Venue entities, with cascade delete behavior for staff assignments. This ensures that when a staff member is removed, their assigned shifts are automatically cleaned up. The system also supports shift status tracking with values such as scheduled, confirmed, completed, and cancelled, allowing for workflow management throughout the shift lifecycle.

```mermaid
classDiagram
class Shift {
+Guid TenantId
+Guid VenueId
+Guid? StaffId
+DateTime ShiftDate
+ShiftType ShiftType
+TimeSpan StartTime
+TimeSpan EndTime
+string? Notes
}
class Staff {
+Guid Id
+string FullName
+StaffRole Role
}
class Venue {
+Guid Id
+string Name
}
class ShiftTemplate {
+Guid Id
+string Name
+ShiftType Type
+TimeSpan StartTime
+TimeSpan EndTime
+int[] DaysOfWeek
+Guid VenueId
+int RequiredStaff
}
Shift --> Staff : "assigned to"
Shift --> Venue : "at venue"
ShiftTemplate --> Venue : "for venue"
Staff --> Shift : "has shifts"
ShiftTemplate --> Shift : "generates"
```

**Diagram sources**
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs)
- [ShiftConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/ShiftConfiguration.cs)
- [staffService.ts](file://frontend/src/services/staffService.ts)

**Section sources**
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs)
- [ShiftConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/ShiftConfiguration.cs)
- [staffService.ts](file://frontend/src/services/staffService.ts)

## Attendance Tracking with Geolocation

The Attendance entity tracks staff check-in and check-out times with geolocation validation to ensure staff are physically present at their assigned venues. The system captures check-in and check-out timestamps, attendance status (present, absent, late, early departure), and GPS coordinates from mobile devices.

The geolocation validation process requires staff to enable GPS on their devices when checking in and out. The frontend CheckInOut component requests device location permissions and sends latitude and longitude coordinates along with check-in/check-out requests. The backend stores these coordinates and can validate that they fall within acceptable ranges of venue locations.

Attendance status is automatically determined based on shift schedules and check-in times, with late arrivals flagged when check-in occurs after a configured grace period. The system maintains references to the associated shift, staff member, and venue, creating a complete record of attendance history. Navigation properties allow for easy retrieval of related entities when generating reports or analyzing attendance patterns.

```mermaid
sequenceDiagram
participant Staff as "Staff Member"
participant Frontend as "Frontend App"
participant Backend as "Backend API"
participant Database as "Database"
Staff->>Frontend : Initiate Check-in
Frontend->>Frontend : Request GPS Location
Frontend->>Frontend : Validate Current Shift
Frontend->>Backend : POST /attendance/checkin<br/>{staffId, shiftId, latitude, longitude}
Backend->>Backend : Validate Shift & Time
Backend->>Backend : Determine Status (On Time/Late)
Backend->>Database : Store Attendance Record
Database-->>Backend : Confirmation
Backend-->>Frontend : Success Response
Frontend-->>Staff : Display Check-in Confirmation
```

**Diagram sources**
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs)
- [AttendanceConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/AttendanceConfiguration.cs)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs)
- [CheckInOut.tsx](file://frontend/src/pages/Staff/CheckInOut.tsx)

**Section sources**
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs)
- [CheckInOut.tsx](file://frontend/src/pages/Staff/CheckInOut.tsx)

## TimeOff Requests and Approval Workflow

The TimeOff entity manages staff leave requests with a formal approval workflow. Time-off requests can be submitted for various types including vacation, sick leave, personal time, and unpaid leave. Each request includes start and end dates, reason for absence, and status tracking through pending, approved, rejected, or cancelled states.

The approval workflow requires managerial review before time-off is granted. When a staff member submits a request, it enters a pending status and appears in manager dashboards for review. Managers can approve or reject requests with optional notes. The system prevents overlapping time-off requests by checking for conflicts with existing approved or pending requests before creating new ones.

The frontend TimeOffManagement component provides an interface for managers to review pending requests, with visual indicators for different request types and action buttons for approval or rejection. The backend validates all requests, ensuring date integrity and preventing duplicate or conflicting absences. Approved time-off requests are integrated with staff calendars and affect availability for shift scheduling.

```mermaid
flowchart TD
A[Staff Submits Time-Off Request] --> B{Valid Dates?}
B --> |No| C[Reject: Invalid Date Range]
B --> |Yes| D{Overlaps with Existing Time-Off?}
D --> |Yes| E[Reject: Overlapping Request]
D --> |No| F[Set Status: Pending]
F --> G[Notify Manager]
G --> H{Manager Action}
H --> |Approve| I[Set Status: Approved<br>Record Approval Details]
H --> |Reject| J[Set Status: Rejected<br>Record Reason]
I --> K[Update Staff Calendar]
J --> L[Notify Requester]
I --> L
K --> M[Available for Payroll Processing]
```

**Diagram sources**
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs)
- [TimeOffConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/TimeOffConfiguration.cs)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs)
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx)

**Section sources**
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs)
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx)

## Indexing and Query Patterns

The system implements strategic indexing to optimize schedule management, reporting, and payroll processing. Database indexes are created on frequently queried fields to ensure efficient data retrieval for time-sensitive operations.

Key indexing strategies include:
- Tenant-scoped indexes to support multi-tenancy and ensure data isolation
- Composite indexes on status and date fields for efficient filtering of active records
- Foreign key indexes to optimize join operations between related entities
- Date-based indexes for time-series queries and reporting

For payroll processing, the system supports query patterns that aggregate attendance data, calculate worked hours, apply pay rates, and incorporate commission structures. Queries join Staff, Shift, and Attendance entities to determine actual worked time versus scheduled time, identify overtime, and calculate compensation.

For staff availability analysis, queries leverage shift schedules, time-off requests, and attendance history to determine current and future staffing levels. These queries help managers identify coverage gaps, optimize scheduling, and plan for absences. The system also supports historical analysis of attendance patterns, punctuality rates, and time-off utilization for performance management and workforce planning.

```mermaid
erDiagram
USER {
uuid id PK
uuid tenant_id FK
string email UK
string phone
string password_hash
string first_name
string last_name
timestamp date_of_birth
string gender
decimal skill_level
string status
timestamp created_at
timestamp updated_at
}
STAFF {
uuid id PK
uuid tenant_id FK
uuid user_id FK
uuid venue_id FK
string employee_code
string first_name
string last_name
string email
string phone
string role
string status
timestamp hire_date
timestamp termination_date
decimal base_salary
decimal commission_rate
string payment_method
timestamp date_of_birth
string gender
string address
string emergency_contact
string emergency_phone
string permissions
decimal performance_rating
timestamp last_review_date
double last_location_lat
double last_location_lng
timestamp created_at
timestamp updated_at
}
SHIFT {
uuid id PK
uuid tenant_id FK
uuid venue_id FK
uuid staff_id FK
date shift_date
string shift_type
time start_time
time end_time
string notes
timestamp created_at
timestamp updated_at
}
ATTENDANCE {
uuid id PK
uuid tenant_id FK
uuid staff_id FK
uuid venue_id FK
uuid shift_id FK
date attendance_date
timestamp check_in_time
timestamp check_out_time
string status
double check_in_lat
double check_in_lng
double check_out_lat
double check_out_lng
string notes
timestamp created_at
timestamp updated_at
}
TIME_OFF {
uuid id PK
uuid tenant_id FK
uuid staff_id FK
string type
string status
date start_date
date end_date
int total_days
text reason
uuid approved_by FK
timestamp approved_at
text rejection_reason
timestamp created_at
timestamp updated_at
}
USER ||--o{ STAFF : "authenticates as"
STAFF ||--o{ SHIFT : "works"
STAFF ||--o{ ATTENDANCE : "has"
STAFF ||--o{ TIME_OFF : "requests"
STAFF }|--|| VENUE : "assigned to"
SHIFT }|--|| VENUE : "at"
TIME_OFF }|--|| STAFF : "approved by"
```

**Diagram sources**
- [004_add_remaining_30_tables.sql](file://migrations/004_add_remaining_30_tables.sql)
- [UserConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/UserConfiguration.cs)
- [StaffConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/StaffConfiguration.cs)
- [ShiftConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/ShiftConfiguration.cs)
- [AttendanceConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/AttendanceConfiguration.cs)
- [TimeOffConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/TimeOffConfiguration.cs)

**Section sources**
- [UserConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/UserConfiguration.cs)
- [StaffConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/StaffConfiguration.cs)
- [ShiftConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/ShiftConfiguration.cs)
- [AttendanceConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/AttendanceConfiguration.cs)
- [TimeOffConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/TimeOffConfiguration.cs)

## Conclusion
The CMS system implements a comprehensive staff management solution with well-defined entities for User, Staff, Shift, Attendance, and TimeOff. The inheritance relationship between User and Staff provides a flexible foundation for role-based access control while maintaining separation between authentication and employment data. Shift scheduling supports both individual assignments and template-based bulk operations for efficient workforce planning.

Attendance tracking incorporates geolocation validation to ensure staff presence at designated venues, with automated status determination based on check-in times. Time-off requests follow a formal approval workflow with conflict detection to prevent scheduling overlaps. Strategic indexing and optimized query patterns enable efficient payroll processing and staff availability analysis, supporting both operational needs and strategic workforce management.

The system's architecture balances data integrity with operational flexibility, providing managers with the tools needed to effectively schedule, track, and compensate staff while maintaining data accuracy and security across all employment-related processes.
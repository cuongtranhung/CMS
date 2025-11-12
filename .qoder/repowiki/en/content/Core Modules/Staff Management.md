# Staff Management

<cite>
**Referenced Files in This Document**   
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs)
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs)
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs)
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs)
- [Payroll.cs](file://backend/CMS.Core/Entities/Payroll.cs)
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs)
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs)
- [PayrollController.cs](file://backend/CMS.API/Controllers/PayrollController.cs)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs)
- [staffService.ts](file://frontend/src/services/staffService.ts)
- [ShiftCalendar.tsx](file://frontend/src/pages/Staff/ShiftCalendar.tsx)
- [CheckInOut.tsx](file://frontend/src/pages/Staff/CheckInOut.tsx)
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx)
- [PayrollSummary.tsx](file://frontend/src/pages/Staff/PayrollSummary.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Domain Model](#domain-model)
3. [Employee Lifecycle Management](#employee-lifecycle-management)
4. [Shift Scheduling](#shift-scheduling)
5. [Attendance Tracking](#attendance-tracking)
6. [Time-Off Requests](#time-off-requests)
7. [Payroll Integration](#payroll-integration)
8. [Frontend Components](#frontend-components)
9. [API Endpoints](#api-endpoints)
10. [Common Issues and Solutions](#common-issues-and-solutions)

## Introduction
The Staff Management module provides comprehensive functionality for managing employee lifecycle, including profile management, shift scheduling, attendance tracking, and time-off requests. The system supports workforce planning and performance evaluation through integration with Payroll, Booking, and Analytics modules. This document details the implementation of staff management features, focusing on domain models, business rules, API endpoints, and frontend components.

**Section sources**
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L7-L58)
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs#L7-L23)
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs#L7-L32)
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs#L7-L28)
- [Payroll.cs](file://backend/CMS.Core/Entities/Payroll.cs#L5-L39)

## Domain Model
The Staff Management module is built around four core entities: Staff, Shift, Attendance, and TimeOff. These entities represent the fundamental data structures for managing employee information, work schedules, attendance records, and leave requests.

```mermaid
erDiagram
STAFF {
string id PK
string tenantId
string userId
string venueId
string employeeCode
string firstName
string lastName
string email
string phone
string role
string status
datetime hireDate
datetime terminationDate
decimal baseSalary
decimal commissionRate
string paymentMethod
datetime dateOfBirth
string gender
string address
string emergencyContact
string emergencyPhone
string permissions
decimal performanceRating
datetime lastReviewDate
datetime createdAt
datetime updatedAt
}
SHIFT {
string id PK
string tenantId
string venueId
string staffId FK
datetime shiftDate
string shiftType
time startTime
time endTime
string notes
datetime createdAt
datetime updatedAt
}
ATTENDANCE {
string id PK
string tenantId
string staffId FK
string venueId
string shiftId FK
datetime attendanceDate
datetime checkInTime
datetime checkOutTime
string status
double checkInLat
double checkInLng
double checkOutLat
double checkOutLng
string notes
datetime createdAt
datetime updatedAt
}
TIMEOFF {
string id PK
string tenantId
string staffId FK
string type
string status
datetime startDate
datetime endDate
int totalDays
string reason
string approvedBy
datetime approvedAt
string rejectionReason
datetime createdAt
datetime updatedAt
}
PAYROLL {
string id PK
string tenantId
string staffId FK
int year
int month
decimal baseSalary
decimal commission
decimal bonus
decimal deductions
decimal totalSalary
int totalWorkingDays
int actualWorkingDays
int absentDays
int lateDays
decimal kpiScore
int totalBookings
decimal totalRevenue
decimal customerRating
string status
datetime paidAt
string notes
datetime createdAt
datetime updatedAt
}
STAFF ||--o{ SHIFT : "has"
STAFF ||--o{ ATTENDANCE : "has"
STAFF ||--o{ TIMEOFF : "has"
STAFF ||--o{ PAYROLL : "has"
SHIFT ||--o{ ATTENDANCE : "has"
```

**Diagram sources**
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L7-L58)
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs#L7-L23)
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs#L7-L32)
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs#L7-L28)
- [Payroll.cs](file://backend/CMS.Core/Entities/Payroll.cs#L5-L39)

**Section sources**
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L7-L58)
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs#L7-L23)
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs#L7-L32)
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs#L7-L28)
- [Payroll.cs](file://backend/CMS.Core/Entities/Payroll.cs#L5-L39)

## Employee Lifecycle Management
The Staff entity represents a staff member in the system and includes comprehensive personal, professional, and employment information. The employee lifecycle begins with onboarding through the staff creation process and continues through active employment, performance evaluation, and eventual termination.

Staff profiles contain essential information such as employee code, contact details, role, employment status, salary information, and personal details. The system tracks the hire date and termination date to manage the employment period. Performance tracking is supported through the PerformanceRating and LastReviewDate properties, enabling regular performance evaluations.

The Staff entity implements soft deletion through the DeletedAt property, allowing for historical data retention while removing staff from active operations. When a staff member is deleted, their status is automatically set to "inactive" to prevent further assignments to shifts or schedules.

**Section sources**
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L7-L58)
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs#L194-L244)
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs#L343-L371)

## Shift Scheduling
Shift scheduling is managed through the Shift entity, which represents a scheduled work period for a staff member at a specific venue. Each shift has a date, start time, end time, type (Morning, Afternoon, Evening, or Night), and optional notes. Shifts can be assigned to staff members, creating the connection between employees and their work schedules.

The system enforces business rules to prevent shift conflicts. When creating or updating a shift, the system checks if the assigned staff member already has another shift scheduled for the same date. This prevents double-booking and ensures proper workforce distribution.

Shift templates are supported to streamline the creation of recurring schedules. Templates define standard shift patterns (e.g., morning shift from 6:00 to 14:00) that can be applied across multiple dates and assigned to multiple staff members. Bulk shift assignment allows managers to efficiently schedule multiple staff members for various shifts simultaneously.

```mermaid
sequenceDiagram
participant Manager
participant System
participant Staff
Manager->>System : Create shift template (Morning : 6 : 00-14 : 00)
System-->>Manager : Template created
Manager->>System : Apply template to next week
System->>System : Generate 7 shifts
Manager->>System : Assign staff to shifts
alt Staff available
System->>System : Check for conflicts
System->>System : Assign staff to shift
System-->>Manager : Assignment successful
else Staff has conflict
System-->>Manager : Conflict detected
end
Manager->>System : View shift calendar
System-->>Manager : Display weekly schedule
```

**Diagram sources**
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs#L7-L23)
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L152-L204)
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L365-L424)
- [ShiftCalendar.tsx](file://frontend/src/pages/Staff/ShiftCalendar.tsx#L35-L387)

**Section sources**
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs#L7-L23)
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L152-L204)
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L365-L424)
- [ShiftCalendar.tsx](file://frontend/src/pages/Staff/ShiftCalendar.tsx#L35-L387)

## Attendance Tracking
Attendance tracking is implemented through the Attendance entity, which records staff check-in and check-out times for each work day. The system supports both shift-based and ad-hoc attendance recording, with automatic status determination based on punctuality.

When staff check in, the system records the check-in time and determines the attendance status. If the check-in occurs after the shift start time plus a 15-minute grace period, the status is set to "late". Similarly, when checking out, if the staff member leaves more than 15 minutes before the shift end time, the status is updated to "early_departure".

GPS location tracking is integrated into the attendance system to verify that staff members are checking in from the correct venue location. The system captures latitude and longitude coordinates during check-in and check-out, providing an additional layer of verification for remote or distributed teams.

```mermaid
flowchart TD
Start([Check-in]) --> ValidateInput["Validate Staff ID and Shift"]
ValidateInput --> InputValid{"Input Valid?"}
InputValid --> |No| ReturnError["Return Error Response"]
InputValid --> |Yes| CheckExisting["Check Existing Attendance"]
CheckExisting --> Existing{"Attendance Exists?"}
Existing --> |Yes| ReturnConflict["Return Conflict"]
Existing --> |No| GetShift["Get Shift Details"]
GetShift --> ShiftExists{"Shift Exists?"}
ShiftExists --> |No| UseCurrentTime["Use Current Time"]
ShiftExists --> |Yes| CalculateStatus["Calculate Status<br>(Present/Late)"]
CalculateStatus --> RecordAttendance["Record Attendance<br>with GPS Location"]
RecordAttendance --> UpdateStaff["Update Staff Last Location"]
UpdateStaff --> ReturnSuccess["Return Success Response"]
ReturnError --> End([End])
ReturnConflict --> End
ReturnSuccess --> End
```

**Diagram sources**
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs#L7-L32)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L96-L179)
- [CheckInOut.tsx](file://frontend/src/pages/Staff/CheckInOut.tsx#L20-L273)

**Section sources**
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs#L7-L32)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L96-L179)
- [CheckInOut.tsx](file://frontend/src/pages/Staff/CheckInOut.tsx#L20-L273)

## Time-Off Requests
Time-off management is handled through the TimeOff entity, which represents staff leave requests for vacation, sick days, personal time, or unpaid leave. The system implements a workflow for requesting, approving, and tracking time-off requests with proper validation rules.

When a staff member submits a time-off request, the system validates that the requested dates do not overlap with existing approved or pending requests. This prevents double-booking of leave time and ensures accurate workforce planning. The request includes the type of leave, start and end dates, total days, reason, and status (pending, approved, or rejected).

Managers can review pending time-off requests through the TimeOffManagement interface and either approve or reject them with optional notes. The system tracks the approver and approval timestamp for audit purposes. Staff members can view their time-off balance, showing the total, used, and remaining days for each leave type.

```mermaid
sequenceDiagram
participant Staff
participant System
participant Manager
Staff->>System : Submit time-off request
System->>System : Validate dates and conflicts
alt No conflicts
System-->>Staff : Request submitted
System->>Manager : Notify pending request
Manager->>System : Review request
Manager->>System : Approve/Reject request
alt Approved
System->>System : Update status to approved
System-->>Manager : Approval confirmed
System-->>Staff : Request approved
else Rejected
System->>System : Update status to rejected
System-->>Manager : Rejection confirmed
System-->>Staff : Request rejected
end
else Conflicts exist
System-->>Staff : Conflict detected
end
```

**Diagram sources**
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs#L7-L28)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L93-L149)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L159-L189)
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx#L27-L171)

**Section sources**
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs#L7-L28)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L93-L149)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L159-L189)
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx#L27-L171)

## Payroll Integration
The Staff Management module integrates with the Payroll system to automate salary calculations based on attendance, performance, and commission data. The Payroll entity stores monthly salary information for each staff member, including base salary, commissions, bonuses, deductions, and net pay.

Payroll generation is a batch process that calculates compensation for all active staff members for a specified period. The system calculates base salary pro-rated by actual working days, commissions based on revenue generated, and applies deductions as needed. A KPI score is calculated based on attendance rate, punctuality rate, and performance rating, which can influence bonus calculations.

The integration with Booking and Analytics modules enables commission calculation based on staff performance in handling bookings and generating revenue. Managers can adjust commissions manually when needed, with proper audit trails for all changes. The payroll status progresses from "draft" to "approved" to "paid" as the payment process is completed.

**Section sources**
- [Payroll.cs](file://backend/CMS.Core/Entities/Payroll.cs#L5-L39)
- [PayrollController.cs](file://backend/CMS.API/Controllers/PayrollController.cs#L167-L286)
- [PayrollController.cs](file://backend/CMS.API/Controllers/PayrollController.cs#L461-L493)
- [PayrollSummary.tsx](file://frontend/src/pages/Staff/PayrollSummary.tsx#L24-L171)

## Frontend Components
The Staff Management module includes several frontend components that provide an intuitive user interface for managing staff operations. These components are organized into logical sections for staff management, scheduling, attendance, and payroll.

The StaffDirectory component displays a list of all staff members with filtering options by role, status, and venue. StaffProfile provides detailed information about individual staff members, including personal details, employment history, and performance metrics. RoleConfig allows administrators to manage role-based permissions for different staff positions.

For scheduling, the ShiftCalendar provides a weekly view of all shifts with color-coded shift types and staff assignments. CreateShift enables managers to define new shifts or shift templates, while ShiftAssignment facilitates the process of assigning staff to specific shifts.

The AttendanceTracking component displays monthly attendance records with summary statistics, while CheckInOut provides a simple interface for staff to check in and out using their mobile devices with GPS verification.

**Section sources**
- [index.ts](file://frontend/src/pages/Staff/index.ts#L1-L22)
- [ShiftCalendar.tsx](file://frontend/src/pages/Staff/ShiftCalendar.tsx#L35-L387)
- [CheckInOut.tsx](file://frontend/src/pages/Staff/CheckInOut.tsx#L20-L273)
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx#L27-L171)
- [PayrollSummary.tsx](file://frontend/src/pages/Staff/PayrollSummary.tsx#L24-L171)

## API Endpoints
The Staff Management module exposes a comprehensive set of RESTful API endpoints for managing staff operations. These endpoints follow consistent patterns for resource management and support filtering, pagination, and sorting.

Staff management endpoints include:
- `GET /staff` - Retrieve all staff with optional filters
- `GET /staff/{id}` - Get staff details by ID
- `POST /staff` - Create a new staff member
- `PUT /staff/{id}` - Update staff information
- `DELETE /staff/{id}` - Delete staff (soft delete)

Shift management endpoints include:
- `GET /shifts` - Retrieve all shifts with filters
- `POST /shifts` - Create a new shift
- `PUT /shifts/{id}` - Update shift details
- `DELETE /shifts/{id}` - Delete a shift
- `POST /shifts/bulk-assign` - Bulk assign staff to shifts

Attendance endpoints include:
- `POST /attendance/check-in` - Record staff check-in with GPS
- `POST /attendance/{id}/check-out` - Record staff check-out
- `GET /attendance` - Retrieve attendance records

Time-off endpoints include:
- `GET /time-off` - Retrieve time-off requests
- `POST /time-off` - Create a time-off request
- `PUT /time-off/{id}/status` - Update request status (approve/reject)

Payroll endpoints include:
- `POST /payroll/generate` - Generate payroll for a period
- `POST /payroll/{id}/approve` - Approve payroll
- `POST /payroll/{id}/paid` - Mark payroll as paid

**Section sources**
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs#L23-L376)
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L23-L430)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L23-L363)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L23-L240)
- [PayrollController.cs](file://backend/CMS.API/Controllers/PayrollController.cs#L23-L593)

## Common Issues and Solutions
The Staff Management module addresses several common challenges in workforce management through specific implementation solutions.

**Timezone Handling for Shift Scheduling**: The system handles timezone differences by storing all timestamps in UTC while displaying times in the local timezone of the venue. When creating shifts, the system converts local times to UTC for storage and back to local time for display. This ensures consistency across different geographic locations while providing a user-friendly interface for local managers.

**Biometric Attendance Verification**: While the current implementation uses GPS location tracking for attendance verification, the system is designed to support biometric integration. The attendance model includes fields for additional verification methods, and the API can be extended to accept biometric data from fingerprint or facial recognition systems. This provides a more secure method of verifying staff identity during check-in and check-out.

**Shift Overlap Prevention**: The system prevents shift overlaps through validation rules in the ShiftsController. When creating or updating a shift, the system queries the database for existing shifts assigned to the same staff member on the same date. If a conflict is detected, the operation is rejected with an appropriate error message.

**Data Consistency**: The system maintains data consistency through referential integrity and business rule validation. For example, shifts cannot be deleted if they have associated attendance records, preventing orphaned data. Similarly, staff members cannot be deleted if they have active shifts, ensuring workforce continuity.

**Performance Optimization**: The API endpoints implement pagination and filtering to handle large datasets efficiently. Database queries use indexing on commonly filtered fields such as staff ID, date ranges, and status values. The system also includes caching mechanisms for frequently accessed data like staff directories and shift calendars.

**Section sources**
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L174-L183)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L134-L143)
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L294-L300)
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs#L356-L362)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L111-L118)
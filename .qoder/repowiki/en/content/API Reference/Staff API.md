# Staff API

<cite>
**Referenced Files in This Document**   
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs)
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs)
- [PayrollController.cs](file://backend/CMS.API/Controllers/PayrollController.cs)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs)
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs)
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs)
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs)
- [staffService.ts](file://frontend/src/services/staffService.ts)
- [ShiftCalendar.tsx](file://frontend/src/pages/Staff/ShiftCalendar.tsx)
- [CheckInOut.tsx](file://frontend/src/pages/Staff/CheckInOut.tsx)
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Staff Management](#staff-management)
3. [Shift Scheduling](#shift-scheduling)
4. [Attendance Tracking](#attendance-tracking)
5. [Time-Off Requests](#time-off-requests)
6. [Payroll and Performance](#payroll-and-performance)
7. [Frontend Integration](#frontend-integration)
8. [Data Privacy](#data-privacy)

## Introduction
The Staff API provides comprehensive functionality for managing staff profiles, shift scheduling, attendance tracking, time-off requests, and payroll processing. The API supports role-based access control and integrates with frontend components for a complete staff management solution. This documentation details the endpoints, data models, and workflows for each major functionality area.

## Staff Management

The Staff API provides full CRUD operations for managing staff profiles with role-based access control. Staff members are represented by the Staff entity which contains personal information, employment details, and performance metrics.

### Staff Endpoints
The StaffController provides the following endpoints:

- **GET /api/v1/staff** - Retrieve all staff with optional filtering by role, status, and venue
- **GET /api/v1/staff/{id}** - Get detailed information about a specific staff member
- **GET /api/v1/staff/by-role/{role}** - Get staff members by their role
- **POST /api/v1/staff** - Create a new staff member
- **PUT /api/v1/staff/{id}** - Update an existing staff member
- **DELETE /api/v1/staff/{id}** - Soft delete a staff member (requires no active shifts)
- **POST /api/v1/staff/{id}/permissions** - Update staff permissions

Staff creation requires unique employee codes and email addresses. The system validates these constraints and returns appropriate error responses. When updating staff information, the system checks for email uniqueness across all staff members except the one being updated.

The Staff entity includes comprehensive personal and employment information:
- Personal details (name, contact information, date of birth, address)
- Employment details (employee code, hire date, termination date, payment method)
- Compensation (base salary, commission rate)
- Role and status information
- Emergency contact details
- Performance rating and last review date
- GPS location tracking for attendance verification

**Section sources**
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs#L21-L475)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L1-L60)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs#L6-L87)

## Shift Scheduling

The shift scheduling system provides robust functionality for managing staff shifts with conflict detection and coverage requirements. The system prevents scheduling conflicts and ensures proper shift coverage.

### Shift Endpoints
The ShiftsController provides comprehensive shift management capabilities:

- **GET /api/v1/shifts** - Retrieve all shifts with filtering options
- **GET /api/v1/shifts/calendar** - Get shifts in calendar view format
- **POST /api/v1/shifts** - Create a new shift
- **PUT /api/v1/shifts/{id}** - Update an existing shift
- **DELETE /api/v1/shifts/{id}** - Delete a shift (cannot delete if attendance records exist)
- **POST /api/v1/shifts/{id}/assign** - Assign a staff member to a shift
- **POST /api/v1/shifts/bulk-assign** - Bulk assign multiple shifts

```mermaid
sequenceDiagram
participant Frontend
participant ShiftsController
participant Database
Frontend->>ShiftsController : POST /shifts (CreateShiftRequest)
ShiftsController->>Database : Check venue exists
Database-->>ShiftsController : Venue exists
ShiftsController->>Database : Check staff exists (if assigned)
Database-->>ShiftsController : Staff exists
ShiftsController->>Database : Check for scheduling conflicts
Database-->>ShiftsController : No conflicts
ShiftsController->>Database : Create shift record
Database-->>ShiftsController : Shift created
ShiftsController-->>Frontend : 200 OK (shiftId)
```

**Diagram sources**
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L153-L204)
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs#L1-L25)

### Conflict Detection
The system implements comprehensive conflict detection to prevent scheduling issues:
- When creating or updating a shift, the system checks if the assigned staff member already has a shift on the same date
- The bulk assignment endpoint validates each assignment individually, returning success counts and failure reasons
- Shift deletion is prevented if attendance records exist for the shift

The Shift entity contains essential scheduling information:
- Venue and staff assignments
- Shift date and time (start and end)
- Shift type (Morning, Afternoon, Evening, Night)
- Optional notes

**Section sources**
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L24-L431)
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs#L1-L25)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs#L109-L158)

## Attendance Tracking

The attendance tracking system provides real-time check-in/check-out functionality with GPS verification and automatic status determination.

### Attendance Endpoints
The AttendanceController manages all attendance-related operations:

- **GET /api/v1/attendance** - Retrieve attendance records with filtering
- **POST /api/v1/attendance/checkin** - Staff check-in with optional GPS location
- **POST /api/v1/attendance/checkout** - Staff check-out with optional GPS location
- **GET /api/v1/attendance/summary/{staffId}** - Get monthly attendance summary
- **GET /api/v1/attendance/today** - Get today's attendance records

```mermaid
flowchart TD
Start([Check-in Process]) --> ValidateStaff["Validate Staff Exists"]
ValidateStaff --> StaffValid{"Staff Valid?"}
StaffValid --> |No| ReturnError["Return 404 Not Found"]
StaffValid --> |Yes| CheckExisting["Check Existing Check-in Today"]
CheckExisting --> AlreadyChecked{"Already Checked-in?"}
AlreadyChecked --> |Yes| ReturnConflict["Return 409 Conflict"]
AlreadyChecked --> |No| GetShift["Get Shift (if provided)"]
GetShift --> DetermineStatus["Determine Status (Present/Late)"]
DetermineStatus --> CreateRecord["Create Attendance Record"]
CreateRecord --> UpdateLocation["Update Staff Location"]
UpdateLocation --> SaveRecord["Save to Database"]
SaveRecord --> ReturnSuccess["Return 200 OK"]
ReturnError --> End([Process Complete])
ReturnConflict --> End
ReturnSuccess --> End
```

**Diagram sources**
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L97-L184)
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs#L1-L33)

### Check-in/Check-out Workflow
The attendance system implements a robust workflow for staff check-in and check-out:

1. **Check-in Process**:
   - Validates staff existence and active status
   - Prevents multiple check-ins on the same day
   - Accepts optional GPS coordinates for location verification
   - Automatically determines attendance status (Present or Late) based on shift start time plus a 15-minute grace period
   - Updates the staff member's last known location

2. **Check-out Process**:
   - Validates the attendance record exists
   - Prevents multiple check-outs
   - Accepts optional GPS coordinates
   - Updates the check-out time and location
   - Determines if the departure was early (more than 15 minutes before shift end)

The Attendance entity tracks comprehensive attendance data:
- Staff and venue assignments
- Shift reference (optional)
- Check-in and check-out timestamps
- Status (Present, Late, Absent, EarlyDeparture)
- GPS coordinates for check-in and check-out locations
- Attendance date

**Section sources**
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L21-L364)
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs#L1-L33)
- [staffService.ts](file://frontend/src/services/staffService.ts#L302-L359)

## Time-Off Requests

The time-off request system manages vacation, sick leave, personal days, and unpaid time off with approval workflows and calendar synchronization.

### Time-Off Endpoints
The TimeOffController provides comprehensive time-off management:

- **GET /api/v1/time-off** - Retrieve time-off requests with filtering
- **POST /api/v1/time-off** - Create a new time-off request
- **POST /api/v1/time-off/{id}/approve** - Approve a time-off request
- **POST /api/v1/time-off/{id}/reject** - Reject a time-off request

```mermaid
sequenceDiagram
participant Employee
participant TimeOffController
participant Database
Employee->>TimeOffController : POST /time-off (CreateTimeOffRequest)
TimeOffController->>Database : Validate staff exists
Database-->>TimeOffController : Staff valid
TimeOffController->>Database : Validate date range
Database-->>TimeOffController : Dates valid
TimeOffController->>Database : Check for overlapping requests
Database-->>TimeOffController : No overlaps
TimeOffController->>Database : Create time-off record (status=pending)
Database-->>TimeOffController : Record created
TimeOffController-->>Employee : 200 OK (timeOffId)
Employee->>TimeOffController : POST /time-off/{id}/approve (ApproveTimeOffRequest)
TimeOffController->>Database : Validate request exists and is pending
Database-->>TimeOffController : Request valid
TimeOffController->>Database : Validate approver exists
Database-->>TimeOffController : Approver valid
TimeOffController->>Database : Update request status to approved
Database-->>TimeOffController : Request updated
TimeOffController-->>Employee : 200 OK (success message)
```

**Diagram sources**
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L94-L150)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L157-L190)
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs#L1-L29)

### Request Validation
The system implements comprehensive validation for time-off requests:
- Validates that the staff member exists and is active
- Ensures the end date is not before the start date
- Prevents overlapping time-off requests for the same staff member
- Only allows approval of pending requests
- Requires a rejection reason when rejecting a request

The TimeOff entity tracks all time-off request details:
- Staff assignment
- Request type (vacation, sick, personal, unpaid)
- Status (pending, approved, rejected, cancelled)
- Start and end dates with total days calculated
- Reason for the request
- Approval information (approver, approval date, rejection reason)

**Section sources**
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L21-L241)
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs#L1-L29)
- [staffService.ts](file://frontend/src/services/staffService.ts#L361-L408)

## Payroll and Performance

The payroll and performance system integrates attendance, shift, and performance data to generate payroll information and track staff performance metrics.

### Payroll Endpoints
The PayrollController provides payroll processing and performance evaluation:

- **GET /api/v1/payroll** - Retrieve payroll records with filtering
- **GET /api/v1/payroll/{staffId}** - Get specific staff member's payroll
- **POST /api/v1/payroll/generate** - Generate payroll for specified month and staff
- **GET /api/v1/payroll/staff/{id}/kpi** - Get KPI scorecard for a staff member
- **GET /api/v1/payroll/staff/{id}/commission** - Get commission calculation
- **POST /api/v1/payroll/staff/{id}/commission/adjust** - Manually adjust commission
- **GET /api/v1/payroll/analytics** - Get staff analytics and top performers

The payroll generation process:
1. Validates that payroll doesn't already exist for the specified period
2. Calculates actual working days from attendance records
3. Pro-rates base salary based on actual vs. scheduled working days
4. Calculates commission (2% of revenue by default)
5. Computes KPI score based on attendance rate (40%), punctuality rate (40%), and performance rating (20%)
6. Generates payroll record with status "pending"

```mermaid
classDiagram
class Payroll {
+Guid Id
+Guid StaffId
+int Year
+int Month
+decimal BaseSalary
+decimal Commission
+decimal Bonus
+decimal Deductions
+decimal TotalSalary
+int TotalWorkingDays
+int ActualWorkingDays
+int AbsentDays
+int LateDays
+decimal? KPIScore
+int TotalBookings
+decimal TotalRevenue
+decimal? CustomerRating
+string Status
+DateTime? PaidAt
+string? Notes
}
class Staff {
+Guid Id
+string FirstName
+string LastName
+StaffRole Role
+decimal BaseSalary
+decimal CommissionRate
+decimal? PerformanceRating
}
class Attendance {
+Guid Id
+Guid StaffId
+DateTime AttendanceDate
+DateTime? CheckInTime
+DateTime? CheckOutTime
+AttendanceStatus Status
}
class Shift {
+Guid Id
+Guid StaffId
+DateTime ShiftDate
+TimeSpan StartTime
+TimeSpan EndTime
}
Payroll --> Staff : "belongs to"
Attendance --> Staff : "belongs to"
Shift --> Staff : "belongs to"
Payroll ..> Attendance : "calculated from"
Payroll ..> Shift : "calculated from"
```

**Diagram sources**
- [PayrollController.cs](file://backend/CMS.API/Controllers/PayrollController.cs#L168-L286)
- [PayrollController.cs](file://backend/CMS.API/Controllers/PayrollController.cs#L504-L594)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs#L267-L385)

### Performance Metrics
The system calculates comprehensive performance metrics:
- **KPI Score**: Weighted combination of attendance rate (40%), punctuality rate (40%), and performance rating (20%)
- **Attendance Rate**: Percentage of scheduled shifts attended
- **Punctuality Rate**: Percentage of shifts attended on time
- **Top Performers**: Staff with highest average KPI scores
- **Commission Calculation**: 2% of revenue by default, with manual adjustment capability

The analytics endpoint provides organizational insights:
- Total, active, and inactive staff counts
- Staff distribution by role
- Top performers (by KPI score)
- Average attendance, punctuality, and KPI scores

**Section sources**
- [PayrollController.cs](file://backend/CMS.API/Controllers/PayrollController.cs#L1-L594)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs#L267-L385)

## Frontend Integration

The Staff API integrates with frontend components to provide a comprehensive user interface for staff management.

### Integrated Components
The following frontend components utilize the Staff API:

- **ShiftCalendar**: Visual calendar for viewing and managing shifts
- **AttendanceTracking**: Table-based view of attendance records
- **CheckInOut**: Mobile-friendly interface for staff check-in/check-out
- **TimeOffManagement**: Interface for submitting and approving time-off requests
- **PerformanceDashboard**: Visualization of staff performance metrics
- **PayrollSummary**: Overview of payroll information

The staffService.ts file in the frontend defines service interfaces that map directly to the API endpoints, providing type-safe access to all staff-related functionality.

```mermaid
graph TB
A[Frontend Components] --> B[ShiftCalendar]
A --> C[AttendanceTracking]
A --> D[CheckInOut]
A --> E[TimeOffManagement]
A --> F[PerformanceDashboard]
A --> G[PayrollSummary]
B --> H[shiftService]
C --> I[attendanceService]
D --> I
E --> J[timeOffService]
F --> K[performanceService]
G --> L[payrollService]
H --> M[Staff API]
I --> M
J --> M
K --> M
L --> M
M --> N[Backend Controllers]
N --> O[StaffController]
N --> P[ShiftsController]
N --> Q[AttendanceController]
N --> R[TimeOffController]
N --> S[PayrollController]
```

**Diagram sources**
- [staffService.ts](file://frontend/src/services/staffService.ts#L1-L550)
- [ShiftCalendar.tsx](file://frontend/src/pages/Staff/ShiftCalendar.tsx#L1-L390)
- [CheckInOut.tsx](file://frontend/src/pages/Staff/CheckInOut.tsx#L1-L276)
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx#L1-L174)

**Section sources**
- [staffService.ts](file://frontend/src/services/staffService.ts#L1-L550)
- [ShiftCalendar.tsx](file://frontend/src/pages/Staff/ShiftCalendar.tsx#L1-L390)
- [CheckInOut.tsx](file://frontend/src/pages/Staff/CheckInOut.tsx#L1-L276)
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx#L1-L174)

## Data Privacy

The Staff API implements several data privacy considerations to protect employee information:

1. **Sensitive Data Protection**:
   - Personal information (ID number, bank account details) is included in the data model but should be restricted based on role permissions
   - GPS location data is collected for attendance verification but should be stored securely

2. **Access Control**:
   - Role-based access control limits which staff information different roles can view and modify
   - The permissions field in the Staff entity allows for fine-grained control over data access

3. **Data Retention**:
   - Soft deletion is implemented for staff members, preserving historical data while marking records as inactive
   - Deleted records are filtered out of most queries using the DeletedAt field

4. **Audit Trails**:
   - CreatedAt and UpdatedAt timestamps are maintained for all entities
   - Staff location updates are tracked with timestamps

The system should implement additional security measures in production:
- Encryption of sensitive data at rest
- Role-based data access policies
- Audit logging for sensitive operations
- Data retention policies for attendance and payroll records

**Section sources**
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L1-L60)
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs#L447-L474)
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs#L1-L33)
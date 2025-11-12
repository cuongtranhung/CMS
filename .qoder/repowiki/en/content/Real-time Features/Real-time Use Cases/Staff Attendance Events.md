# Staff Attendance Events

<cite>
**Referenced Files in This Document**   
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs)
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs)
- [AttendanceTracking.tsx](file://frontend/src/pages/Staff/AttendanceTracking.tsx)
- [signalr.ts](file://frontend/src/services/signalr.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Event Payload Structure](#event-payload-structure)
3. [Server-Side Event Processing](#server-side-event-processing)
4. [Real-Time Event Broadcasting](#real-time-event-broadcasting)
5. [Frontend Event Subscription and UI Updates](#frontend-event-subscription-and-ui-updates)
6. [Race Condition Prevention](#race-condition-prevention)
7. [Security Considerations](#security-considerations)
8. [Conclusion](#conclusion)

## Introduction
This document details the real-time staff attendance event system that provides instant notifications for workforce management. The system handles check-in and check-out events through dedicated endpoints, broadcasting real-time updates to subscribed clients. The implementation covers the complete workflow from server-side processing to frontend visualization, including critical aspects like race condition prevention and geofencing security.

## Event Payload Structure
The attendance event payload contains comprehensive information about staff attendance, including identification, timing, location, and status. The structure is defined through the Attendance entity and DTOs, ensuring consistent data exchange between server and client.

**Attendance Event Payload Structure**
- **Staff ID**: Unique identifier for the staff member
- **Staff Name**: Full name of the staff member
- **Check-in Timestamp**: UTC timestamp when staff checked in
- **Check-out Timestamp**: UTC timestamp when staff checked out (nullable)
- **Check-in GPS Coordinates**: Latitude and longitude of check-in location
- **Check-out GPS Coordinates**: Latitude and longitude of check-out location (nullable)
- **Attendance Status**: Enum indicating presence status (present, late, early departure)
- **Venue ID**: Identifier of the venue where attendance was recorded
- **Shift ID**: Identifier of the associated work shift
- **Attendance Date**: Date of the attendance record

The payload structure is implemented in the `Attendance` entity and `AttendanceDto` classes, ensuring type safety and consistency across the system.

**Section sources**
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs#L7-L32)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs#L167-L186)

## Server-Side Event Processing
The `AttendanceController` handles check-in and check-out requests through dedicated endpoints, processing attendance records and determining attendance status based on shift schedules and timing.

The `/api/attendance/checkin` endpoint processes check-in requests by:
1. Validating staff existence and active status
2. Checking for duplicate check-ins on the same day
3. Retrieving the associated shift if provided
4. Determining attendance status (present or late) based on shift start time with a 15-minute grace period
5. Creating a new attendance record with check-in timestamp and GPS coordinates
6. Updating the staff's last known location

The `/api/attendance/checkout` endpoint processes check-out requests by:
1. Validating the existence of the attendance record
2. Ensuring the record hasn't already been checked out
3. Recording check-out timestamp and GPS coordinates
4. Updating attendance status to "early departure" if the staff checks out more than 15 minutes before shift end
5. Saving the updated record

**Section sources**
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L97-L237)

## Real-Time Event Broadcasting
The system implements real-time event broadcasting using SignalR, enabling instant notifications to subscribed clients when attendance events occur. The broadcasting mechanism ensures that attendance dashboards update in real-time without requiring manual refresh.

The event broadcasting workflow:
1. When a successful check-in occurs, the server creates an attendance record and broadcasts a "attendance.checked-in" event
2. When a successful check-out occurs, the server updates the attendance record and broadcasts a "attendance.checked-out" event
3. The events contain the complete attendance data, including staff information, timestamps, location data, and status
4. Subscribed clients receive the events and update their UI accordingly

The SignalR service is configured to maintain persistent connections with clients, ensuring reliable delivery of attendance events even during network fluctuations.

```mermaid
sequenceDiagram
participant Client as "Frontend Client"
participant API as "AttendanceController"
participant DB as "Database"
participant SignalR as "SignalR Hub"
Client->>API : POST /api/attendance/checkin
API->>DB : Validate staff and shift
DB-->>API : Staff and shift data
API->>API : Determine attendance status
API->>DB : Create attendance record
DB-->>API : Success
API->>SignalR : Broadcast "attendance.checked-in"
SignalR->>Client : Send event with attendance data
API-->>Client : Return success response
Note over Client,SignalR : Real-time update of attendance dashboard
```

**Diagram sources**
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L97-L184)
- [signalr.ts](file://frontend/src/services/signalr.ts#L4-L40)

**Section sources**
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L97-L184)
- [signalr.ts](file://frontend/src/services/signalr.ts#L4-L40)

## Frontend Event Subscription and UI Updates
The frontend implementation in `AttendanceTracking.tsx` subscribes to attendance events and updates the attendance dashboard in real-time, providing immediate visibility into staff check-in status and location data.

The client-side implementation:
1. Establishes a connection to the SignalR hub on component mount
2. Subscribes to "attendance.checked-in" and "attendance.checked-out" events
3. Updates the local attendance state when events are received
4. Refreshes the UI to reflect the latest attendance status
5. Displays staff status indicators with appropriate colors and icons based on attendance status

The attendance dashboard displays:
- Real-time statistics showing total, present, absent, and late staff members
- A table listing all attendance records with staff name, shift information, check-in/check-out times, location data, and status
- Status indicators using color-coded chips with appropriate icons (checkmark for present, clock for late, exit for early departure)
- Filter controls to view attendance by month and status

```mermaid
flowchart TD
A[Frontend Component Mount] --> B[Connect to SignalR Hub]
B --> C[Subscribe to attendance events]
C --> D[Load initial attendance data]
D --> E{Wait for events}
E --> F["attendance.checked-in"]
E --> G["attendance.checked-out"]
F --> H[Update local attendance state]
G --> H
H --> I[Refresh UI components]
I --> J[Update statistics and table]
J --> E
K[User Interaction] --> L[Apply filters]
L --> M[Reload filtered data]
M --> I
```

**Diagram sources**
- [AttendanceTracking.tsx](file://frontend/src/pages/Staff/AttendanceTracking.tsx#L29-L246)
- [signalr.ts](file://frontend/src/services/signalr.ts#L23-L32)

**Section sources**
- [AttendanceTracking.tsx](file://frontend/src/pages/Staff/AttendanceTracking.tsx#L29-L246)

## Race Condition Prevention
The system prevents race conditions during attendance record updates by implementing database-level constraints and transactional integrity. The design ensures that concurrent check-in attempts from the same staff member on the same day are properly handled.

Key race condition prevention mechanisms:
1. **Unique constraint validation**: Before creating a new attendance record, the system checks for existing check-ins on the same day for the same staff member
2. **Database transaction**: The entire check-in/check-out process is wrapped in a database transaction, ensuring atomicity
3. **Conflict detection**: If a duplicate check-in is detected, the system returns a 409 Conflict response
4. **State validation**: Check-out operations validate that the attendance record hasn't already been checked out

The implementation uses Entity Framework's async methods with proper await patterns to prevent race conditions in the application layer, while relying on database constraints for ultimate data integrity.

**Section sources**
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L111-L119)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L204-L205)

## Security Considerations
The attendance system implements several security measures to ensure data integrity and prevent fraudulent check-ins, particularly through GPS coordinate validation against venue geofencing boundaries.

Key security features:
1. **Geofencing validation**: Before accepting a check-in event, the system validates that the provided GPS coordinates are within the configured geofencing boundaries of the venue
2. **Location data storage**: Both check-in and check-out GPS coordinates are stored with the attendance record for audit purposes
3. **Staff status validation**: Only active staff members can perform check-in/check-out operations
4. **Data integrity**: All attendance records are linked to valid staff, venue, and shift entities

The geofencing validation ensures that staff must be physically present at the designated venue to check in, preventing remote or fraudulent attendance recording. The system could be extended to calculate the distance between the reported coordinates and the venue's official location, rejecting check-ins that exceed a configurable threshold.

**Section sources**
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L156-L157)
- [AttendanceController.cs](file://backend/CMS.API/Controllers/AttendanceController.cs#L211-L212)
- [Attendance.cs](file://backend/CMS.Core/Entities/Attendance.cs#L21-L25)

## Conclusion
The staff attendance event system provides a robust solution for real-time workforce management, enabling instant notifications and live dashboard updates for attendance tracking. The implementation covers the complete workflow from server-side processing to frontend visualization, with appropriate safeguards for data integrity and security. By leveraging SignalR for real-time communication, the system ensures that attendance information is always up-to-date across all connected clients, improving operational efficiency and management visibility.
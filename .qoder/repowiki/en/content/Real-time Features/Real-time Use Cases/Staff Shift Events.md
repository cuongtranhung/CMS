# Staff Shift Events

<cite>
**Referenced Files in This Document**   
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs)
- [ShiftCalendar.tsx](file://frontend/src/pages/Staff/ShiftCalendar.tsx)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs)
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Event Payload Structure](#event-payload-structure)
3. [Server-Side Event Broadcasting](#server-side-event-broadcasting)
4. [Client-Side Real-Time Updates](#client-side-real-time-updates)
5. [Message Ordering and Consistency](#message-ordering-and-consistency)
6. [Security Considerations](#security-considerations)

## Introduction
This document details the real-time event system for staff shift management, focusing on the `shift.assigned`, `shift.updated`, and `shift.deleted` events that enable instant schedule synchronization across all connected devices. The system ensures that when shifts are assigned, modified, or removed, all clients receive immediate updates through a robust event broadcasting mechanism. The implementation spans both server and client components, with the backend ShiftsController handling shift operations and event emission, while the frontend ShiftCalendar component listens for these events and refreshes the display accordingly.

**Section sources**
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L9-L430)
- [ShiftCalendar.tsx](file://frontend/src/pages/Staff/ShiftCalendar.tsx#L35-L387)

## Event Payload Structure
The real-time shift events contain comprehensive information about the shift, enabling clients to accurately update their views. Each event payload includes the following fields:

- **shiftId**: Unique identifier for the shift
- **staffId**: Identifier for the assigned staff member
- **shiftDate**: Date of the shift
- **startTime**: Start time of the shift
- **endTime**: End time of the shift
- **venue**: Venue where the shift takes place
- **assignmentStatus**: Current status of the shift assignment

The payload structure is consistent across all shift events (`shift.assigned`, `shift.updated`, `shift.deleted`), ensuring predictable handling on the client side. The data types and formats follow the Shift entity definition in the core domain model.

```mermaid
classDiagram
class ShiftEvent {
+string eventType
+Guid shiftId
+Guid? staffId
+DateTime shiftDate
+TimeSpan startTime
+TimeSpan endTime
+Guid venueId
+string assignmentStatus
}
class Shift {
+Guid Id
+Guid TenantId
+Guid VenueId
+Guid? StaffId
+DateTime ShiftDate
+ShiftType ShiftType
+TimeSpan StartTime
+TimeSpan EndTime
+string? Notes
}
ShiftEvent --> Shift : "contains"
```

**Diagram sources**
- [Shift.cs](file://backend/CMS.Core/Entities/Shift.cs#L7-L23)
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs#L109-L126)

**Section sources**
- [StaffDTOs.cs](file://backend/CMS.API/DTOs/StaffDTOs.cs#L109-L126)

## Server-Side Event Broadcasting
The ShiftsController broadcasts real-time events when staff are assigned to shifts via the POST /api/shifts/{id}/assign endpoint or when shifts are modified. The event broadcasting mechanism is integrated into the shift assignment and update workflows, ensuring that events are emitted immediately after successful database operations.

When a shift is assigned to staff, the AssignStaffToShift method in ShiftsController processes the request, validates the assignment (checking staff existence and schedule conflicts), updates the shift record, and then broadcasts the `shift.assigned` event. Similarly, when shifts are updated or deleted, the corresponding `shift.updated` and `shift.deleted` events are broadcast.

The broadcasting mechanism ensures atomicity by coupling event emission with database transaction completion, preventing inconsistent states between the database and event stream.

```mermaid
sequenceDiagram
participant Client as "Client"
participant Controller as "ShiftsController"
participant DB as "Database"
participant EventBus as "Event Bus"
Client->>Controller : POST /api/shifts/{id}/assign
Controller->>Controller : Validate assignment
Controller->>DB : Update shift with staffId
DB-->>Controller : Success
Controller->>EventBus : Broadcast shift.assigned event
EventBus-->>Controller : Event sent
Controller-->>Client : 200 OK
```

**Diagram sources**
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L318-L360)

**Section sources**
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L318-L360)

## Client-Side Real-Time Updates
The ShiftCalendar component in the frontend listens for shift events and updates the shift schedule view across all connected devices instantly. The component establishes a real-time connection to receive events and implements a refresh mechanism that maintains consistency across views.

When a shift event is received, the calendar updates its internal state and re-renders the affected time slots. The update process preserves the current view state (such as the displayed week) while incorporating the new shift information. This ensures a seamless user experience without disruptive page reloads.

The client-side implementation uses the shiftService to fetch initial data and maintain synchronization with the server state, providing a fallback mechanism in case of connectivity issues.

```mermaid
flowchart TD
A["Connect to Event Stream"] --> B["Receive shift.assigned event"]
B --> C["Update local shifts state"]
C --> D["Find affected day in calendar"]
D --> E["Re-render time slot"]
E --> F["Update staff assignment display"]
F --> G["Maintain view consistency"]
H["Receive shift.updated event"] --> C
I["Receive shift.deleted event"] --> C
```

**Diagram sources**
- [ShiftCalendar.tsx](file://frontend/src/pages/Staff/ShiftCalendar.tsx#L35-L387)

**Section sources**
- [ShiftCalendar.tsx](file://frontend/src/pages/Staff/ShiftCalendar.tsx#L35-L387)

## Message Ordering and Consistency
The system ensures message ordering by processing shift operations sequentially and broadcasting events in the same order as the operations are committed to the database. This sequential processing prevents race conditions and maintains data consistency across all clients.

Each shift operation follows a strict sequence:
1. Receive and validate the request
2. Acquire necessary locks
3. Update the database transactionally
4. Broadcast the corresponding event
5. Return response to client

This ordered processing ensures that clients receive events in the same sequence as the operations occurred, preventing scenarios where an update event might be processed before an assignment event for the same shift.

The system also implements conflict detection to prevent invalid state transitions, such as assigning a staff member to multiple shifts at the same time.

```mermaid
sequenceDiagram
participant ClientA
participant ClientB
participant Server
ClientA->>Server : Assign staff to shift
Server->>Server : Process assignment
Server->>Server : Broadcast shift.assigned
ClientB->>Server : Update same shift
Server->>Server : Wait for completion
Server->>Server : Process update
Server->>Server : Broadcast shift.updated
Server-->>ClientA : Assignment complete
Server-->>ClientB : Update complete
```

**Diagram sources**
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L339-L345)

**Section sources**
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L339-L345)

## Security Considerations
The shift assignment system implements security checks to verify that managers have appropriate permissions for the venue before allowing shift assignments. When processing a shift assignment request, the system validates that the requesting user has the necessary role and venue access rights.

The security model follows a least-privilege approach, where users can only assign shifts for venues they are authorized to manage. This is enforced through role-based access control (RBAC) checks that are performed before any shift modification is allowed.

Additionally, the system validates that the staff member being assigned exists and is active, and checks for scheduling conflicts to prevent double-booking of staff members.

```mermaid
flowchart TD
A["Receive shift assignment request"] --> B["Authenticate user"]
B --> C["Check user role and permissions"]
C --> D{"Has venue permission?"}
D --> |Yes| E["Validate staff existence"]
D --> |No| F["Reject with 403 Forbidden"]
E --> G{"Staff available at time?"}
G --> |Yes| H["Update shift and broadcast event"]
G --> |No| I["Reject with 409 Conflict"]
```

**Diagram sources**
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L332-L337)

**Section sources**
- [ShiftsController.cs](file://backend/CMS.API/Controllers/ShiftsController.cs#L332-L337)
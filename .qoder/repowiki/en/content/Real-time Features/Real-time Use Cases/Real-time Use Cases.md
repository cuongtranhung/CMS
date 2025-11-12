# Real-time Use Cases

<cite>
**Referenced Files in This Document**   
- [Program.cs](file://backend/CMS.API/Program.cs)
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [vite-env.d.ts](file://frontend/src/vite-env.d.ts)
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx)
- [ICourtRepository.cs](file://backend/CMS.Core/Interfaces/ICourtRepository.cs)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [staffService.ts](file://frontend/src/services/staffService.ts)
- [StaffEnums.cs](file://backend/CMS.Core/Enums/StaffEnums.cs)
- [time_off_requests.sql](file://migrations/004_add_remaining_30_tables.sql)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [CourtStatusChanged Event](#courtstatuschanged-event)
3. [BookingCreated Event](#bookingcreated-event)
4. [Staff-Related Events](#staff-related-events)
5. [Tournament Score Update Events](#tournament-score-update-events)
6. [Event Broadcasting Architecture](#event-broadcasting-architecture)
7. [Race Conditions and Message Ordering](#race-conditions-and-message-ordering)
8. [Security Considerations](#security-considerations)

## Introduction
This document details the real-time use cases implemented in the CMS system using SignalR for bidirectional communication between server and clients. The system leverages real-time events to provide immediate updates across devices for court availability, booking changes, staff operations, and tournament scoring. These events enable live UI refreshes without requiring manual page reloads or polling, significantly improving user experience and operational efficiency.

## CourtStatusChanged Event

The `CourtStatusChanged` event broadcasts updates when a court's availability status changes, enabling live refreshes in booking interfaces. This event is critical for preventing double bookings and ensuring all users see accurate court availability.

```mermaid
sequenceDiagram
participant Server as Server
participant Hub as CourtStatusHub
participant Client as Client
participant UI as Booking UI
Server->>Hub : UpdateCourtStatus(courtId, status)
Hub->>Hub : Broadcast "CourtStatusChanged"
Hub->>Client : Send event with payload
Client->>UI : Update court display
UI-->>Client : Visual refresh
```

**Event Name**: `CourtStatusChanged`  
**Server-Side Trigger**: When court status is updated via `ICourtRepository.UpdateCourtStatusAsync`  
**Payload Structure**:
```json
{
  "courtId": "uuid",
  "venueId": "uuid",
  "status": "available|occupied|maintenance|reserved",
  "timestamp": "datetime"
}
```

Client-side listeners in the `CourtStatus.tsx` component subscribe to this event to update the visual representation of courts in real time. The frontend uses the `signalRService` to connect to the hub and handle the event.

**Section sources**
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx)
- [ICourtRepository.cs](file://backend/CMS.Core/Interfaces/ICourtRepository.cs)

## BookingCreated Event

The `BookingCreated` event triggers when a new booking is successfully created, prompting immediate calendar updates across all connected devices. This ensures consistency in scheduling views and prevents conflicts.

```mermaid
sequenceDiagram
participant Client as Client
participant API as Booking API
participant Hub as SignalR Hub
participant Calendar as Calendar UI
Client->>API : Create booking request
API->>API : Validate and persist booking
API->>Hub : Invoke "BookingCreated"
Hub->>Hub : Broadcast to all clients
Hub->>Calendar : Send event with booking data
Calendar->>Calendar : Update calendar view
```

**Event Name**: `BookingCreated`  
**Server-Side Trigger**: After successful booking creation in `BookingsController`  
**Payload Structure**:
```json
{
  "bookingId": "uuid",
  "courtId": "uuid",
  "userId": "uuid",
  "startTime": "datetime",
  "endTime": "datetime",
  "status": "pending|confirmed",
  "customerName": "string",
  "durationMinutes": "number"
}
```

The frontend booking calendar components automatically refresh their views when this event is received, ensuring all users see the latest bookings without manual refresh.

**Section sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [RecurringBookingForm.tsx](file://frontend/src/pages/Bookings/RecurringBookingForm.tsx)

## Staff-Related Events

The system implements several real-time events for staff management operations, providing instant notifications for workforce coordination.

### attendance.checked-in Event
Broadcasts when a staff member checks in, updating attendance records in real time.

**Payload**:
```json
{
  "staffId": "uuid",
  "shiftId": "uuid",
  "checkInTime": "datetime",
  "location": {
    "latitude": "number",
    "longitude": "number"
  }
}
```

### shift.assigned Event
Notifies when a shift is assigned to a staff member.

**Payload**:
```json
{
  "shiftId": "uuid",
  "staffId": "uuid",
  "venueId": "uuid",
  "startTime": "datetime",
  "endTime": "datetime",
  "type": "Morning|Afternoon|Evening|Night"
}
```

### time-off.requested Event
Triggers when a staff member submits a time-off request.

**Payload**:
```json
{
  "requestId": "uuid",
  "staffId": "uuid",
  "type": "vacation|sick|personal|unpaid",
  "startDate": "date",
  "endDate": "date",
  "reason": "string"
}
```

### time-off.approved Event
Broadcasts when a time-off request is approved by management.

**Payload**:
```json
{
  "requestId": "uuid",
  "approvedBy": "uuid",
  "approvedAt": "datetime",
  "balanceBefore": "number",
  "balanceAfter": "number"
}
```

These events are handled by the staff management interface, which updates shift schedules and attendance tracking components in real time.

```mermaid
flowchart TD
A[Staff Action] --> B{Event Type}
B --> |Check-in| C[attendance.checked-in]
B --> |Shift Assignment| D[shift.assigned]
B --> |Time-off Request| E[time-off.requested]
B --> |Approval| F[time-off.approved]
C --> G[Update Attendance UI]
D --> H[Update Shift Calendar]
E --> I[Show Pending Requests]
F --> J[Update Time-off Balance]
```

**Diagram sources**
- [staffService.ts](file://frontend/src/services/staffService.ts)
- [StaffEnums.cs](file://backend/CMS.Core/Enums/StaffEnums.cs)
- [time_off_requests.sql](file://migrations/004_add_remaining_30_tables.sql)

**Section sources**
- [staffService.ts](file://frontend/src/services/staffService.ts)
- [StaffEnums.cs](file://backend/CMS.Core/Enums/StaffEnums.cs)

## Tournament Score Update Events

The tournament management system uses real-time events to enable live scoring experiences, allowing spectators and organizers to follow matches as they happen.

```mermaid
sequenceDiagram
participant Scorekeeper as Scorekeeper
participant API as Tournament API
participant Hub as SignalR Hub
participant Display as Live Score Display
Scorekeeper->>API : Submit score update
API->>API : Validate score
API->>Hub : Invoke "ScoreUpdated"
Hub->>Hub : Broadcast to all clients
Hub->>Display : Send updated score
Display->>Display : Refresh score display
```

**Event Name**: `ScoreUpdated`  
**Server-Side Trigger**: When scores are updated in `TournamentsController`  
**Payload Structure**:
```json
{
  "matchId": "uuid",
  "tournamentId": "uuid",
  "participant1Score": "number",
  "participant2Score": "number",
  "currentSet": "number",
  "gameStatus": "in-progress|completed",
  "lastUpdated": "datetime"
}
```

The `LiveScoring.tsx` component serves as both the input interface for scorekeepers and the display for live updates, creating a seamless real-time experience.

**Section sources**
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx)

## Event Broadcasting Architecture

The system uses SignalR for real-time communication between server and clients, with a hub-based architecture for event broadcasting.

```mermaid
graph TB
subgraph Backend
A[API Controllers]
B[SignalR Hub]
C[Business Logic]
end
subgraph Frontend
D[Client Applications]
E[UI Components]
end
A --> B
C --> B
B --> D
D --> E
style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style C fill:#f9f,stroke:#333
style D fill:#9ff,stroke:#333
style E fill:#9f9,stroke:#333
```

The SignalR service is configured in `Program.cs` with CORS policies allowing connections from the frontend. The client-side `signalRService` manages the connection lifecycle, including automatic reconnection.

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [vite-env.d.ts](file://frontend/src/vite-env.d.ts)

## Race Conditions and Message Ordering

The system addresses race conditions and message ordering through several strategies:

1. **Sequential Processing**: Booking and court status updates are processed sequentially within database transactions to prevent conflicts.

2. **Timestamp Ordering**: Events include timestamps to ensure proper ordering when multiple updates occur rapidly.

3. **Idempotent Operations**: Event handlers are designed to be idempotent, allowing safe reprocessing if needed.

4. **Optimistic Concurrency**: The system uses optimistic concurrency control with row versioning to detect and resolve conflicts.

5. **Queueing Mechanism**: High-frequency events are queued and processed in order to maintain consistency.

For court availability updates, the system implements a locking mechanism during booking creation to prevent double-booking scenarios. The `UpdateCourtStatusAsync` method ensures atomic updates to court status.

**Section sources**
- [ICourtRepository.cs](file://backend/CMS.Core/Interfaces/ICourtRepository.cs)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)

## Security Considerations

The real-time event system implements several security measures:

1. **Authentication**: All SignalR connections require authenticated users with valid JWT tokens.

2. **Authorization**: Event broadcasting respects user roles and permissions - users only receive events for venues and courts they have access to.

3. **Data Filtering**: Sensitive information is filtered from event payloads based on recipient roles.

4. **CORS Protection**: Strict CORS policies limit connections to authorized origins.

5. **Input Validation**: All event data is validated before broadcasting.

6. **Rate Limiting**: The system implements rate limiting to prevent abuse of real-time features.

The SignalR hub endpoints are protected by the `[Authorize]` attribute, ensuring only authenticated users can connect. The system also implements connection validation to verify user permissions upon connection.

```mermaid
flowchart TD
A[Client Connect] --> B[Authentication]
B --> C{Valid Credentials?}
C --> |No| D[Reject Connection]
C --> |Yes| E[Authorization Check]
E --> F{Has Permissions?}
F --> |No| G[Reject Connection]
F --> |Yes| H[Establish Connection]
H --> I[Subscribe to Events]
I --> J[Receive Filtered Events]
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [signalr.ts](file://frontend/src/services/signalr.ts)

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [signalr.ts](file://frontend/src/services/signalr.ts)
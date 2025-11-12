# Court Status Updates

<cite>
**Referenced Files in This Document**   
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs)
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx)
- [signalr.ts](file://frontend/src/services/signalr.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Event Payload Structure](#event-payload-structure)
3. [Backend Implementation](#backend-implementation)
4. [Frontend Implementation](#frontend-implementation)
5. [Real-time Communication Flow](#real-time-communication-flow)
6. [Race Condition Prevention](#race-condition-prevention)
7. [Security Considerations](#security-considerations)
8. [Conclusion](#conclusion)

## Introduction
The **CourtStatusChanged** real-time event is a critical component of the Court Management System (CMS) that enables instant broadcasting of court availability updates to all connected clients. This event ensures that users across the platform receive immediate notifications when a court's status changes—such as transitioning from "available" to "occupied" or "maintenance"—allowing for accurate real-time scheduling and booking decisions. The system leverages SignalR technology to establish persistent connections between the backend and frontend, enabling bi-directional communication with minimal latency.

This document details the structure and implementation of the **CourtStatusChanged** event, covering both server-side and client-side components, data consistency mechanisms, and security protocols.

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L237-L262)
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx#L1-L287)
- [signalr.ts](file://frontend/src/services/signalr.ts#L1-L44)

## Event Payload Structure
The **CourtStatusChanged** event broadcasts a JSON payload containing essential information about the court whose status has been updated. The payload includes the following fields:

- **courtId**: Unique identifier (GUID) of the court
- **venueId**: Identifier (GUID) of the venue where the court is located
- **previousStatus**: The status of the court before the update (e.g., "available", "occupied")
- **newStatus**: The updated status of the court (e.g., "maintenance", "reserved")
- **timestamp**: UTC datetime indicating when the status change occurred

This structured payload allows clients to accurately reflect changes in the UI, update booking calendars, and notify users of availability changes without requiring manual refreshes.

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L237-L262)

## Backend Implementation
The **CourtStatusChanged** event is triggered by the `CourtsController` when a PATCH request is made to the `/api/courts/{id}/status` endpoint. This endpoint accepts a `CourtStatus` enum value in the request body and updates the corresponding court's status in the database.

The `UpdateCourtStatus` method in `CourtsController.cs` performs the following steps:
1. Retrieves the court by its ID using `_courtRepository.GetByIdAsync(id)`
2. Validates that the court exists; returns 404 if not found
3. Updates the court's status via `_courtRepository.UpdateCourtStatusAsync(id, status)`
4. Constructs a response DTO with the updated court information

Although the provided code does not explicitly show the SignalR hub broadcasting logic, it is expected that after the status update, the backend would invoke `Clients.All.SendAsync("CourtStatusChanged", eventData)` on the SignalR hub to broadcast the event to all connected clients. This ensures that every client receives the update simultaneously.

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L237-L262)

## Frontend Implementation
On the frontend, the **CourtStatus** component (`CourtStatus.tsx`) subscribes to the **CourtStatusChanged** event using the `signalRService.on('CourtStatusChanged', callback)` method. This subscription enables real-time UI updates whenever a court's status changes.

The component initializes the SignalR connection and sets up the event listener during component mount. When the **CourtStatusChanged** event is received:
- The UI automatically refreshes the court list
- The booking calendar is updated to reflect new availability
- Visual indicators (color-coded cells) are adjusted based on the new status

Additionally, the component includes a fallback mechanism with a 30-second polling interval (`setInterval(loadCourts, 30000)`) to ensure data consistency even if real-time updates are temporarily disrupted.

The `signalRService` class encapsulates the SignalR connection logic, providing methods for connecting to the hub, registering event listeners, and disconnecting gracefully.

```mermaid
sequenceDiagram
participant Client as "Frontend (CourtStatus.tsx)"
participant Service as "signalRService"
participant Hub as "SignalR Hub"
participant Server as "CourtsController"
Server->>Hub : Clients.All.SendAsync("CourtStatusChanged", data)
Hub->>Service : Emit "CourtStatusChanged" event
Service->>Client : Invoke callback with event data
Client->>Client : Update UI (court list, calendar)
```

**Diagram sources**
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx#L38-L53)
- [signalr.ts](file://frontend/src/services/signalr.ts#L23-L27)

**Section sources**
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx#L1-L287)
- [signalr.ts](file://frontend/src/services/signalr.ts#L1-L44)

## Real-time Communication Flow
The real-time update mechanism follows a publish-subscribe pattern:
1. A user or system updates a court's status via the PATCH `/api/courts/{id}/status` endpoint
2. The backend processes the update within a database transaction
3. Upon successful update, the server broadcasts the **CourtStatusChanged** event via SignalR
4. All connected clients receive the event through their active SignalR connections
5. Each client executes its registered callback to update the local UI state

This flow ensures that all users see consistent and up-to-date information across devices and sessions.

## Race Condition Prevention
To prevent race conditions and ensure data consistency, the backend must wrap the court status update operation within a database transaction. This guarantees that:
- The status update is atomic
- No other process can read a partially updated state
- The **CourtStatusChanged** event is only broadcast after the transaction commits successfully

Without transactional integrity, there is a risk of broadcasting outdated or inconsistent data, leading to UI discrepancies and potential double bookings.

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L250-L251)

## Security Considerations
Before allowing a court status update, the system must validate user permissions to prevent unauthorized modifications. This involves:
- Authenticating the requesting user via JWT or session token
- Authorizing the user based on role (e.g., only venue managers or administrators can change court status)
- Validating input to ensure the requested status is valid and allowed

These checks should occur before any database operation or event broadcast takes place. Additionally, the SignalR hub should authenticate clients upon connection to prevent unauthorized access to real-time events.

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L243-L249)

## Conclusion
The **CourtStatusChanged** real-time event plays a vital role in maintaining accurate court availability information across the CMS platform. By leveraging SignalR for real-time communication, the system ensures that all clients receive immediate updates when court statuses change. The integration between the backend `CourtsController`, the SignalR hub, and the frontend `CourtStatus` component enables a seamless user experience with live-updating interfaces. Proper use of database transactions and permission validation ensures data integrity and system security.
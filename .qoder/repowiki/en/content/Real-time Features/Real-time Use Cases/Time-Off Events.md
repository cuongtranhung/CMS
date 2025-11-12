# Time-Off Events

<cite>
**Referenced Files in This Document**   
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs)
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs)
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx)
- [signalr.ts](file://frontend/src/services/signalr.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Event Payload Structure](#event-payload-structure)
3. [Server-Side Event Triggering](#server-side-event-triggering)
4. [Frontend Real-Time Updates](#frontend-real-time-updates)
5. [Client-Server Communication Flow](#client-server-communication-flow)
6. [Race Condition Prevention](#race-condition-prevention)
7. [Security Considerations](#security-considerations)

## Introduction
The time-off request system implements real-time event broadcasting for leave management operations, enabling instant notifications and dashboard updates without manual refresh. This document details the implementation of `time-off.requested` and `time-off.approved` events that are triggered when staff submit time-off requests or when managers approve/reject them. The system uses SignalR for real-time communication between server and client, ensuring that all stakeholders receive immediate updates about leave request status changes. The events maintain data consistency through database transactions and enforce authorization rules to prevent unauthorized access to time-off operations.

## Event Payload Structure
The time-off events follow a standardized payload structure containing essential information for leave management. The payload includes the request ID, staff ID, leave type, start date, end date, reason, and approval status. This structure ensures that both server and client components have access to all necessary information for processing and displaying time-off requests.

**Section sources**
- [TimeOff.cs](file://backend/CMS.Core/Entities/TimeOff.cs#L1-L29)
- [TimeOffDto](file://backend/CMS.API/DTOs/StaffDTOs.cs#L211-L259)
- [TimeOffRequest](file://frontend/src/services/staffService.ts#L110-L122)

## Server-Side Event Triggering
The TimeOffController triggers real-time events when new time-off requests are submitted or when managers approve/reject existing requests. When a staff member submits a new request via the `CreateTimeOffRequest` endpoint, the system validates the request, checks for date overlaps, and creates a new time-off record with a "pending" status. Upon successful creation, a `time-off.requested` event is broadcast to notify relevant parties. Similarly, when a manager approves a request through the `ApproveTimeOff` endpoint, the system updates the request status to "approved" and broadcasts a `time-off.approved` event. The controller ensures data integrity by performing these operations within database transactions.

```mermaid
sequenceDiagram
participant Client as "Frontend Client"
participant Controller as "TimeOffController"
participant Service as "ApplicationDbContext"
participant SignalR as "SignalR Hub"
Client->>Controller : POST /api/v1/time-off
Controller->>Service : Validate staff existence
Service-->>Controller : Staff found
Controller->>Service : Check date overlap
Service-->>Controller : No overlap
Controller->>Service : Create TimeOff entity
Service->>Service : Begin transaction
Service->>Service : Save changes
Service-->>Controller : Success
Controller->>SignalR : Broadcast "time-off.requested"
SignalR-->>Controller : Event sent
Controller-->>Client : 200 OK
Client->>Controller : POST /api/v1/time-off/{id}/approve
Controller->>Service : Find time-off request
Service-->>Controller : Request found
Controller->>Service : Validate pending status
Controller->>Service : Update status to approved
Service->>Service : Begin transaction
Service->>Service : Save changes
Service-->>Controller : Success
Controller->>SignalR : Broadcast "time-off.approved"
SignalR-->>Controller : Event sent
Controller-->>Client : 200 OK
```

**Diagram sources**
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L94-L148)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L160-L188)

**Section sources**
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L94-L148)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L160-L188)

## Frontend Real-Time Updates
The TimeOffManagement component in the frontend subscribes to real-time events and updates the time-off request dashboard without requiring manual refresh. The component uses the SignalR service to establish a connection with the server and listens for `time-off.requested` and `time-off.approved` events. When a new event is received, the dashboard automatically refreshes to display the updated request status. The UI shows pending requests with action buttons for approval or rejection, and uses color-coded chips to indicate different leave types. Managers receive immediate notifications about new pending requests, enabling timely processing of leave applications.

```mermaid
flowchart TD
A[Frontend Load] --> B[Initialize SignalR Connection]
B --> C[Subscribe to time-off Events]
C --> D[Load Pending Requests]
D --> E[Display Request Dashboard]
F[New time-off.requested Event] --> G[Update Dashboard]
G --> H[Show Notification to Managers]
I[User Clicks Approve/Reject] --> J[Open Confirmation Dialog]
J --> K[Submit Decision to Server]
K --> L[Receive time-off.approved Event]
L --> M[Update Request Status in UI]
style F fill:#f9f,stroke:#333
style L fill:#f9f,stroke:#333
```

**Diagram sources**
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx#L27-L171)
- [signalr.ts](file://frontend/src/services/signalr.ts#L4-L40)

**Section sources**
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx#L27-L171)

## Client-Server Communication Flow
The real-time communication between client and server is facilitated by SignalR, which establishes a persistent connection for bidirectional messaging. When the TimeOffManagement component mounts, it initializes the SignalR connection and subscribes to relevant events. The server broadcasts events to all connected clients when time-off requests are created or updated. The client-side event handlers process these events and trigger UI updates accordingly. This push-based architecture eliminates the need for polling and ensures that all users see consistent data across devices.

```mermaid
sequenceDiagram
participant Browser as "Browser"
participant React as "React Component"
participant SignalRClient as "SignalR Client"
participant SignalRServer as "SignalR Hub"
participant API as "TimeOffController"
participant Database as "Database"
Browser->>React : Page loads
React->>SignalRClient : Initialize connection
SignalRClient->>SignalRServer : Connect to hub
SignalRServer-->>SignalRClient : Connection established
SignalRClient-->>React : Ready
React->>API : GET /time-off?status=pending
API->>Database : Query pending requests
Database-->>API : Return data
API-->>React : Response with requests
React->>React : Render dashboard
React->>API : POST /time-off/approve/{id}
API->>Database : Begin transaction
Database->>Database : Update request status
Database-->>API : Commit transaction
API->>SignalRServer : Broadcast time-off.approved
SignalRServer->>SignalRClient : Send event
SignalRClient->>React : Invoke event handler
React->>React : Refresh dashboard
```

**Diagram sources**
- [TimeOffManagement.tsx](file://frontend/src/pages/Staff/TimeOffManagement.tsx#L35-L46)
- [signalr.ts](file://frontend/src/services/signalr.ts#L8-L17)

## Race Condition Prevention
The system prevents race conditions by using database transactions to ensure request state consistency before broadcasting events. When processing time-off requests, the system wraps the database operations in a transaction that ensures atomicity. For request creation, the system checks for overlapping dates and validates staff existence within the same transaction that creates the new record. For approval operations, the system verifies that the request is still in "pending" status before updating it. This approach prevents scenarios where multiple managers might approve the same request simultaneously or where a request might be approved after being canceled. The transaction ensures that the event is only broadcast if the database operation completes successfully, maintaining data integrity across the system.

**Section sources**
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L145-L147)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L187-L188)

## Security Considerations
The time-off request system implements several security measures to ensure that only authorized personnel can approve requests for their team members. The system validates that the approver exists in the staff database and is active before processing any approval. Each approval request requires the approver's ID, which is verified against the database. The system also checks that only requests with "pending" status can be approved or rejected, preventing modification of already processed requests. Additionally, the API endpoints are protected by authentication and authorization mechanisms that verify the user's role and permissions before allowing access to time-off operations. These security measures prevent unauthorized access and ensure that the leave management process follows proper organizational protocols.

**Section sources**
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L176-L181)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L217-L222)
- [TimeOffController.cs](file://backend/CMS.API/Controllers/TimeOffController.cs#L172-L174)
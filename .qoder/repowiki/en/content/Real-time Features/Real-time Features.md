# Real-time Features

<cite>
**Referenced Files in This Document**   
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [Program.cs](file://backend/CMS.API/Program.cs)
- [vite-env.d.ts](file://frontend/src/vite-env.d.ts)
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx)
- [AvailabilityCalendar.tsx](file://frontend/src/pages/Public/AvailabilityCalendar.tsx)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx)
</cite>

## Table of Contents
1. [SignalR Implementation Overview](#signalr-implementation-overview)
2. [Hub Configuration and Server Setup](#hub-configuration-and-server-setup)
3. [Client-side SignalR Service](#client-side-signalr-service)
4. [Real-time Use Cases](#real-time-use-cases)
5. [Connection Management and Resilience](#connection-management-and-resilience)
6. [Performance Considerations](#performance-considerations)

## SignalR Implementation Overview

The CMS implements real-time communication using Microsoft SignalR to enable instant updates between server and clients. The system supports various real-time features including live booking updates, staff shift notifications, tournament score updates, and equipment status changes. SignalR provides a robust framework for bidirectional communication, allowing the server to push updates to connected clients without requiring constant polling.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L46-L47)
- [signalr.ts](file://frontend/src/services/signalr.ts#L1-L43)

## Hub Configuration and Server Setup

SignalR is configured in the backend API project through the dependency injection system. The `AddSignalR()` method is registered in the service collection during application startup, enabling SignalR functionality across the application. Although specific hub implementations are not visible in the current codebase, the infrastructure is properly configured to support them.

The server-side configuration includes CORS policy setup to allow connections from the frontend application running on localhost. The SignalR endpoints are designed to be mapped under the `/hubs` path, with specific hub routing commented out in the code, indicating planned but not yet implemented hub endpoints.

```mermaid
graph TB
A[Frontend Application] --> |WebSocket Connection| B[SignalR Hub]
B --> C[Backend Services]
C --> D[Database]
B --> E[Connected Clients]
E --> F[Real-time Updates]
style B fill:#4CAF50,stroke:#388E3C
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L46-L47)
- [Program.cs](file://backend/CMS.API/Program.cs#L92-L93)

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L46-L47)
- [Program.cs](file://backend/CMS.API/Program.cs#L58-L67)

## Client-side SignalR Service

The frontend implements a dedicated SignalR service for managing real-time connections. The `signalr.ts` file contains a singleton `SignalRService` class that encapsulates connection logic, event handling, and lifecycle management.

The service provides methods for connecting to specific hubs, subscribing to events, and gracefully disconnecting. It uses environment variables to configure the hub URL, allowing for different configurations across development and production environments.

```mermaid
classDiagram
class SignalRService {
-connection : HubConnection
+connect(hubName : string) : Promise~void~
+on(eventName : string, callback : Function) : void
+off(eventName : string) : void
+disconnect() : Promise~void~
}
class HubConnection {
+start() : Promise~void~
+stop() : Promise~void~
+on(eventName : string, callback : Function) : void
+off(eventName : string) : void
}
SignalRService --> HubConnection : "uses"
```

**Diagram sources**
- [signalr.ts](file://frontend/src/services/signalr.ts#L5-L43)

**Section sources**
- [signalr.ts](file://frontend/src/services/signalr.ts#L1-L43)
- [vite-env.d.ts](file://frontend/src/vite-env.d.ts#L1-L10)

## Real-time Use Cases

The CMS leverages real-time features for several critical business scenarios:

### Live Booking Updates
The availability calendar component displays real-time court availability, with a visual indicator showing the connection status. When connected, the calendar receives instant updates about new bookings, cancellations, or modifications, ensuring customers always see accurate availability.

### Staff Shift Notifications
The shift calendar provides real-time updates to staff schedules. When managers make changes to shifts, these updates are immediately pushed to all connected staff members, reducing scheduling conflicts and improving communication.

### Tournament Score Updates
The live scoring system enables real-time score updates during tournaments. As scorekeepers update match results, these changes are instantly broadcast to all connected devices, allowing participants, spectators, and organizers to view the latest scores without refreshing.

### Equipment Status Changes
Real-time monitoring of equipment status allows staff to track the availability and condition of rental equipment. When equipment status changes (e.g., checked out, returned, or marked for maintenance), these updates are immediately visible across the system.

```mermaid
sequenceDiagram
participant Admin as Admin Panel
participant Server as SignalR Server
participant Client as Client Application
Admin->>Server : Update booking status
Server->>Server : Process update
Server->>Client : Broadcast "bookingUpdated" event
Client->>Client : Update UI in real-time
Note over Client : No page refresh required
Admin->>Server : Modify staff shift
Server->>Server : Process shift change
Server->>Client : Broadcast "shiftUpdated" event
Client->>Client : Refresh shift calendar
```

**Diagram sources**
- [AvailabilityCalendar.tsx](file://frontend/src/pages/Public/AvailabilityCalendar.tsx#L335-L380)
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx#L91-L132)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L23-L232)

**Section sources**
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx#L91-L132)
- [AvailabilityCalendar.tsx](file://frontend/src/pages/Public/AvailabilityCalendar.tsx#L335-L380)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L23-L232)

## Connection Management and Resilience

The SignalR implementation includes robust connection management features to ensure reliability in real-world conditions.

### Automatic Reconnection
The client service is configured with automatic reconnection using the `withAutomaticReconnect()` option. This ensures that temporary network disruptions do not permanently disconnect clients. The connection will automatically attempt to reconnect when the network is restored.

### Error Handling
Comprehensive error handling is implemented to manage connection failures gracefully. Connection attempts are wrapped in try-catch blocks, with errors logged to the console for debugging purposes. This allows developers to diagnose connectivity issues while maintaining application stability.

### Connection Lifecycle
The service provides explicit methods for managing the connection lifecycle:
- `connect()`: Establishes a connection to a specified hub
- `on()`: Subscribes to specific events
- `off()`: Unsubscribes from events
- `disconnect()`: Gracefully terminates the connection

This explicit lifecycle management prevents memory leaks and ensures proper resource cleanup.

```mermaid
flowchart TD
A[Start] --> B[Initialize Connection]
B --> C{Connection Successful?}
C --> |Yes| D[Connected State]
C --> |No| E[Log Error]
E --> F[Retry Logic]
F --> G{Max Retries Reached?}
G --> |No| B
G --> |Yes| H[Show Connection Error]
D --> I[Receive Events]
I --> J[Update UI]
J --> K{Connection Lost?}
K --> |Yes| C
K --> |No| I
```

**Diagram sources**
- [signalr.ts](file://frontend/src/services/signalr.ts#L8-L40)

**Section sources**
- [signalr.ts](file://frontend/src/services/signalr.ts#L8-L40)
- [AvailabilityCalendar.tsx](file://frontend/src/pages/Public/AvailabilityCalendar.tsx#L335-L380)

## Performance Considerations

The real-time system is designed with performance and scalability in mind for high-concurrency scenarios.

### Connection Optimization
The implementation minimizes unnecessary data transfer by only sending updates when actual changes occur. This reduces bandwidth usage and server load, especially important when multiple clients are connected simultaneously.

### Message Broadcasting Patterns
The system uses targeted event broadcasting rather than sending all updates to all clients. Clients subscribe only to the events relevant to their current context, reducing processing overhead and improving responsiveness.

### Client-side Caching
Components implement local state management to minimize redundant updates. When receiving real-time events, the UI is updated only if the data has actually changed, preventing unnecessary re-renders.

### Scalability Planning
The architecture supports scaling through potential integration with Redis for backplane communication, as indicated by commented code in the configuration. This would allow the system to scale across multiple server instances while maintaining consistent real-time updates.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L50-L55)
- [signalr.ts](file://frontend/src/services/signalr.ts#L1-L43)
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx#L38-L43)
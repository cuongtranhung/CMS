# Architecture and Implementation

<cite>
**Referenced Files in This Document**   
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [vite-env.d.ts](file://frontend/src/vite-env.d.ts)
- [Program.cs](file://backend/CMS.API/Program.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive architectural documentation for the real-time communication system in the CMS application using SignalR. It details the end-to-end design of the real-time messaging infrastructure, covering both backend hub configuration and frontend connection management. The system enables live updates across various modules including bookings, analytics, CRM, inventory, and staff management. The implementation focuses on resilience through automatic reconnection, structured logging, and dynamic endpoint configuration via environment variables.

## Project Structure
The real-time communication system spans both frontend and backend components within the CMS repository. The frontend implementation resides in the `frontend/src/services/signalr.ts` file, which contains the SignalRService class responsible for managing WebSocket connections. The backend SignalR hub configuration is located in `backend/CMS.API/Program.cs`, where the hub endpoint is mapped to the application pipeline. Configuration values, including the SignalR hub URL, are defined in `backend/CMS.API/appsettings.json` and exposed to the frontend through environment variables defined in `frontend/src/vite-env.d.ts`.

```mermaid
graph TB
subgraph "Frontend"
A[signalr.ts] --> B[vite-env.d.ts]
end
subgraph "Backend"
C[Program.cs] --> D[appsettings.json]
end
A --> C
B --> A
D --> C
```

**Diagram sources**
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [vite-env.d.ts](file://frontend/src/vite-env.d.ts)
- [Program.cs](file://backend/CMS.API/Program.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)

**Section sources**
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [Program.cs](file://backend/CMS.API/Program.cs)

## Core Components
The real-time communication system consists of two primary components: the frontend SignalR service and the backend hub configuration. The frontend `SignalRService` class encapsulates connection lifecycle management, event subscription, and disconnection logic. It uses the HubConnectionBuilder to configure connections with automatic reconnection and logging features. On the backend, the SignalR hub is configured in the `Program.cs` file, where it's mapped to a specific endpoint and integrated with the application's dependency injection container. The system uses environment variables to dynamically configure the hub URL, allowing for different configurations across development, staging, and production environments.

**Section sources**
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [Program.cs](file://backend/CMS.API/Program.cs)

## Architecture Overview
The real-time communication architecture follows a client-server model with the SignalR service acting as the client and the ASP.NET Core backend serving as the server. When a frontend component requires real-time updates, it uses the SignalRService to establish a persistent connection to the designated hub. The connection is configured with automatic reconnection capabilities to handle network interruptions gracefully. Once connected, the client can subscribe to specific events, and the server can broadcast messages to all connected clients or target specific groups. The architecture supports multiple hubs for different functional areas, allowing for modular and scalable real-time functionality.

```mermaid
sequenceDiagram
participant Frontend as Frontend Application
participant SignalRService as SignalRService
participant HubConnection as HubConnection
participant Backend as Backend Server
participant Hub as SignalR Hub
Frontend->>SignalRService : connect(hubName)
SignalRService->>HubConnection : new HubConnectionBuilder()
HubConnection->>HubConnection : withUrl(hubEndpoint)
HubConnection->>HubConnection : withAutomaticReconnect()
HubConnection->>HubConnection : configureLogging()
HubConnection->>HubConnection : build()
HubConnection->>Backend : start connection
Backend->>Hub : MapHub endpoint
Hub->>Backend : Hub configured
Backend->>HubConnection : Connection established
HubConnection->>SignalRService : Connection successful
SignalRService->>Frontend : Ready for real-time updates
loop Message Broadcasting
Backend->>Hub : Broadcast message
Hub->>HubConnection : Send message
HubConnection->>Frontend : Receive message
end
```

**Diagram sources**
- [signalr.ts](file://frontend/src/services/signalr.ts#L8-L13)
- [Program.cs](file://backend/CMS.API/Program.cs)

## Detailed Component Analysis

### Frontend SignalR Service Analysis
The SignalRService class provides a clean abstraction over the SignalR client library, simplifying connection management for consuming components. It encapsulates the complexity of connection setup, error handling, and lifecycle management.

#### Connection Lifecycle Management
```mermaid
flowchart TD
A[Initialize SignalRService] --> B[Set hub URL from environment]
B --> C[Create HubConnectionBuilder]
C --> D[Configure connection options]
D --> E[Build connection]
E --> F[Start connection]
F --> G{Connection successful?}
G --> |Yes| H[Log success]
G --> |No| I[Log error]
H --> J[Service ready]
I --> J
```

**Diagram sources**
- [signalr.ts](file://frontend/src/services/signalr.ts#L8-L20)

#### Event Subscription and Message Handling
The service provides methods for subscribing to and unsubscribing from events, allowing components to receive real-time updates. The `on` method registers event handlers, while the `off` method removes them when no longer needed.

```mermaid
classDiagram
class SignalRService {
-connection : HubConnection | null
+connect(hubName : string) : Promise<void>
+on(eventName : string, callback : Function) : void
+off(eventName : string) : void
+disconnect() : Promise<void>
}
class HubConnection {
+start() : Promise<void>
+stop() : Promise<void>
+on(eventName : string, callback : Function) : void
+off(eventName : string) : void
}
SignalRService --> HubConnection : "uses"
```

**Diagram sources**
- [signalr.ts](file://frontend/src/services/signalr.ts#L23-L32)
- [frontend/node_modules/@microsoft/signalr/dist/esm/HubConnection.d.ts](file://frontend/node_modules/@microsoft/signalr/dist/esm/HubConnection.d.ts)

### Backend Hub Configuration Analysis
The backend SignalR hub is configured in the `Program.cs` file, where it's integrated into the application's middleware pipeline. The hub is mapped to a specific endpoint and configured with appropriate authorization policies.

#### Hub Configuration Flow
```mermaid
flowchart TD
A[Program.cs] --> B[Add SignalR services]
B --> C[Map Hub endpoint]
C --> D[Configure CORS]
D --> E[Hub ready for connections]
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs)

**Section sources**
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [Program.cs](file://backend/CMS.API/Program.cs)

## Dependency Analysis
The real-time communication system has dependencies on both internal and external components. The frontend service depends on the `@microsoft/signalr` package for WebSocket communication capabilities. It also depends on Vite's environment variable system for configuration. The backend depends on the ASP.NET Core SignalR package and is integrated with the application's dependency injection container. Configuration dependencies include the `appsettings.json` file on the backend and the `vite-env.d.ts` file on the frontend, which defines the types for environment variables.

```mermaid
graph LR
A[SignalRService] --> B[@microsoft/signalr]
A --> C[Vite Environment]
D[Program.cs] --> E[ASP.NET Core SignalR]
F[appsettings.json] --> D
G[vite-env.d.ts] --> A
```

**Diagram sources**
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [Program.cs](file://backend/CMS.API/Program.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [vite-env.d.ts](file://frontend/src/vite-env.d.ts)

**Section sources**
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [Program.cs](file://backend/CMS.API/Program.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [vite-env.d.ts](file://frontend/src/vite-env.d.ts)

## Performance Considerations
The SignalR implementation is designed with performance and scalability in mind. The automatic reconnection feature minimizes the need for manual intervention when network connectivity is interrupted. The use of environment variables for the hub URL allows for optimal routing in different deployment environments. For scaling concurrent connections, the system can leverage Azure SignalR Service or similar managed services in production environments. Message broadcasting is optimized by using targeted groups rather than broadcasting to all clients, reducing unnecessary network traffic. The logging level is set to Information, providing sufficient diagnostic information without excessive logging overhead.

## Troubleshooting Guide
When diagnosing issues with the real-time communication system, check the following common problem areas:

1. **Connection failures**: Verify that the VITE_SIGNALR_HUB_URL environment variable is correctly set and accessible.
2. **Event subscription issues**: Ensure that event names match exactly between the frontend subscription and backend broadcasting.
3. **Reconnection problems**: Check network connectivity and firewall settings that might interfere with WebSocket connections.
4. **Authentication issues**: Verify that the appropriate authentication tokens are being sent with the connection request.

The system includes built-in logging to help diagnose connection issues, with success messages logged upon connection and error details logged when connection attempts fail.

**Section sources**
- [signalr.ts](file://frontend/src/services/signalr.ts#L16-L19)
- [signalr.ts](file://frontend/src/services/signalr.ts#L37-L38)

## Conclusion
The real-time communication system in CMS provides a robust foundation for delivering live updates across the application. By leveraging SignalR's capabilities for automatic reconnection and efficient message broadcasting, the system ensures reliable real-time functionality even in unstable network conditions. The separation of concerns between the frontend SignalRService and backend hub configuration promotes maintainability and testability. The use of environment variables for dynamic configuration enhances deployment flexibility across different environments. This architecture supports the application's need for immediate updates in areas such as booking status changes, analytics updates, and staff communication, creating a responsive and engaging user experience.
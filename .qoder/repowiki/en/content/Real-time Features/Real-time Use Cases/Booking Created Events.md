# Booking Created Events

<cite>
**Referenced Files in This Document**   
- [BookingCalendarDay.tsx](file://frontend/src/pages/Bookings/BookingCalendarDay.tsx)
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Event Payload Structure](#event-payload-structure)
3. [Backend Implementation](#backend-implementation)
4. [Frontend Implementation](#frontend-implementation)
5. [Message Ordering and Transaction Context](#message-ordering-and-transaction-context)
6. [Security Considerations](#security-considerations)
7. [Conclusion](#conclusion)

## Introduction
The BookingCreated real-time event is a critical component of the court booking system that enables immediate synchronization of booking data across all connected devices. This event is triggered whenever a new booking is successfully created in the system, ensuring that all clients receive instant updates without requiring manual page refreshes. The implementation leverages SignalR technology to provide real-time communication between the backend and frontend components, creating a seamless user experience for staff managing court reservations.

**Section sources**
- [BookingCalendarDay.tsx](file://frontend/src/pages/Bookings/BookingCalendarDay.tsx#L1-L638)
- [signalr.ts](file://frontend/src/services/signalr.ts#L1-L44)

## Event Payload Structure
The BookingCreated event carries essential booking information that allows clients to immediately update their local state with the new booking details. The payload includes the following key properties: booking ID, court ID, start time, end time, customer name, and booking status. These fields are derived from the core Booking entity and its corresponding DTOs, ensuring consistency between the stored data and the transmitted event.

The event payload structure aligns with the BookingDto defined in the application layer, which contains all necessary information for display purposes while maintaining a minimal footprint for efficient transmission. The inclusion of temporal data (start and end times) enables accurate placement of the booking within calendar views, while the customer name and booking status provide immediate visual feedback to users.

```mermaid
erDiagram
BOOKING_CREATED_EVENT {
string bookingId PK
string courtId FK
datetime startTime
datetime endTime
string customerName
string bookingStatus
}
```

**Diagram sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L1-L37)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs#L1-L44)

**Section sources**
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs#L1-L94)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L1-L37)

## Backend Implementation
The backend implementation of the BookingCreated event is centered around the BookingsController, which handles the creation of new bookings and subsequent event broadcasting. When a client submits a booking request, the controller processes the CreateBookingDto, validates the data, and persists the booking record within a database transaction. Upon successful insertion, the system immediately broadcasts the BookingCreated event to all connected clients through the SignalR hub.

The event broadcasting mechanism is tightly integrated with the booking creation workflow, ensuring that notifications are only sent for successfully committed transactions. This sequential processing within a single transaction context guarantees message ordering and prevents race conditions that could lead to inconsistent state across clients. The implementation uses the SignalR service configured in the application startup to manage hub connections and message distribution.

```mermaid
sequenceDiagram
participant Client as "Frontend Client"
participant Controller as "BookingsController"
participant Service as "Booking Service"
participant DB as "Database"
participant Hub as "SignalR Hub"
Client->>Controller : POST /bookings
Controller->>Service : Validate and create booking
Service->>DB : Insert booking record
DB-->>Service : Success confirmation
Service->>Hub : Broadcast BookingCreated event
Hub->>Hub : Send to all connected clients
Hub-->>Client : BookingCreated event payload
Controller-->>Client : 201 Created response
```

**Diagram sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L1-L37)

**Section sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs#L40-L94)

## Frontend Implementation
The frontend implementation in BookingCalendarDay.tsx demonstrates how the client listens for and processes the BookingCreated event to dynamically update the calendar view. The component establishes a connection to the SignalR hub during initialization and registers an event handler for the BookingCreated event using the signalRService.on('BookingCreated', callback) method. This handler receives the event payload and merges the new booking data into the existing calendar state without requiring a full page refresh.

The implementation leverages React's useState and useEffect hooks to manage component state and lifecycle events. When a BookingCreated event is received, the component updates its internal bookings state by appending the new booking, which triggers a re-render of the calendar grid. This approach provides a responsive user interface that reflects changes in real-time, enhancing the user experience for staff managing bookings throughout the day.

```mermaid
flowchart TD
Start([Component Mount]) --> Connect["Connect to SignalR Hub"]
Connect --> Register["Register BookingCreated Event Handler"]
Register --> Wait["Wait for BookingCreated Events"]
Wait --> Receive["Receive Event Payload"]
Receive --> Update["Update Local State with New Booking"]
Update --> Render["Re-render Calendar View"]
Render --> Continue["Continue Monitoring Events"]
```

**Diagram sources**
- [BookingCalendarDay.tsx](file://frontend/src/pages/Bookings/BookingCalendarDay.tsx#L1-L638)
- [signalr.ts](file://frontend/src/services/signalr.ts#L1-L44)

**Section sources**
- [BookingCalendarDay.tsx](file://frontend/src/pages/Bookings/BookingCalendarDay.tsx#L1-L638)
- [signalr.ts](file://frontend/src/services/signalr.ts#L23-L27)

## Message Ordering and Transaction Context
Message ordering for the BookingCreated event is ensured through sequential processing within a single transaction context. The system follows a strict sequence: first, the booking record is created and committed to the database; second, upon successful transaction completion, the event is broadcast to connected clients. This atomic approach prevents scenarios where events might be sent for bookings that ultimately fail to persist due to validation errors or database constraints.

The transactional integrity is maintained by coupling the event broadcasting mechanism with the database transaction lifecycle. Only when the booking creation transaction is successfully committed does the system proceed to broadcast the event. This design eliminates race conditions and ensures that all clients receive events in the same order that bookings are permanently recorded in the database, maintaining consistency across distributed clients.

**Section sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L1-L37)

## Security Considerations
Security for the BookingCreated event implementation is enforced through role-based access control, ensuring that only authorized staff members can create bookings that trigger these real-time updates. The system validates user permissions before processing any booking creation request, preventing unauthorized users from generating events. Authentication is handled at the API endpoint level, where each request must include valid credentials that are verified before any business logic is executed.

Additionally, the event payload contains only necessary information for display purposes, omitting sensitive data such as payment details or personal identification information. The SignalR hub connection requires authentication, ensuring that only authorized clients can receive real-time updates. This multi-layered security approach protects both the integrity of the booking system and the privacy of customer information while enabling real-time collaboration among authorized staff members.

**Section sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs#L40-L94)

## Conclusion
The BookingCreated event system provides a robust real-time notification mechanism that enhances the usability and responsiveness of the court booking application. By leveraging SignalR for immediate client updates and ensuring transactional consistency between database operations and event broadcasting, the system delivers a seamless experience for staff managing reservations. The implementation demonstrates a well-architected approach to real-time features, balancing performance, reliability, and security considerations while maintaining clean separation between backend and frontend concerns.
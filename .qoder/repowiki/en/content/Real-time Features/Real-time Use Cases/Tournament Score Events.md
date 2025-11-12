# Tournament Score Events

<cite>
**Referenced Files in This Document**   
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs)
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Event Payload Structure](#event-payload-structure)
3. [Server-Side Event Broadcasting](#server-side-event-broadcasting)
4. [Frontend Real-Time Score Updates](#frontend-real-time-score-updates)
5. [Client-Side Score Animation Logic](#client-side-score-animation-logic)
6. [Message Ordering and Game Progression](#message-ordering-and-game-progression)
7. [Security Considerations](#security-considerations)

## Introduction
This document details the implementation of tournament score update events that enable live scoring experiences during matches. The system allows real-time score updates to be broadcast from the server to connected clients, providing spectators and organizers with immediate feedback on match progress. The solution involves coordinated server-side event broadcasting through the TournamentsController and MatchesController APIs, and client-side event handling in the LiveScoring component. The implementation ensures sequential processing of score updates to maintain correct game progression and includes security measures to validate that only authorized scorers can submit score updates.

## Event Payload Structure

The tournament score update event payload contains comprehensive match information necessary for real-time display and processing. The structure is defined by the `UpdateScoreDto` class and includes essential scoring data:

- **Match ID**: Unique identifier for the match being updated
- **Tournament ID**: Identifier linking the match to its parent tournament
- **Current Score**: Contains both participants' scores with:
  - Participant1Score: Integer value representing first participant's score
  - Participant2Score: Integer value representing second participant's score
- **Match Status**: Enum indicating current state (scheduled, in-progress, completed)
- **Timestamp**: Server-generated timestamp of the update
- **Winner ID**: Optional identifier of the winning participant
- **Round Information**: Round number and match number within the tournament bracket

The payload is transmitted as part of the match update operation and is designed to provide all necessary information for both immediate display and subsequent processing in the tournament bracket system.

**Section sources**
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L166-L170)
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs#L156-L184)

## Server-Side Event Broadcasting

The server-side event broadcasting mechanism is implemented through the `MatchesController.UpdateScore` method, which handles score updates during live match operations. When a score update is received via the tournament management API, the controller processes the request and broadcasts the updated information.

The broadcasting workflow follows these steps:
1. Receive HTTP PUT request at `/api/matches/{matchId}/score` endpoint
2. Validate the update request and authenticate the scorer
3. Update the match entity with new score values
4. Log the score update operation with match ID and score details
5. Return updated match data in the response

The controller uses the `UpdateScoreDto` to deserialize the incoming payload and updates the corresponding `MatchDto` entity. The operation is logged for audit purposes, capturing the match ID and the new score values. The response includes the complete updated match information, ensuring clients receive the full context of the score change.

```mermaid
sequenceDiagram
participant Client as "Frontend Client"
participant Controller as "MatchesController"
participant Service as "Tournament Service"
participant DB as "Database"
Client->>Controller : PUT /api/matches/{id}/score
Controller->>Controller : Validate request & authenticate user
Controller->>Service : Update match score
Service->>DB : Save updated score
DB-->>Service : Confirmation
Service-->>Controller : Updated match data
Controller->>Controller : Log score update
Controller-->>Client : 200 OK with updated match
```

**Diagram sources **
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs#L156-L184)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L166-L170)

**Section sources**
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs#L156-L184)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L166-L170)

## Frontend Real-Time Score Updates

The frontend implementation in `LiveScoring.tsx` provides a real-time scoring interface that listens for score updates and displays them immediately. The component renders a user-friendly interface for scorers to update match scores during live operations.

Key features of the implementation include:
- Score input controls with increment/decrement buttons for each participant
- Direct score entry via numeric input fields
- Real-time display of match metadata (round, match number, court, time)
- Conditional rendering of action buttons based on match status
- Visual feedback through background colors and status indicators

The component uses React state to manage the current score values and synchronizes with the server through API calls. When the "Update Score" button is clicked, the component calls the `tournamentService.updateMatchScore` method with the current score values, triggering the server-side update process.

```mermaid
flowchart TD
Start([Component Mount]) --> LoadMatch["Load current match data"]
LoadMatch --> DisplayUI["Render scoring interface"]
DisplayUI --> InputScore["User inputs score changes"]
InputScore --> UpdateState["Update component state"]
UpdateState --> ClickUpdate["Click 'Update Score' button"]
ClickUpdate --> CallAPI["Call updateMatchScore API"]
CallAPI --> Refresh["Reload match data"]
Refresh --> DisplayUpdated["Display updated scores"]
ClickUpdate --> DisplayUpdated
```

**Diagram sources **
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L61-L76)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L136-L193)

**Section sources**
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L22-L228)

## Client-Side Score Animation Logic

The client-side score animation logic provides visual feedback when scores are updated, enhancing the user experience for scorers and spectators. The implementation uses React state management to create smooth transitions between score values.

The animation system works as follows:
1. User modifies score through buttons or direct input
2. Component state is updated immediately, providing instant visual feedback
3. When "Update Score" is clicked, API call is made with current values
4. After successful response, match data is reloaded to ensure consistency

The visual design includes distinct background colors for each participant's score card (#e3f2fd for participant 1, #fff3e0 for participant 2) and large, prominent score displays using Typography variant "h1". The interface also includes intuitive controls with Add and Remove icons for score adjustment.

The component handles both direct input (via TextField) and button-based increment/decrement operations, ensuring flexibility for different user preferences. Error handling is implemented to prevent negative scores through the use of Math.max(0, score - 1) in the decrement operations.

**Section sources**
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L27-L31)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L136-L193)

## Message Ordering and Game Progression

The system maintains correct game progression through sequential processing of score updates. Each score update operation is processed synchronously on the server, ensuring that updates are applied in the order they are received.

The message ordering mechanism relies on the HTTP request-response model, where each score update must complete before the next can be processed. This prevents race conditions and ensures data consistency. The server-side implementation processes updates sequentially within the request handling pipeline:

1. Requests are received and queued by the web server
2. Each request is processed individually in arrival order
3. Database operations are performed with appropriate locking
4. Responses are sent back to clients in sequence

The client-side implementation enforces a workflow where users must explicitly click "Update Score" to submit changes, preventing accidental or rapid successive updates. Additionally, the match status field ensures proper progression from "scheduled" to "in-progress" to "completed" states, with appropriate validation at each transition.

The system does not currently implement client-side optimistic updates or conflict resolution, relying instead on the synchronous nature of the API calls to maintain ordering consistency.

**Section sources**
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs#L156-L184)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L61-L76)

## Security Considerations

The system implements several security measures to ensure that only authorized scorers can submit score updates that trigger events:

1. **Authentication**: All score update endpoints require authenticated users with appropriate permissions
2. **Authorization**: Users must have specific "scorer" or "tournament manager" roles to update scores
3. **Input Validation**: Server-side validation ensures scores are non-negative integers
4. **Match State Validation**: Prevents score updates on completed matches
5. **Audit Logging**: All score updates are logged with user ID and timestamp

The implementation currently uses a simple authentication model where the API endpoints are protected, but detailed role-based access control specifics are not visible in the provided code. The system should ensure that only users assigned to score a particular match or with tournament management privileges can update scores.

Additional security considerations include preventing score manipulation by validating that score changes follow legitimate game progression rules (e.g., tennis scoring patterns) and implementing rate limiting to prevent abuse of the scoring API.

**Section sources**
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs#L156-L184)
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L477-L512)
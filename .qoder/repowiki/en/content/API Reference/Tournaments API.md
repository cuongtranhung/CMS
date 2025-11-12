# Tournaments API

<cite>
**Referenced Files in This Document**   
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs)
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs)
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs)
- [PrizesController.cs](file://backend/CMS.API/Controllers/PrizesController.cs)
- [TournamentMediaController.cs](file://backend/CMS.API/Controllers/TournamentMediaController.cs)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs)
- [TournamentEnums.cs](file://backend/CMS.Core/Enums/TournamentEnums.cs)
- [tournamentService.ts](file://frontend/src/services/tournamentService.ts)
- [BracketSingleElim.tsx](file://frontend/src/pages/Tournaments/BracketSingleElim.tsx)
- [MatchScheduling.tsx](file://frontend/src/pages/Tournaments/MatchScheduling.tsx)
- [PublicTournamentPage.tsx](file://frontend/src/pages/Tournaments/PublicTournamentPage.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Tournament Lifecycle Management](#tournament-lifecycle-management)
3. [Participant Registration and Management](#participant-registration-and-management)
4. [Bracket Configuration and Match Scheduling](#bracket-configuration-and-match-scheduling)
5. [Live Scoring and Results Tracking](#live-scoring-and-results-tracking)
6. [Media Upload and Gallery Management](#media-upload-and-gallery-management)
7. [Prize Distribution and Winner Announcements](#prize-distribution-and-winner-announcements)
8. [Public Tournament Pages and Registration Flows](#public-tournament-pages-and-registration-flows)
9. [Frontend Component Integration](#frontend-component-integration)
10. [Concurrency Considerations](#concurrency-considerations)

## Introduction
The Tournaments API provides comprehensive functionality for managing sports tournaments, including tournament creation, participant registration, bracket configuration, match scheduling, live scoring, results tracking, media management, and prize distribution. The API supports multiple tournament formats including single elimination, double elimination, and round-robin. This documentation details all endpoints and their integration with frontend components to provide a complete guide for developers implementing tournament management features.

**Section sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L1-L555)
- [TournamentEnums.cs](file://backend/CMS.Core/Enums/TournamentEnums.cs#L1-L53)

## Tournament Lifecycle Management

The Tournaments API provides comprehensive endpoints for managing the complete lifecycle of tournaments from creation to completion. The system supports three tournament formats: Single Elimination, Double Elimination, and Round Robin, as defined in the TournamentFormat enum. Tournament status progresses through four states: Upcoming, Ongoing, Completed, and Cancelled.

Tournament creation is handled through the POST endpoint which accepts a CreateTournamentDto containing essential details such as name, format, start and end dates, registration deadline, entry fee, maximum participants, total prize pool, and venue information. By default, tournaments are created with a maximum of 32 participants. The API validates that the registration deadline precedes the start date and that the end date follows the start date.

Tournament retrieval endpoints provide flexible filtering options. The base GET endpoint returns all tournaments with optional filtering by status, format, date range, and venue. Additional convenience endpoints return tournaments by specific status: upcoming, ongoing, and completed. Each tournament response includes key metrics such as current participant count, maximum capacity, entry fee, and prize pool.

Tournament modification is supported through the PUT endpoint, allowing updates to tournament details. The API maintains data integrity by preserving participant counts and creation timestamps during updates. Tournament deletion is handled through the DELETE endpoint, which removes the tournament record from the system.

Specialized endpoints manage tournament state transitions. The StartTournament endpoint changes the status from Upcoming to Ongoing, typically called when the first matches begin. The CompleteTournament endpoint finalizes the tournament, updating the status to Completed and recording the end date. These state transitions trigger associated business processes such as bracket generation and prize distribution.

```mermaid
stateDiagram-v2
[*] --> Upcoming
Upcoming --> Ongoing : StartTournament
Ongoing --> Completed : CompleteTournament
Upcoming --> Cancelled : DeleteTournament
Ongoing --> Cancelled : DeleteTournament
classDef statusStyle fill : #E1F5FE,stroke : #039BE5;
class Upcoming,Ongoing,Completed,Cancelled statusStyle
```

**Diagram sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L310-L430)
- [TournamentEnums.cs](file://backend/CMS.Core/Enums/TournamentEnums.cs#L24-L34)

**Section sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L22-L555)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L30-L58)
- [TournamentEnums.cs](file://backend/CMS.Core/Enums/TournamentEnums.cs#L6-L19)

## Participant Registration and Management

Participant management is handled through the TournamentParticipantsController, which provides endpoints for registering, viewing, and managing tournament participants. The registration process begins with the RegisterParticipant endpoint, which accepts a RegisterParticipantDto containing the user ID, payment method, and optional notes. The system validates that the tournament is still accepting registrations (current participants below maximum and registration deadline not passed) before creating a participant record.

The participant registration workflow follows a multi-step process as implemented in the frontend ParticipantRegistration component. The process begins with collecting personal information including name, phone number, email, and skill level. Participants must agree to terms and conditions before proceeding. The final step processes payment and completes registration. The system supports multiple payment methods including cash, credit card, and digital wallets.

Participant data is represented by the ParticipantDto, which includes the participant ID, tournament ID, user ID, name, phone number, seed number, payment completion status, and registration timestamp. The API provides endpoints to retrieve all participants for a tournament, update participant information, and withdraw participants. Participant withdrawal is handled through a DELETE request to the participant endpoint, which removes the participant from the tournament and triggers any applicable refund processes.

Seeding management is a critical aspect of tournament organization. The UpdateSeed endpoint allows administrators to assign seed numbers to participants, which determines their initial placement in the bracket. The seeding process typically occurs after all registrations are complete but before bracket generation. The system validates that seed numbers are unique within a tournament and within the valid range (1 to maximum participants).

```mermaid
sequenceDiagram
participant User
participant Frontend
participant API
participant Database
User->>Frontend : Start Registration
Frontend->>User : Display Registration Form
User->>Frontend : Enter Personal Information
Frontend->>User : Show Payment Options
User->>Frontend : Select Payment Method
Frontend->>API : POST /api/tournaments/{id}/register
API->>Database : Validate Tournament Status
Database-->>API : Tournament Valid
API->>Database : Create Participant Record
Database-->>API : Participant Created
API-->>Frontend : 201 Created
Frontend->>User : Show Registration Confirmation
```

**Diagram sources**
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L65-L135)
- [ParticipantRegistration.tsx](file://frontend/src/pages/Tournaments/ParticipantRegistration.tsx#L1-L60)

**Section sources**
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L23-L176)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L91-L119)
- [ParticipantRegistration.tsx](file://frontend/src/pages/Tournaments/ParticipantRegistration.tsx#L1-L60)

## Bracket Configuration and Match Scheduling

The Tournaments API supports three bracket configurations: Single Elimination, Double Elimination, and Round Robin. Bracket generation is automated based on the tournament format and participant count. For Single Elimination tournaments, the system creates a bracket with enough rounds to accommodate all participants, following the standard format where each round eliminates half of the remaining participants. A 32-participant tournament requires 5 rounds (Round of 32, Round of 16, Quarterfinals, Semifinals, and Final) with a total of 31 matches.

Bracket generation is triggered by the GenerateBracket endpoint, which creates the initial match structure based on participant seeding. The system follows standard tournament algorithms to ensure higher-seeded players are distributed across the bracket to avoid early matchups. For example, in a 32-player single elimination bracket, the #1 seed is placed opposite the #32 seed in the first round, with subsequent rounds following the standard progression.

The MatchScheduling component provides a user interface for assigning courts and times to matches. The scheduling process begins by identifying unscheduled matches (those without a scheduled time but with both participants assigned). Administrators can select a match and assign it to a specific court and time slot through a modal dialog. The ScheduleMatch endpoint updates the match record with the court ID and scheduled time.

The scheduling system prevents conflicts by validating that the selected time slot is available on the chosen court. The API returns a list of scheduled matches grouped by date, allowing administrators to view the tournament schedule at a glance. The frontend MatchScheduling component displays scheduled and unscheduled matches in separate columns, providing a clear visual representation of the scheduling status.

```mermaid
flowchart TD
A[Generate Bracket] --> B{Format}
B --> |Single Elimination| C[Create 5 Rounds]
B --> |Double Elimination| D[Create Winner/Loser Brackets]
B --> |Round Robin| E[Create Round-Robin Matches]
C --> F[Assign Participants by Seed]
D --> F
E --> F
F --> G[Save Bracket Structure]
G --> H[Display in BracketSingleElim]
I[Schedule Matches] --> J[Select Unscheduled Match]
J --> K[Choose Court and Time]
K --> L[Validate Court Availability]
L --> M[Update Match Schedule]
M --> N[Refresh Schedule View]
```

**Diagram sources**
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L287-L360)
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs#L242-L288)
- [MatchScheduling.tsx](file://frontend/src/pages/Tournaments/MatchScheduling.tsx#L1-L196)

**Section sources**
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L178-L360)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L124-L139)
- [MatchScheduling.tsx](file://frontend/src/pages/Tournaments/MatchScheduling.tsx#L1-L196)
- [BracketSingleElim.tsx](file://frontend/src/pages/Tournaments/BracketSingleElim.tsx#L1-L307)

## Live Scoring and Results Tracking

The live scoring system is designed to provide real-time updates during tournament matches. The MatchesController handles all match-related operations, including score updates and match completion. The UpdateScore endpoint accepts an UpdateScoreDto containing the current scores for both participants. This endpoint is called frequently during active matches to record the evolving score.

The match status transitions through three states: Scheduled, InProgress, and Completed. When a match begins, the StartMatch endpoint changes the status from Scheduled to InProgress. During the match, the UpdateScore endpoint is called repeatedly to update the current score. When the match concludes, the CompleteMatch endpoint finalizes the result, updates the status to Completed, and determines the winner based on the final score.

The LiveScoring component provides a user interface for entering scores during active matches. The interface displays the current match details, including participant names and current scores. Score buttons allow incrementing or decrementing scores for each participant. The component validates that scores follow the sport's rules (e.g., requiring a two-point lead to win in pickleball) before allowing match completion.

Results tracking is handled through multiple endpoints. The GetResults endpoint returns the final tournament results, including the champion, runner-up, and third-place finishers. For round-robin tournaments, the GetStandings endpoint provides the current standings based on wins, losses, and points. The system automatically updates standings as match results are recorded, recalculating rankings after each match completion.

```mermaid
sequenceDiagram
participant Scorekeeper
participant Frontend
participant API
participant Database
Scorekeeper->>Frontend : Start Match
Frontend->>API : POST /api/matches/{id}/start
API->>Database : Update Match Status
Database-->>API : Status Updated
API-->>Frontend : 200 OK
loop Score Updates
Scorekeeper->>Frontend : Enter Score
Frontend->>API : PUT /api/matches/{id}/score
API->>Database : Update Match Scores
Database-->>API : Scores Updated
API-->>Frontend : 200 OK
end
Scorekeeper->>Frontend : Complete Match
Frontend->>API : POST /api/matches/{id}/complete
API->>Database : Finalize Match Result
Database-->>API : Result Finalized
API-->>Frontend : 200 OK
Frontend->>Scorekeeper : Show Match Summary
```

**Diagram sources**
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs#L152-L239)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L1-L51)

**Section sources**
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs#L105-L239)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L141-L170)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L1-L51)

## Media Upload and Gallery Management

The TournamentMediaController provides functionality for managing tournament media, including photo galleries and analytics. The GetPhotos endpoint retrieves all photos associated with a tournament, returning a collection of TournamentPhotoDto objects containing the photo ID, URL, caption, upload timestamp, and uploader information. The system supports a large number of photos, with examples showing tournaments containing 245 images.

Photo upload is handled through the UploadPhoto endpoint, which accepts an UploadPhotoDto containing the image URL and optional caption. The system validates that the uploader has appropriate permissions before creating the photo record. The frontend PhotoGallery component provides a user interface for uploading photos, displaying a file input that accepts image files. When a file is selected, the component creates a FormData object and submits it to the upload endpoint.

The gallery management interface displays photos in a grid layout with thumbnails. Each photo shows the image, caption (if available), upload date, and uploader. Administrators can delete photos through a confirmation dialog that prevents accidental removal of media. The system maintains photo metadata including the tournament association, which ensures photos are properly organized and accessible only to authorized users.

Media management is integrated with tournament analytics, as the number of photos is included in the tournament dashboard metrics. This encourages comprehensive media documentation of tournaments, which enhances the post-event experience for participants and organizers. The API supports various image formats and automatically generates thumbnails for efficient display in the gallery view.

```mermaid
flowchart LR
A[Photo Gallery] --> B[View Photos]
A --> C[Upload Photo]
A --> D[Delete Photo]
B --> E[Display Thumbnail Grid]
B --> F[Show Caption and Metadata]
C --> G[Select Image File]
C --> H[Add Optional Caption]
C --> I[Submit to UploadPhoto Endpoint]
D --> J[Confirm Deletion]
D --> K[Call DeletePhoto Endpoint]
style A fill:#4CAF50,stroke:#388E3C,color:white
style B fill:#2196F3,stroke:#1976D2,color:white
style C fill:#2196F3,stroke:#1976D2,color:white
style D fill:#2196F3,stroke:#1976D2,color:white
```

**Diagram sources**
- [TournamentMediaController.cs](file://backend/CMS.API/Controllers/TournamentMediaController.cs#L22-L101)
- [PhotoGallery.tsx](file://frontend/src/pages/Tournaments/PhotoGallery.tsx#L1-L52)

**Section sources**
- [TournamentMediaController.cs](file://backend/CMS.API/Controllers/TournamentMediaController.cs#L22-L101)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L250-L271)
- [PhotoGallery.tsx](file://frontend/src/pages/Tournaments/PhotoGallery.tsx#L1-L52)

## Prize Distribution and Winner Announcements

The prize management system is handled by the PrizesController, which provides endpoints for configuring prize structures and distributing awards. The GetPrizes endpoint retrieves the current prize configuration for a tournament, returning a list of PrizeDto objects that specify the position, position name, award amount, winner information, and distribution status.

Prize configuration is managed through the SetupPrizes endpoint, which accepts a list of SetupPrizeDto objects defining the prize structure. This allows tournament organizers to customize the award distribution, typically allocating a larger percentage of the prize pool to top finishers. The system validates that the total prize amount does not exceed the tournament's total prize pool as defined during creation.

Prize distribution occurs after the tournament is completed and all results are finalized. The DistributePrizes endpoint accepts a DistributePrizesDto containing a list of prize distribution details, each specifying a prize ID and winner ID. When a prize is distributed, the system updates the prize record with the winner information and marks it as distributed. The frontend PrizeDistribution component provides an interface for selecting prizes and recipients, with a summary showing the total prize pool, distributed amount, and remaining balance.

Winner announcements are automated based on prize distribution. When a prize is marked as distributed, the system triggers notifications to the winner and updates public tournament pages to reflect the results. The tournament results endpoint returns the champion, runner-up, and third-place finishers, which are displayed prominently on the public tournament page. This ensures timely and accurate announcement of tournament outcomes.

```mermaid
flowchart TB
A[Configure Prizes] --> B[Define Prize Structure]
B --> C[Set Position Names]
C --> D[Allocate Prize Amounts]
D --> E[Validate Total Against Pool]
E --> F[Save Prize Configuration]
G[Distribute Prizes] --> H[Select Prize]
H --> I[Choose Winner]
I --> J[Confirm Distribution]
J --> K[Update Prize Record]
K --> L[Mark as Distributed]
L --> M[Trigger Winner Announcement]
style A fill:#FF9800,stroke:#F57C00,color:white
style G fill:#FF9800,stroke:#F57C00,color:white
```

**Diagram sources**
- [PrizesController.cs](file://backend/CMS.API/Controllers/PrizesController.cs#L22-L190)
- [PrizeDistribution.tsx](file://frontend/src/pages/Tournaments/PrizeDistribution.tsx#L1-L48)

**Section sources**
- [PrizesController.cs](file://backend/CMS.API/Controllers/PrizesController.cs#L22-L190)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L214-L248)
- [PrizeDistribution.tsx](file://frontend/src/pages/Tournaments/PrizeDistribution.tsx#L1-L48)

## Public Tournament Pages and Registration Flows

Public tournament pages are served through dedicated endpoints that provide read-only access to tournament information for participants and visitors. The GetPublicTournament endpoint returns tournament details in a format optimized for public display, including the tournament name, description, venue, dates, participant count, prize pool, and entry fee. This endpoint does not require authentication, allowing anyone to view tournament information.

The PublicTournamentPage component renders the public tournament information in an engaging layout with a header image, status indicators, and key details organized in a two-column grid. The page displays the tournament status (Upcoming, Registration, Ongoing, Completed, or Cancelled) with appropriate color coding. When registration is open and spots are available, the page shows a prominent "Register" button that navigates to the registration flow.

The registration flow is implemented as a multi-step process in the ParticipantRegistration component. The first step collects personal information including name, phone number, email, and skill level. The second step requires agreement to terms and conditions and selection of a payment method. The flow uses a stepper interface to guide users through the process, with validation at each step to ensure data quality.

The public API endpoints are designed to support marketing and participant engagement. The tournament poster image is prominently displayed, and contact information is provided for inquiries. The page includes structured data about participant capacity, helping potential registrants understand availability. This comprehensive public interface facilitates tournament promotion and simplifies the registration process for new participants.

```mermaid
flowchart LR
A[Public Tournament Page] --> B[Display Tournament Details]
B --> C[Show Status and Capacity]
C --> D{Registration Open?}
D --> |Yes| E[Show Register Button]
D --> |No| F[Show Closed Message]
E --> G[Start Registration Flow]
G --> H[Step 1: Personal Info]
H --> I[Step 2: Terms and Payment]
I --> J[Submit Registration]
J --> K[Confirmation]
style A fill:#9C27B0,stroke:#7B1FA2,color:white
style G fill:#03A9F4,stroke:#0288D1,color:white
```

**Diagram sources**
- [PublicTournamentPage.tsx](file://frontend/src/pages/Tournaments/PublicTournamentPage.tsx#L1-L237)
- [ParticipantRegistration.tsx](file://frontend/src/pages/Tournaments/ParticipantRegistration.tsx#L1-L60)

**Section sources**
- [tournamentService.ts](file://frontend/src/services/tournamentService.ts#L322-L330)
- [PublicTournamentPage.tsx](file://frontend/src/pages/Tournaments/PublicTournamentPage.tsx#L1-L237)
- [ParticipantRegistration.tsx](file://frontend/src/pages/Tournaments/ParticipantRegistration.tsx#L1-L60)

## Frontend Component Integration

The Tournaments API is integrated with several frontend components that provide user interfaces for tournament management. The BracketSingleElim component visualizes single elimination brackets, displaying matches organized by round. Each match is represented as a card showing participant names, scores, status, and scheduled time. The component fetches bracket data from the GetBracket endpoint and provides navigation to match details.

The MatchScheduling component integrates with the scheduling endpoints to provide a comprehensive view of tournament matches. It displays scheduled and unscheduled matches in separate columns, allowing administrators to easily identify matches that need time and court assignments. The component uses the GetMatches endpoint to retrieve all tournament matches and the ScheduleMatch endpoint to update match schedules.

The PublicTournamentPage component serves as the primary interface for participants and visitors, integrating data from multiple endpoints to create a comprehensive tournament overview. It combines tournament details from GetPublicTournament, bracket information from GetPublicBracket, and other relevant data to create an engaging public-facing page. The component handles loading states and error conditions gracefully, ensuring a smooth user experience.

The tournamentService.ts file provides a centralized service layer that encapsulates API calls for tournament functionality. This service abstracts HTTP requests and provides type-safe methods for all tournament operations. It handles authentication headers, error responses, and data transformation, simplifying integration for React components. The service follows the repository pattern, providing a clean interface between the UI components and the backend API.

```mermaid
classDiagram
class TournamentService {
+getTournaments(filters) Tournament[]
+getTournamentById(id) Tournament
+createTournament(data) Tournament
+updateTournament(id, data) Tournament
+deleteTournament(id) void
+getParticipants(tournamentId) Participant[]
+registerParticipant(tournamentId, data) Participant
+getBracket(tournamentId) BracketStructure
+getMatches(tournamentId) Match[]
+updateMatchScore(tournamentId, matchId, data) Match
+getPhotos(tournamentId) Photo[]
+getPrizes(tournamentId) Prize[]
}
class PublicTournamentPage {
-tournament Tournament
-bracket BracketStructure
+loadData() void
}
class BracketSingleElim {
-bracket BracketStructure
+handleGenerateBracket() void
+handleMatchClick(match) void
}
class MatchScheduling {
-matches Match[]
-scheduleData {courtId, scheduledTime}
+handleScheduleMatch() void
}
TournamentService --> PublicTournamentPage : uses
TournamentService --> BracketSingleElim : uses
TournamentService --> MatchScheduling : uses
```

**Diagram sources**
- [tournamentService.ts](file://frontend/src/services/tournamentService.ts#L110-L331)
- [PublicTournamentPage.tsx](file://frontend/src/pages/Tournaments/PublicTournamentPage.tsx#L1-L237)
- [BracketSingleElim.tsx](file://frontend/src/pages/Tournaments/BracketSingleElim.tsx#L1-L307)
- [MatchScheduling.tsx](file://frontend/src/pages/Tournaments/MatchScheduling.tsx#L1-L196)

**Section sources**
- [tournamentService.ts](file://frontend/src/services/tournamentService.ts#L110-L331)
- [PublicTournamentPage.tsx](file://frontend/src/pages/Tournaments/PublicTournamentPage.tsx#L1-L237)
- [BracketSingleElim.tsx](file://frontend/src/pages/Tournaments/BracketSingleElim.tsx#L1-L307)
- [MatchScheduling.tsx](file://frontend/src/pages/Tournaments/MatchScheduling.tsx#L1-L196)

## Concurrency Considerations

The Tournaments API implements several strategies to handle concurrency during live scoring updates and other high-frequency operations. The UpdateScore endpoint is designed to handle rapid successive calls from scorekeepers during active matches. The system uses optimistic concurrency control, where each match record includes a version number that is checked and incremented on each update. If a client submits a score update with an outdated version number, the API returns a 409 Conflict response, prompting the client to refresh the match data and resubmit the update.

For live scoring scenarios, the frontend LiveScoring component implements a queuing mechanism that batches score updates when network connectivity is poor. Updates are stored locally and submitted in order when connectivity is restored. The component also implements debouncing to prevent excessive API calls when users rapidly increment scores. This reduces server load while maintaining a responsive user interface.

The bracket generation and match scheduling endpoints use transactional operations to ensure data consistency. When generating a bracket, the system creates all match records within a single transaction, preventing partial bracket creation if an error occurs. Similarly, when scheduling matches, the system validates court availability across all concurrent scheduling requests to prevent double-booking of courts at the same time.

The API employs caching strategies to reduce database load during high-traffic periods. Tournament and participant data are cached with appropriate TTL (time-to-live) values, balancing data freshness with performance. The cache is invalidated when critical updates occur, such as match completions or participant withdrawals, ensuring that subsequent requests receive up-to-date information.

```mermaid
sequenceDiagram
participant Scorekeeper1
participant Scorekeeper2
participant Frontend
participant API
participant Database
Scorekeeper1->>Frontend : Update Score to 5-3
Scorekeeper2->>Frontend : Update Score to 4-4
Frontend->>API : PUT /api/matches/{id}/score (5-3, version=1)
Frontend->>API : PUT /api/matches/{id}/score (4-4, version=1)
API->>Database : UPDATE with version=1
Database-->>API : Success, version=2
API-->>Frontend : 200 OK
API->>Database : UPDATE with version=1
Database-->>API : 409 Conflict
API-->>Frontend : 409 Conflict
Frontend->>API : GET /api/matches/{id}
API->>Database : SELECT
Database-->>API : Match with version=2
API-->>Frontend : Current score 5-3
Frontend->>Scorekeeper2 : Show current score
```

**Diagram sources**
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs#L152-L195)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L1-L51)

**Section sources**
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs#L152-L195)
- [LiveScoring.tsx](file://frontend/src/pages/Tournaments/LiveScoring.tsx#L1-L51)
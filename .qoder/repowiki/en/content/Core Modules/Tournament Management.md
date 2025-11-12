# Tournament Management

<cite>
**Referenced Files in This Document**   
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs)
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs)
- [TournamentMediaController.cs](file://backend/CMS.API/Controllers/TournamentMediaController.cs)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs)
- [TournamentEnums.cs](file://backend/CMS.Core/Enums/TournamentEnums.cs)
- [BracketSingleElim.tsx](file://frontend/src/pages/Tournaments/BracketSingleElim.tsx)
- [BracketDoubleElim.tsx](file://frontend/src/pages/Tournaments/BracketDoubleElim.tsx)
- [BracketRoundRobin.tsx](file://frontend/src/pages/Tournaments/BracketRoundRobin.tsx)
- [ParticipantRegistration.tsx](file://frontend/src/pages/Tournaments/ParticipantRegistration.tsx)
- [PublicTournamentPage.tsx](file://frontend/src/pages/Tournaments/PublicTournamentPage.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Domain Model](#domain-model)
3. [Tournament Lifecycle Management](#tournament-lifecycle-management)
4. [Bracket Generation Algorithms](#bracket-generation-algorithms)
5. [API Endpoints](#api-endpoints)
6. [Frontend Components](#frontend-components)
7. [Integration with Other Modules](#integration-with-other-modules)
8. [Scoring and Validation Rules](#scoring-and-validation-rules)
9. [Common Issues and Solutions](#common-issues-and-solutions)
10. [Conclusion](#conclusion)

## Introduction

The Tournament Management module provides a comprehensive system for organizing and running sports competitions within the CMS platform. This document details the implementation of tournament creation, participant management, bracket generation, live scoring, and integration with other core modules. The system supports multiple tournament formats including Single Elimination, Double Elimination, and Round Robin, with robust APIs and intuitive frontend components for both administrators and participants.

The module enables sports facilities to efficiently manage competitions from initial planning through to completion, including registration, scheduling, live scoring, and post-event analytics. It integrates seamlessly with Booking, Payments, and Marketing modules to provide a complete competition management solution.

**Section sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L1-L557)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L1-L287)

## Domain Model

The Tournament Management module is built around a core domain model consisting of Tournament, Participant, Match, and Media entities that work together to represent the complete lifecycle of a sports competition.

### Tournament Entity

The Tournament entity represents a complete competition with properties including:
- **Id**: Unique identifier
- **Name**: Tournament title
- **Description**: Detailed information about the event
- **Format**: Tournament format (Single/Double Elimination, Round Robin)
- **Status**: Current state (Upcoming, Ongoing, Completed, Cancelled)
- **Dates**: Start, end, and registration deadline
- **EntryFee**: Cost for participation
- **MaxParticipants**: Maximum number of competitors
- **TotalPrizePool**: Prize money allocation

### Participant Entity

The Participant entity manages competitor information with properties including:
- **Id**: Unique identifier
- **TournamentId**: Reference to parent tournament
- **UserId**: Reference to user account
- **UserName**: Display name
- **UserPhone**: Contact information
- **SeedNumber**: Tournament seeding position
- **PaymentCompleted**: Registration payment status
- **RegisteredAt**: Timestamp of registration

### Match Entity

The Match entity represents individual competition fixtures with properties including:
- **Id**: Unique identifier
- **TournamentId**: Reference to parent tournament
- **RoundNumber**: Current round in the competition
- **MatchNumber**: Sequential identifier within round
- **Participant1/2Id**: Competitor references
- **Participant1/2Name**: Display names
- **Participant1/2Score**: Current scores
- **WinnerId**: Reference to winning participant
- **Status**: Match state (Scheduled, InProgress, Completed, Walkover)
- **ScheduledTime**: Date and time of the match
- **CourtId**: Venue assignment

### Media Entity

The TournamentPhoto entity manages visual content with properties including:
- **Id**: Unique identifier
- **TournamentId**: Reference to parent tournament
- **Url**: Image storage location
- **Caption**: Descriptive text
- **UploadedAt**: Timestamp of upload
- **UploadedBy**: User who uploaded the image

```mermaid
erDiagram
TOURNAMENT {
guid id PK
string name
string description
int format FK
int status FK
datetime start_date
datetime end_date
datetime registration_deadline
decimal entry_fee
int max_participants
decimal total_prize_pool
guid venue_id FK
datetime created_at
}
PARTICIPANT {
guid id PK
guid tournament_id FK
guid user_id FK
string user_name
string user_phone
int seed_number
bool payment_completed
datetime registered_at
}
MATCH {
guid id PK
guid tournament_id FK
int round_number
int match_number
guid participant1_id FK
guid participant2_id FK
int participant1_score
int participant2_score
guid winner_id FK
int status FK
datetime scheduled_time
guid court_id FK
}
TOURNAMENT_PHOTO {
guid id PK
guid tournament_id FK
string url
string caption
datetime uploaded_at
string uploaded_by
}
TOURNAMENT ||--o{ PARTICIPANT : "contains"
TOURNAMENT ||--o{ MATCH : "contains"
TOURNAMENT ||--o{ TOURNAMENT_PHOTO : "contains"
```

**Diagram sources**
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L8-L86)
- [TournamentEnums.cs](file://backend/CMS.Core/Enums/TournamentEnums.cs#L1-L53)

**Section sources**
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L8-L287)
- [TournamentEnums.cs](file://backend/CMS.Core/Enums/TournamentEnums.cs#L1-L53)

## Tournament Lifecycle Management

The Tournament Management module supports a complete lifecycle from creation through completion, with well-defined states and transitions.

### Tournament States

The system implements a state machine with four primary states:
- **Upcoming**: Tournament created but not yet started
- **Ongoing**: Tournament has begun and matches are being played
- **Completed**: Tournament has finished and results are finalized
- **Cancelled**: Tournament has been cancelled

### State Transitions

Key transitions are managed through dedicated API endpoints:
- **Create**: Transitions from non-existent to Upcoming state
- **Start**: Transitions from Upcoming to Ongoing state
- **Complete**: Transitions from Ongoing to Completed state
- **Cancel**: Transitions to Cancelled state from any active state

### Participant Management

The system handles participant registration with validation rules ensuring:
- Registration occurs before the deadline
- Payment is completed before seeding
- Maximum participant limits are enforced
- Duplicate registrations are prevented

Participants can be seeded based on skill level or ranking, with the system supporting both automatic and manual seeding strategies.

```mermaid
stateDiagram-v2
[*] --> Upcoming
Upcoming --> Ongoing : StartTournament
Ongoing --> Completed : CompleteTournament
Ongoing --> Upcoming : CancelTournament
Upcoming --> Upcoming : UpdateTournament
Ongoing --> Ongoing : UpdateTournament
Completed --> Completed : UpdateTournament
Upcoming --> Cancelled : CancelTournament
Ongoing --> Cancelled : CancelTournament
Cancelled --> [*]
Completed --> [*]
```

**Diagram sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L477-L556)
- [TournamentEnums.cs](file://backend/CMS.Core/Enums/TournamentEnums.cs#L6-L19)

**Section sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L315-L422)
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L71-L106)

## Bracket Generation Algorithms

The system implements three distinct bracket generation algorithms to support different tournament formats, each with specific rules and structures.

### Single Elimination Algorithm

The Single Elimination format follows a straightforward knockout structure where each loss eliminates a participant:

```mermaid
flowchart TD
Start["32 Participants"] --> Round1["Round of 32<br/>16 Matches"]
Round1 --> Round2["Round of 16<br/>8 Matches"]
Round2 --> Round3["Quarterfinals<br/>4 Matches"]
Round3 --> Round4["Semifinals<br/>2 Matches"]
Round4 --> Round5["Final<br/>1 Match"]
Round5 --> Champion["Champion"]
style Start fill:#4CAF50,stroke:#388E3C
style Champion fill:#FFC107,stroke:#FFA000
```

**Key characteristics:**
- Total matches = n - 1 (where n = participants)
- For 32 participants: 31 matches required
- Each round halves the number of remaining participants
- No second chances for losing participants

**Section sources**
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L292-L360)
- [BracketSingleElim.tsx](file://frontend/src/pages/Tournaments/BracketSingleElim.tsx#L1-L307)

### Double Elimination Algorithm

The Double Elimination format provides a second chance for participants who lose in the winner bracket:

```mermaid
graph TB
subgraph WinnerBracket
W1["Winner Round 1"]
W2["Winner Round 2"]
W3["Winner Semifinals"]
W4["Winner Finals"]
end
subgraph LoserBracket
L1["Loser Round 1"]
L2["Loser Round 2"]
L3["Loser Finals"]
end
subgraph Finals
GF["Grand Finals"]
IF["If necessary:<br/>Final Reset"]
end
W1 --> W2 --> W3 --> W4 --> GF
W1 --> L1
W2 --> L2
W3 --> L3
L1 --> L2 --> L3 --> GF
GF --> IF
```

**Key characteristics:**
- Participants must lose twice to be eliminated
- Loser bracket participants from winner bracket rounds
- Grand Finals may require two matches if loser bracket winner prevails
- More matches than single elimination (approximately 2n - 2)

**Section sources**
- [BracketDoubleElim.tsx](file://frontend/src/pages/Tournaments/BracketDoubleElim.tsx#L1-L338)
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L292-L360)

### Round Robin Algorithm

The Round Robin format ensures every participant plays every other participant in their group:

```mermaid
flowchart LR
subgraph GroupStage
A["Group A<br/>8 Participants"]
B["Group B<br/>8 Participants"]
C["Group C<br/>8 Participants"]
D["Group D<br/>8 Participants"]
A --> |Top 2| Playoff
B --> |Top 2| Playoff
C --> |Top 2| Playoff
D --> |Top 2| Playoff
end
subgraph PlayoffStage
Playoff["Playoff Stage<br/>8 Teams"]
Playoff --> SF["Semifinals"]
SF --> F["Final"]
F --> Champion["Champion"]
end
```

**Key characteristics:**
- Each participant plays n-1 matches within their group
- Points system: 3 for win, 1 for draw, 0 for loss
- Top finishers advance to single elimination playoff
- More comprehensive ranking than elimination formats

**Section sources**
- [BracketRoundRobin.tsx](file://frontend/src/pages/Tournaments/BracketRoundRobin.tsx#L1-L380)
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L292-L360)

## API Endpoints

The Tournament Management module exposes a comprehensive set of RESTful API endpoints for managing all aspects of tournament operations.

### Tournament Management Endpoints

```mermaid
sequenceDiagram
participant Client
participant TournamentsController
participant Response
Client->>TournamentsController : GET /api/tournaments
TournamentsController->>Response : List of tournaments
Client->>TournamentsController : POST /api/tournaments
TournamentsController->>Response : Created tournament
Client->>TournamentsController : PUT /api/tournaments/{id}
TournamentsController->>Response : Updated tournament
Client->>TournamentsController : DELETE /api/tournaments/{id}
TournamentsController->>Response : Deletion confirmation
Client->>TournamentsController : POST /api/tournaments/{id}/start
TournamentsController->>Response : Tournament started
Client->>TournamentsController : POST /api/tournaments/{id}/complete
TournamentsController->>Response : Tournament completed
```

**Available endpoints:**
- `GET /api/tournaments` - Retrieve all tournaments with filtering
- `GET /api/tournaments/upcoming` - Retrieve upcoming tournaments
- `GET /api/tournaments/ongoing` - Retrieve ongoing tournaments
- `GET /api/tournaments/completed` - Retrieve completed tournaments
- `GET /api/tournaments/{id}` - Retrieve specific tournament
- `POST /api/tournaments` - Create new tournament
- `PUT /api/tournaments/{id}` - Update existing tournament
- `DELETE /api/tournaments/{id}` - Delete tournament
- `POST /api/tournaments/{id}/start` - Start tournament
- `POST /api/tournaments/{id}/complete` - Complete tournament
- `GET /api/tournaments/{id}/dashboard` - Retrieve tournament dashboard

**Section sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L28-L556)

### Participant Management Endpoints

```mermaid
sequenceDiagram
participant Client
participant TournamentParticipantsController
participant Response
Client->>TournamentParticipantsController : GET /api/tournaments/{id}/participants
TournamentParticipantsController->>Response : List of participants
Client->>TournamentParticipantsController : POST /api/tournaments/{id}/register
TournamentParticipantsController->>Response : Registration confirmation
Client->>TournamentParticipantsController : DELETE /api/tournaments/{id}/participants/{participantId}
TournamentParticipantsController->>Response : Removal confirmation
Client->>TournamentParticipantsController : PUT /api/tournaments/{id}/participants/{participantId}/seed
TournamentParticipantsController->>Response : Seeding update
Client->>TournamentParticipantsController : GET /api/tournaments/{id}/bracket
TournamentParticipantsController->>Response : Bracket structure
Client->>TournamentParticipantsController : POST /api/tournaments/{id}/bracket/generate
TournamentParticipantsController->>Response : Generated bracket
```

**Available endpoints:**
- `GET /api/tournaments/{id}/participants` - Retrieve tournament participants
- `POST /api/tournaments/{id}/register` - Register participant
- `DELETE /api/tournaments/{id}/participants/{participantId}` - Remove participant
- `PUT /api/tournaments/{id}/participants/{participantId}/seed` - Update seeding
- `GET /api/tournaments/{id}/bracket` - Retrieve bracket
- `POST /api/tournaments/{id}/bracket/generate` - Generate bracket

**Section sources**
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L28-L360)

### Media and Analytics Endpoints

```mermaid
sequenceDiagram
participant Client
participant TournamentMediaController
participant Response
Client->>TournamentMediaController : GET /api/tournaments/{id}/photos
TournamentMediaController->>Response : Photo gallery
Client->>TournamentMediaController : POST /api/tournaments/{id}/photos
TournamentMediaController->>Response : Photo upload confirmation
Client->>TournamentMediaController : GET /api/tournaments/{id}/analytics
TournamentMediaController->>Response : Tournament analytics
```

**Available endpoints:**
- `GET /api/tournaments/{id}/photos` - Retrieve photo gallery
- `POST /api/tournaments/{id}/photos` - Upload photo
- `GET /api/tournaments/{id}/analytics` - Retrieve tournament analytics

**Section sources**
- [TournamentMediaController.cs](file://backend/CMS.API/Controllers/TournamentMediaController.cs#L27-L157)

## Frontend Components

The Tournament Management module includes a suite of React components that provide an intuitive user interface for managing and participating in tournaments.

### Bracket Visualization Components

The system implements three specialized components for visualizing different tournament formats:

#### Single Elimination Bracket
- Tree-based visualization showing progression from initial round to championship
- Color-coded match cards indicating status (scheduled, in progress, completed)
- Interactive elements for navigating to match details
- Responsive design with horizontal scrolling for large brackets

#### Double Elimination Bracket
- Dual-bracket visualization showing both winner and loser brackets
- Tabbed interface for switching between brackets
- Clear indication of how participants move between brackets
- Visual representation of the grand finals scenario

#### Round Robin Bracket
- Tabbed interface for navigating between groups
- Standings tables showing points, wins, and losses
- Highlighting of playoff-qualifying positions
- Integrated match schedule within each group

```mermaid
graph TD
TournamentDashboard --> BracketSingleElim
TournamentDashboard --> BracketDoubleElim
TournamentDashboard --> BracketRoundRobin
BracketSingleElim --> MatchCard
BracketDoubleElim --> MatchCard
BracketRoundRobin --> MatchCard
BracketRoundRobin --> StandingsTable
TournamentDashboard --> ParticipantRegistration
TournamentDashboard --> PublicTournamentPage
```

**Section sources**
- [BracketSingleElim.tsx](file://frontend/src/pages/Tournaments/BracketSingleElim.tsx#L1-L307)
- [BracketDoubleElim.tsx](file://frontend/src/pages/Tournaments/BracketDoubleElim.tsx#L1-L338)
- [BracketRoundRobin.tsx](file://frontend/src/pages/Tournaments/BracketRoundRobin.tsx#L1-L380)

### Participant Registration Component

The ParticipantRegistration component guides users through the tournament registration process:

- Multi-step form with progress indicator
- Personal information collection
- Skill level selection
- Terms and conditions agreement
- Payment method selection
- Confirmation screen with summary

The component validates input at each step and provides clear error messages when validation fails.

**Section sources**
- [ParticipantRegistration.tsx](file://frontend/src/pages/Tournaments/ParticipantRegistration.tsx#L1-L331)

### Public Tournament Page

The PublicTournamentPage component provides a read-only view of tournament information for prospective participants:

- Tournament details (name, dates, venue, entry fee)
- Registration status and participant count
- Rules and regulations
- Bracket preview
- Call-to-action for registration

This component serves as the public face of the tournament and encourages participation.

**Section sources**
- [PublicTournamentPage.tsx](file://frontend/src/pages/Tournaments/PublicTournamentPage.tsx#L1-L236)

## Integration with Other Modules

The Tournament Management module integrates with several other system modules to provide a comprehensive competition management solution.

### Booking Module Integration

The system integrates with the Booking module to manage venue allocation for tournament matches:

- Automatic court reservation when matches are scheduled
- Conflict detection to prevent double-booking
- Real-time availability checking
- Integration with venue operating hours
- Support for recurring bookings for multi-day tournaments

When a tournament bracket is generated, the system automatically creates bookings for all scheduled matches, ensuring that courts are reserved and available for competition.

**Section sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L315-L422)
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L292-L360)

### Payments Module Integration

The system integrates with the Payments module to handle entry fee collection:

- Secure payment processing for tournament registration
- Multiple payment method support
- Payment status tracking
- Refund processing for cancelled registrations
- Revenue reporting and reconciliation

When a participant registers for a tournament, the system initiates a payment transaction for the entry fee, updating the participant's payment status upon successful completion.

**Section sources**
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L71-L106)
- [ParticipantRegistration.tsx](file://frontend/src/pages/Tournaments/ParticipantRegistration.tsx#L1-L331)

### Marketing Module Integration

The system integrates with the Marketing module to promote tournaments:

- Automated campaign creation for upcoming tournaments
- Targeted messaging to relevant customer segments
- Voucher and discount code generation
- Social media sharing capabilities
- Performance tracking and analytics

The integration enables automated marketing workflows that promote tournaments to potential participants based on their interests, skill levels, and past participation.

**Section sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L28-L556)
- [PublicTournamentPage.tsx](file://frontend/src/pages/Tournaments/PublicTournamentPage.tsx#L1-L236)

## Scoring and Validation Rules

The Tournament Management module implements comprehensive scoring and validation rules to ensure fair and accurate competition management.

### Scoring Validation

The system validates match scores with the following rules:
- Scores must be non-negative integers
- At least one participant must have a higher score (no ties unless format allows)
- Scores cannot be modified after match completion
- Only authorized users can submit scores
- Score submission requires match to be in "InProgress" or "Scheduled" status

The UpdateScoreDto enforces these rules at the API level, while the frontend components provide appropriate input validation and user feedback.

### Bracket Integrity Rules

The system maintains bracket integrity through several validation rules:
- Participants cannot be added after bracket generation
- Seeding changes require bracket regeneration
- Match winners automatically advance to next round
- Bye matches are automatically created for uneven participant counts
- Schedule conflicts are prevented during match assignment

These rules ensure that the tournament progresses according to the selected format without compromising fairness or structure.

### Registration Validation

Participant registration is governed by the following rules:
- Registration must occur before the deadline
- Entry fee must be paid before seeding
- Maximum participant count cannot be exceeded
- Users cannot register for the same tournament twice
- Skill level must be specified for proper seeding

The system validates these rules at both the API and application levels, providing clear error messages when validation fails.

**Section sources**
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L71-L106)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs#L164-L171)
- [ParticipantRegistration.tsx](file://frontend/src/pages/Tournaments/ParticipantRegistration.tsx#L1-L331)

## Common Issues and Solutions

The Tournament Management module addresses several common tournament organization challenges with built-in solutions.

### Match Rescheduling

When matches need to be rescheduled due to unforeseen circumstances, the system provides tools to manage the process:

- Drag-and-drop scheduling interface
- Automatic conflict detection
- Participant notification system
- Venue availability checking
- Schedule optimization suggestions

The system maintains the integrity of the bracket while accommodating necessary changes, ensuring that the tournament can continue smoothly.

### Participant Withdrawals

When participants withdraw from a tournament, the system handles the situation appropriately:

- Automatic walkover assignment
- Prize money redistribution rules
- Bracket reseeding options
- Replacement participant management
- Communication templates for affected parties

The system provides administrators with options to handle withdrawals while maintaining fairness and competition integrity.

### Technical Issues

The system includes safeguards for common technical issues:

- Data backup and recovery procedures
- Real-time synchronization across devices
- Offline mode for score entry
- Audit logging for all changes
- Role-based access control

These features ensure that the tournament can continue even if technical issues arise, with proper safeguards to maintain data integrity.

**Section sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L1-L557)
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L1-L360)

## Conclusion

The Tournament Management module provides a comprehensive solution for organizing and running sports competitions within the CMS platform. With support for multiple tournament formats, robust bracket generation algorithms, and seamless integration with other system modules, it enables sports facilities to efficiently manage competitions from start to finish.

The system's well-designed domain model, comprehensive API endpoints, and intuitive frontend components create a cohesive experience for administrators, participants, and spectators alike. By addressing common tournament organization challenges with built-in solutions, the module reduces administrative overhead and enhances the overall competition experience.

Future enhancements could include live streaming integration, advanced analytics, mobile scoring applications, and AI-powered scheduling optimization to further improve the tournament management capabilities.

**Section sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs#L1-L557)
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs#L1-L360)
- [TournamentMediaController.cs](file://backend/CMS.API/Controllers/TournamentMediaController.cs#L1-L157)
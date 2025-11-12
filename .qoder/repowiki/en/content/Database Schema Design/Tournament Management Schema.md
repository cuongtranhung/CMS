# Tournament Management Schema

<cite>
**Referenced Files in This Document**   
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs)
- [TournamentEnums.cs](file://backend/CMS.Core/Enums/TournamentEnums.cs)
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs)
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs)
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs)
- [PrizesController.cs](file://backend/CMS.API/Controllers/PrizesController.cs)
- [DATABASE_TABLE_MAPPING_MODULES_5-10.md](file://backend/docs/DATABASE_TABLE_MAPPING_MODULES_5-10.md)
- [match_scores.sql](file://migrations/004_add_remaining_30_tables.sql)
- [CreateTournament.tsx](file://frontend/src/pages/Tournaments/CreateTournament.tsx)
- [BracketSingleElim.tsx](file://frontend/src/pages/Tournaments/BracketSingleElim.tsx)
- [BracketRoundRobin.tsx](file://frontend/src/pages/Tournaments/BracketRoundRobin.tsx)
- [MatchScheduling.tsx](file://frontend/src/pages/Tournaments/MatchScheduling.tsx)
- [PrizeDistribution.tsx](file://frontend/src/pages/Tournaments/PrizeDistribution.tsx)
- [tournamentService.ts](file://frontend/src/services/tournamentService.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Data Models](#core-data-models)
3. [Tournament Lifecycle](#tournament-lifecycle)
4. [Participant Entity and Relationships](#participant-entity-and-relationships)
5. [Match Entity and Scheduling](#match-entity-and-scheduling)
6. [Prize Distribution System](#prize-distribution-system)
7. [Indexing and Query Patterns](#indexing-and-query-patterns)
8. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive documentation for the tournament management system's data model, focusing on the Tournament, TournamentParticipant, Match, and Prize entities. The system supports multiple tournament formats including Single Elimination, Double Elimination, and Round Robin. The documentation covers the complete tournament lifecycle from creation to completion, including bracket generation, match scheduling, scoring, and prize distribution. The data model is designed to support efficient reporting through strategic indexing on tournament dates and participant counts.

## Core Data Models

The tournament management system is built around four primary entities: Tournament, TournamentParticipant, Match, and Prize. These entities are interconnected through well-defined relationships that support the complete tournament lifecycle.

```mermaid
erDiagram
TOURNAMENT {
uuid id PK
string name
string description
enum format
enum status
timestamp start_date
timestamp end_date
timestamp registration_deadline
decimal entry_fee
int max_participants
int current_participants
decimal total_prize_pool
uuid venue_id FK
timestamp created_at
timestamp updated_at
}
TOURNAMENT_PARTICIPANT {
uuid id PK
uuid tournament_id FK
uuid user_id FK
string team_name
int seed_number
timestamp registration_date
string status
timestamp created_at
timestamp updated_at
}
MATCH {
uuid id PK
uuid tournament_id FK
int round_number
int match_number
uuid participant1_id FK
uuid participant2_id FK
int participant1_score
int participant2_score
uuid winner_id FK
timestamp scheduled_time
timestamp start_time
timestamp end_time
enum status
uuid court_id FK
timestamp created_at
timestamp updated_at
}
PRIZE {
uuid id PK
uuid tournament_id FK
int position
string position_name
decimal amount
uuid winner_id FK
bool distributed
timestamp distributed_at
timestamp created_at
timestamp updated_at
}
USER {
uuid id PK
string name
string email
string phone
timestamp created_at
timestamp updated_at
}
COURT {
uuid id PK
string name
string type
bool active
timestamp created_at
timestamp updated_at
}
TOURNAMENT ||--o{ TOURNAMENT_PARTICIPANT : "contains"
TOURNAMENT ||--o{ MATCH : "has"
TOURNAMENT ||--o{ PRIZE : "has"
TOURNAMENT_PARTICIPANT }|--|| USER : "references"
MATCH }|--|| COURT : "assigned to"
MATCH }|--|| TOURNAMENT_PARTICIPANT : "participant1"
MATCH }|--|| TOURNAMENT_PARTICIPANT : "participant2"
PRIZE }|--|| TOURNAMENT_PARTICIPANT : "winner"
```

**Diagram sources**
- [DATABASE_TABLE_MAPPING_MODULES_5-10.md](file://backend/docs/DATABASE_TABLE_MAPPING_MODULES_5-10.md)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs)

**Section sources**
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs)
- [TournamentEnums.cs](file://backend/CMS.Core/Enums/TournamentEnums.cs)

## Tournament Lifecycle

The tournament lifecycle consists of several distinct phases: creation, registration, bracket generation, match scheduling, execution, and completion. Each phase is supported by specific data model features and business logic.

### Tournament Creation and Configuration
Tournaments are created with essential parameters including name, format, dates, entry fee, and prize pool. The system supports three tournament formats: Single Elimination, Double Elimination, and Round Robin. When creating a tournament, administrators specify the maximum number of participants and the registration deadline.

```mermaid
flowchart TD
A([Tournament Created]) --> B{Registration Open?}
B --> |Yes| C[Accept Registrations]
B --> |No| D[Registration Closed]
C --> E{Max Participants Reached?}
E --> |Yes| F[Registration Closed]
E --> |No| C
F --> G{Generate Bracket}
D --> G
G --> H[Schedule Matches]
H --> I[Execute Matches]
I --> J{All Matches Completed?}
J --> |No| I
J --> |Yes| K[Finalize Results]
K --> L[Distribute Prizes]
L --> M[Tournament Completed]
```

**Diagram sources**
- [TournamentsController.cs](file://backend/CMS.API/Controllers/TournamentsController.cs)
- [CreateTournament.tsx](file://frontend/src/pages/Tournaments/CreateTournament.tsx)

### Bracket Generation Logic
The system automatically generates tournament brackets based on the selected format and number of participants. For Single Elimination tournaments with 32 participants, the system creates a 5-round bracket with 31 matches (16 in round 1, 8 in round 2, 4 in round 3, 2 in round 4, and 1 final). The bracket generation algorithm ensures proper seeding and match sequencing.

For Round Robin tournaments, participants are divided into groups (e.g., 4 groups of 8 participants), and each participant plays against all others in their group. The top performers from each group advance to the playoff stage (Single Elimination).

```mermaid
graph TD
A[32 Participants] --> B[Generate Bracket]
B --> C{Format}
C --> |Single Elimination| D[Create 5 Rounds]
C --> |Round Robin| E[Divide into 4 Groups]
D --> F[Round 1: 16 Matches]
D --> G[Round 2: 8 Matches]
D --> H[Round 3: 4 Matches]
D --> I[Round 4: 2 Matches]
D --> J[Round 5: 1 Match]
E --> K[Group Stage: 28 Matches]
K --> L[Playoff Stage: 7 Matches]
F --> M[Schedule Matches]
G --> M
H --> M
I --> M
J --> M
L --> M
M --> N[Execute Tournament]
```

**Diagram sources**
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs)
- [BracketSingleElim.tsx](file://frontend/src/pages/Tournaments/BracketSingleElim.tsx)
- [BracketRoundRobin.tsx](file://frontend/src/pages/Tournaments/BracketRoundRobin.tsx)

**Section sources**
- [TournamentParticipantsController.cs](file://backend/CMS.API/Controllers/TournamentParticipantsController.cs)
- [BracketSingleElim.tsx](file://frontend/src/pages/Tournaments/BracketSingleElim.tsx)

## Participant Entity and Relationships

The TournamentParticipant entity serves as the bridge between the tournament system and the user management system. It establishes the relationship between a User and a Tournament, tracking participation details and status.

### Relationship to User and Membership
Each TournamentParticipant is associated with a User entity through the UserId foreign key. This relationship enables the system to verify user information, contact details, and membership status. While the current data model does not directly link TournamentParticipant to Membership, the UserId connection allows for indirect relationship through the User entity.

Participants may have different statuses throughout the tournament lifecycle: registered, confirmed, checked-in, playing, eliminated, or withdrawn. The system tracks registration date and seed number, which is used for bracket placement in seeded tournaments.

```mermaid
classDiagram
class TournamentParticipant {
+Guid Id
+Guid TournamentId
+Guid UserId
+string? TeamName
+int? SeedNumber
+DateTime RegistrationDate
+string Status
+DateTime CreatedAt
+DateTime UpdatedAt
}
class User {
+Guid Id
+string Name
+string Email
+string Phone
+DateTime CreatedAt
+DateTime UpdatedAt
}
class Membership {
+Guid Id
+Guid UserId
+Guid MembershipPlanId
+DateTime StartDate
+DateTime EndDate
+MembershipStatus Status
+int LoyaltyPoints
+decimal TotalSpent
}
TournamentParticipant --> User : "references"
User --> Membership : "has"
```

**Diagram sources**
- [DATABASE_TABLE_MAPPING_MODULES_5-10.md](file://backend/docs/DATABASE_TABLE_MAPPING_MODULES_5-10.md)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs)

**Section sources**
- [DATABASE_TABLE_MAPPING_MODULES_5-10.md](file://backend/docs/DATABASE_TABLE_MAPPING_MODULES_5-10.md)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs)

## Match Entity and Scheduling

The Match entity represents individual competition events within a tournament, capturing all relevant details including participants, scheduling, scoring, and court assignment.

### Match Attributes and Scoring
Each match has a unique identifier and is associated with a tournament through the TournamentId foreign key. Key attributes include:
- RoundNumber and MatchNumber for bracket positioning
- Participant1Id and Participant2Id for the competing participants
- ScheduledTime, StartTime, and EndTime for timing
- CourtId for court assignment
- Status (Scheduled, InProgress, Completed, Walkover, Cancelled)
- Scoring data for both participants

Scoring is tracked at both the match level and set level. The match_scores table records individual set scores, allowing for detailed score tracking across multiple sets. Each set has participant scores, a set winner, and duration in minutes.

```mermaid
erDiagram
MATCH {
uuid id PK
uuid tournament_id FK
int round_number
int match_number
uuid participant1_id FK
uuid participant2_id FK
int participant1_score
int participant2_score
uuid winner_id FK
timestamp scheduled_time
timestamp start_time
timestamp end_time
enum status
uuid court_id FK
timestamp created_at
timestamp updated_at
}
MATCH_SCORES {
uuid id PK
uuid match_id FK
int set_number
int participant1_score
int participant2_score
uuid set_winner_id FK
int set_duration_minutes
timestamp created_at
timestamp updated_at
}
MATCH ||--o{ MATCH_SCORES : "has"
```

**Diagram sources**
- [match_scores.sql](file://migrations/004_add_remaining_30_tables.sql)
- [TournamentDtos.cs](file://backend/CMS.Application/DTOs/TournamentDtos.cs)

### Court Assignment and Scheduling Logic
Matches are assigned to courts based on availability and tournament requirements. The scheduling system allows administrators to assign specific courts and times to matches. The system prevents scheduling conflicts by validating court availability before confirming assignments.

The scheduling workflow involves:
1. Generating unscheduled matches after bracket creation
2. Assigning courts and times through the scheduling interface
3. Updating match status from "Scheduled" to "InProgress" when matches begin
4. Recording scores and updating status to "Completed" when matches end

```mermaid
flowchart TD
A[Generate Bracket] --> B[Create Unscheduled Matches]
B --> C{Schedule Matches}
C --> D[Select Court]
D --> E[Select Time]
E --> F{Check Availability}
F --> |Available| G[Assign Match]
F --> |Unavailable| H[Select Different Time/Court]
G --> I[Update Match Status]
I --> J[Match Scheduled]
```

**Diagram sources**
- [MatchScheduling.tsx](file://frontend/src/pages/Tournaments/MatchScheduling.tsx)
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs)

**Section sources**
- [MatchScheduling.tsx](file://frontend/src/pages/Tournaments/MatchScheduling.tsx)
- [MatchesController.cs](file://backend/CMS.API/Controllers/MatchesController.cs)

## Prize Distribution System

The prize distribution system manages the allocation of rewards to tournament participants based on their final standings. The system supports flexible prize structures and tracks distribution status.

### Prize Structure and Distribution
Prizes are defined by position (1st, 2nd, 3rd, etc.), position name (e.g., "Vô địch", "Á quân"), and monetary amount. The total prize pool is typically funded by entry fees and additional sponsorships. The system allows administrators to set up prize structures before or after tournament completion.

Prize distribution occurs after tournament completion when final standings are determined. The system tracks whether each prize has been distributed and records the distribution date. The distribution process involves:
1. Selecting the prize to distribute
2. Choosing the recipient from participating users
3. Confirming the distribution
4. Updating prize status to "distributed"

```mermaid
flowchart TD
A[Setup Prize Structure] --> B{Tournament Completed?}
B --> |No| C[Wait for Completion]
B --> |Yes| D[Determine Final Standings]
D --> E{Distribute Prizes}
E --> F[Select Prize]
F --> G[Select Recipient]
G --> H[Confirm Distribution]
H --> I[Update Prize Status]
I --> J[Record Distribution Date]
J --> K{All Prizes Distributed?}
K --> |No| E
K --> |Yes| L[Tournament Finalized]
```

**Diagram sources**
- [PrizesController.cs](file://backend/CMS.API/Controllers/PrizesController.cs)
- [PrizeDistribution.tsx](file://frontend/src/pages/Tournaments/PrizeDistribution.tsx)

**Section sources**
- [PrizesController.cs](file://backend/CMS.API/Controllers/PrizesController.cs)
- [PrizeDistribution.tsx](file://frontend/src/pages/Tournaments/PrizeDistribution.tsx)

## Indexing and Query Patterns

The data model includes strategic indexing to support efficient reporting and common query patterns. These indexes optimize performance for frequently executed operations and analytical queries.

### Database Indexes
The following indexes are implemented to enhance query performance:
- idx_tournaments_dates: Index on StartDate and EndDate for date range queries
- idx_tournaments_status: Index on Status for filtering by tournament status
- idx_tournament_participants_count: Index on TournamentId and status for participant counting
- idx_matches_scheduled_time: Index on ScheduledTime for scheduling optimization
- idx_prizes_distributed: Index on distributed status for tracking distribution

```sql
-- Index on tournament dates for reporting
CREATE INDEX idx_tournaments_dates ON tournaments(start_date, end_date);

-- Index on tournament status for filtering
CREATE INDEX idx_tournaments_status ON tournaments(status);

-- Index on participant count for reporting
CREATE INDEX idx_tournament_participants_count ON tournament_participants(tournament_id, status);

-- Index on match scheduling for optimization
CREATE INDEX idx_matches_scheduled_time ON tournament_matches(scheduled_time, court_id);

-- Index on prize distribution status
CREATE INDEX idx_prizes_distributed ON prizes(tournament_id, distributed);
```

### Query Patterns
Common query patterns include:

**Leaderboard Generation:**
```sql
-- Round Robin standings query
SELECT 
    tp.id as participant_id,
    tp.user_name,
    COUNT(m.id) as matches_played,
    SUM(CASE WHEN m.winner_id = tp.id THEN 1 ELSE 0 END) as wins,
    SUM(CASE WHEN m.winner_id != tp.id AND (m.participant1_id = tp.id OR m.participant2_id = tp.id) THEN 1 ELSE 0 END) as losses,
    SUM(CASE WHEN m.winner_id = tp.id THEN 3 ELSE 0 END) as points
FROM tournament_participants tp
LEFT JOIN tournament_matches m ON (m.participant1_id = tp.id OR m.participant2_id = tp.id)
    AND m.tournament_id = :tournament_id
WHERE tp.tournament_id = :tournament_id
GROUP BY tp.id, tp.user_name
ORDER BY points DESC, wins DESC;
```

**Match Scheduling Optimization:**
```sql
-- Find available courts for scheduling
SELECT c.id, c.name, COUNT(m.id) as current_matches
FROM courts c
LEFT JOIN tournament_matches m ON c.id = m.court_id 
    AND m.scheduled_time BETWEEN :start_time AND :end_time
    AND m.status IN ('scheduled', 'in-progress')
WHERE c.venue_id = :venue_id 
    AND c.active = true
GROUP BY c.id, c.name
HAVING COUNT(m.id) = 0
ORDER BY c.name;
```

**Tournament Reporting:**
```sql
-- Tournament analytics query
SELECT 
    t.id,
    t.name,
    t.start_date,
    t.end_date,
    t.current_participants,
    t.max_participants,
    SUM(p.amount) as total_prize_pool,
    COUNT(m.id) as total_matches,
    COUNT(CASE WHEN m.status = 'completed' THEN 1 END) as completed_matches
FROM tournaments t
LEFT JOIN prizes p ON t.id = p.tournament_id
LEFT JOIN tournament_matches m ON t.id = m.tournament_id
WHERE t.start_date >= :start_date AND t.end_date <= :end_date
GROUP BY t.id, t.name, t.start_date, t.end_date, t.current_participants, t.max_participants
ORDER BY t.start_date DESC;
```

**Section sources**
- [DATABASE_TABLE_MAPPING_MODULES_5-10.md](file://backend/docs/DATABASE_TABLE_MAPPING_MODULES_5-10.md)
- [match_scores.sql](file://migrations/004_add_remaining_30_tables.sql)

## Conclusion
The tournament management schema provides a comprehensive data model for organizing and executing sports tournaments. The system supports multiple tournament formats with flexible bracket generation, detailed match tracking, and structured prize distribution. The relationship between TournamentParticipant and User enables integration with the broader user management system, while the inclusion of Membership data allows for enhanced participant insights. Strategic indexing on tournament dates and participant counts ensures optimal performance for reporting and analytical queries. The documented query patterns for leaderboard generation and match scheduling optimization demonstrate the system's capability to support complex tournament operations efficiently.
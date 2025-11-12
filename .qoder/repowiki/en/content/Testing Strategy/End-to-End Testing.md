# End-to-End Testing

<cite>
**Referenced Files in This Document**   
- [test-backend.ps1](file://test-backend.ps1)
- [test-backend.sh](file://test-backend.sh)
- [BookingFlow.tsx](file://frontend/src/pages/Public/BookingFlow.tsx)
- [CreateTournament.tsx](file://frontend/src/pages/Tournaments/CreateTournament.tsx)
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md)
- [VALIDATION_SUMMARY_MODULES_5-10.md](file://backend/docs/VALIDATION_SUMMARY_MODULES_5-10.md)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Current Testing Approach](#current-testing-approach)
3. [Critical User Journeys](#critical-user-journeys)
4. [Frontend-Backend Integration Testing](#frontend-backend-integration-testing)
5. [Test Data Setup and Browser Automation](#test-data-setup-and-browser-automation)
6. [Visual Regression Testing](#visual-regression-testing)
7. [Challenges and Solutions](#challenges-and-solutions)
8. [Future Integration Patterns](#future-integration-patterns)
9. [Conclusion](#conclusion)

## Introduction

End-to-end (E2E) testing in the Court Management System (CMS) is designed to validate complete user workflows across the entire technology stack, from UI interaction through backend processing to database persistence. These tests simulate real user behavior to ensure system reliability, data integrity, and functional correctness. The current testing strategy focuses on critical business workflows including customer booking, staff check-in/check-out, membership purchase, and tournament registration, with plans to enhance the testing framework through modern browser automation tools.

**Section sources**
- [MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md#L726-L741)
- [VALIDATION_SUMMARY_MODULES_5-10.md](file://backend/docs/VALIDATION_SUMMARY_MODULES_5-10.md#L292-L297)

## Current Testing Approach

The CMS currently employs a script-based testing approach using PowerShell and Bash scripts to validate backend API endpoints. The `test-backend.ps1` and `test-backend.sh` scripts provide basic health checks and endpoint validation for core API routes including venues, courts, and bookings. These scripts execute HTTP requests against the backend service running on localhost:5002 and verify responses through status codes and response content.

The testing process includes:
- Health endpoint verification (`/health`)
- Swagger UI accessibility check
- GET requests to core API endpoints (`/api/venues`, `/api/courts`, `/api/bookings`)
- Response validation and error handling

This approach provides basic smoke testing capabilities but lacks comprehensive coverage of complex user workflows, state management, and frontend interactions. The scripts serve as a foundation for API validation but do not simulate complete user journeys involving form submissions, authentication flows, or real-time updates.

```mermaid
flowchart TD
A[Start Test Script] --> B[Check Health Endpoint]
B --> C[Test Swagger UI]
C --> D[Test Venues Endpoint]
D --> E[Test Courts Endpoint]
E --> F[Test Bookings Endpoint]
F --> G[Display Results]
G --> H[Complete Testing]
```

**Diagram sources**
- [test-backend.ps1](file://test-backend.ps1#L11-L73)
- [test-backend.sh](file://test-backend.sh#L13-L71)

**Section sources**
- [test-backend.ps1](file://test-backend.ps1#L1-L73)
- [test-backend.sh](file://test-backend.sh#L1-L71)

## Critical User Journeys

### Customer Booking Flow

The customer booking journey is a critical workflow that spans multiple components and requires comprehensive E2E testing. The `BookingFlow.tsx` component implements a multi-step process that includes court selection, customer information collection, payment processing, and confirmation. This workflow involves:

1. Court and time slot selection with dynamic pricing (peak vs. off-peak hours)
2. Customer information validation (name, phone, email)
3. Multi-step form progression with state persistence
4. Payment method selection and processing
5. Booking confirmation with QR code generation

The booking flow maintains state in localStorage during the process and handles validation errors for required fields and data format compliance. Testing this journey requires simulating user interactions across all steps while verifying data consistency between frontend state, API requests, and database records.

**Section sources**
- [BookingFlow.tsx](file://frontend/src/pages/Public/BookingFlow.tsx#L78-L800)

### Staff Check-in/Check-out Process

The staff attendance workflow involves location-based verification through browser geolocation APIs. The check-in/check-out process validates staff presence at specific venues by capturing GPS coordinates during the check-in process. This workflow requires testing of:

- Geolocation permission handling
- GPS coordinate capture and validation
- Venue proximity verification
- Attendance record creation and persistence
- Shift management integration

The system must ensure that staff can only check in when physically present at the venue, preventing fraudulent attendance records.

### Membership Purchase

The membership purchase journey involves selecting a membership plan, applying voucher codes, choosing payment methods, and configuring auto-renewal options. This workflow requires testing of:

- Plan selection and pricing calculation
- Voucher code validation and discount application
- Payment fee calculation based on method
- Auto-renewal configuration
- Subscription start and end date calculation
- Confirmation and success state display

### Tournament Registration

The tournament registration process is a complex workflow that includes participant information collection, skill level selection, terms agreement, and payment processing. The `CreateTournament.tsx` component demonstrates the administrative side of tournament management, including:

- Tournament details configuration (name, dates, venue)
- Bracket type selection (single/double elimination, round-robin)
- Participant capacity and entry fee setup
- Prize pool configuration
- Rules and contact information

This workflow requires testing of form validation, state management across multiple steps, and proper data submission to backend services.

**Section sources**
- [CreateTournament.tsx](file://frontend/src/pages/Tournaments/CreateTournament.tsx#L1-L429)

## Frontend-Backend Integration Testing

E2E testing in CMS must validate the integration between frontend components and backend APIs across critical workflows. The testing approach should verify that:

1. Frontend form submissions generate correct API requests with proper authentication headers
2. Backend validation rules are enforced and error responses are properly handled by the frontend
3. Successful operations result in appropriate state updates and navigation
4. Database records are created/updated with correct data matching the user input
5. Real-time updates are properly propagated through SignalR connections

The `signalr.ts` service implements real-time communication for live updates across the application. Testing this integration requires verifying that:
- SignalR connections are established successfully
- Event handlers are properly registered for relevant events
- Real-time updates from the server are reflected in the UI
- Connection resilience features (automatic reconnection) function correctly
- Error handling for connection failures is implemented

```mermaid
sequenceDiagram
participant Browser as "Browser (Frontend)"
participant API as "Backend API"
participant DB as "Database"
participant SignalR as "SignalR Hub"
Browser->>API : POST /api/bookings (Create Booking)
API->>DB : Insert Booking Record
DB-->>API : Success
API->>SignalR : Broadcast Booking Created
SignalR->>Browser : bookingCreated Event
Browser->>Browser : Update UI with new booking
API-->>Browser : 201 Created Response
```

**Diagram sources**
- [signalr.ts](file://frontend/src/services/signalr.ts#L1-L44)
- [BookingFlow.tsx](file://frontend/src/pages/Public/BookingFlow.tsx#L230-L269)

**Section sources**
- [signalr.ts](file://frontend/src/services/signalr.ts#L1-L44)
- [vite-env.d.ts](file://frontend/src/vite-env.d.ts#L1-L11)

## Test Data Setup and Browser Automation

Effective E2E testing requires robust test data setup strategies that can create and manage test records across the system. The testing framework should support:

- Programmatic creation of test entities (venues, courts, staff, customers)
- Configuration of test-specific settings and feature flags
- Setup of complex relationships between entities (e.g., staff assigned to venues)
- Seeding of test data with realistic values
- Cleanup of test data after test execution

Browser automation should simulate real user interactions including:
- Form field filling with validation of input constraints
- Button clicks and navigation through multi-step processes
- File uploads (for tournament photos, certificates)
- Handling of modal dialogs and confirmation prompts
- Verification of UI state changes in response to user actions
- Testing of responsive design across different viewport sizes

Test data isolation is critical to prevent test interference, requiring either database transaction rollback after each test or the use of isolated test environments with dedicated databases.

## Visual Regression Testing

Visual regression testing ensures UI consistency across releases and prevents unintended visual changes. This testing approach should:
- Capture screenshots of key pages and components at various breakpoints
- Compare current renderings against baseline images
- Detect layout shifts, styling changes, and rendering issues
- Integrate with the CI/CD pipeline for automated visual validation
- Support testing of dynamic content states (loading, success, error)

Critical pages for visual regression testing include:
- Booking flow steps
- Tournament registration form
- Staff check-in interface
- Membership purchase confirmation
- Dashboard views with data visualizations

The testing framework should support both full-page screenshots and component-level snapshots to balance coverage and maintenance overhead.

## Challenges and Solutions

### Test Flakiness

E2E tests in CMS face several sources of flakiness:
- Network latency affecting API response times
- Asynchronous operations with variable completion times
- Race conditions in real-time updates
- External dependencies (geolocation, payment gateways)
- Database state inconsistencies

**Solutions:**
- Implement robust retry mechanisms for transient failures
- Use explicit waits instead of fixed timeouts
- Mock external dependencies where appropriate
- Ensure test data isolation and cleanup
- Implement test retry logic in the test runner

### Synchronization Issues

Synchronization challenges arise from:
- React state updates and re-renders
- API request/response timing
- SignalR real-time updates
- Browser rendering cycles

**Solutions:**
- Use waitFor utilities to wait for specific conditions
- Implement custom commands that wait for application state
- Mock time where appropriate to control asynchronous operations
- Use deterministic test data to ensure consistent timing

### Environment Configuration

Environment-specific challenges include:
- Different API base URLs across environments
- Authentication configuration variations
- Feature flag differences
- Database connection settings
- SignalR hub URL configuration

**Solutions:**
- Use environment variables for configuration (as seen in `vite-env.d.ts`)
- Implement configuration profiles for different environments
- Provide fallback values for local development
- Validate environment configuration at test startup

## Future Integration Patterns

### Cypress Integration

Cypress integration would provide a modern E2E testing framework with advantages including:
- Real-time reloads and time travel debugging
- Automatic waiting for commands and assertions
- Built-in spying, stubbing, and clock control
- Visual test runner with video recording
- Seamless integration with the existing React application

Cypress could be configured to:
- Intercept API calls for controlled responses
- Access application state directly for assertions
- Simulate various network conditions
- Test file upload functionality
- Validate accessibility compliance

### Playwright Integration

Playwright offers cross-browser testing capabilities with support for:
- Chromium, Firefox, and WebKit
- Mobile device emulation
- Network interception and mocking
- Automated screenshots and videos
- Parallel test execution

Playwright would enable testing of:
- Browser-specific rendering issues
- Mobile-responsive design
- Performance under different network conditions
- Cross-browser compatibility of JavaScript features

The integration would follow a phased approach:
1. Implement basic page navigation tests
2. Add form submission and validation tests
3. Incorporate API mocking for controlled testing
4. Add visual regression testing
5. Integrate with CI/CD pipeline
6. Implement parallel test execution

```mermaid
flowchart TD
A[Install Testing Framework] --> B[Configure Test Environment]
B --> C[Write Basic Navigation Tests]
C --> D[Add Form Interaction Tests]
D --> E[Implement API Mocking]
E --> F[Add Visual Regression Tests]
F --> G[Integrate with CI/CD]
G --> H[Optimize Test Execution]
H --> I[Monitor Test Reliability]
```

**Diagram sources**
- [MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md#L738-L741)
- [VALIDATION_SUMMARY_MODULES_5-10.md](file://backend/docs/VALIDATION_SUMMARY_MODULES_5-10.md#L292-L297)

**Section sources**
- [MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md#L726-L741)
- [VALIDATION_SUMMARY_MODULES_5-10.md](file://backend/docs/VALIDATION_SUMMARY_MODULES_5-10.md#L292-L297)

## Conclusion

The current E2E testing approach in CMS provides basic API validation through script-based testing but lacks comprehensive coverage of critical user workflows. To ensure system reliability and data integrity, the testing strategy should evolve to include modern browser automation frameworks like Cypress or Playwright that can simulate complete user journeys across the full stack.

Key priorities for enhancing the E2E testing framework include:
- Implementing comprehensive testing of critical workflows (booking, tournament registration, staff attendance)
- Establishing robust test data setup and cleanup procedures
- Adding visual regression testing to maintain UI consistency
- Addressing test flakiness through improved synchronization and retry mechanisms
- Integrating with the CI/CD pipeline for automated execution
- Expanding test coverage to include real-time updates via SignalR

By adopting a more sophisticated E2E testing approach, the CMS can ensure high-quality releases, reduce production issues, and maintain confidence in system functionality as new features are developed.

**Section sources**
- [MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md#L726-L741)
- [VALIDATION_SUMMARY_MODULES_5-10.md](file://backend/docs/VALIDATION_SUMMARY_MODULES_5-10.md#L292-L297)
# Unit Testing

<cite>
**Referenced Files in This Document**   
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs)
- [formatters.ts](file://frontend/src/utils/formatters.ts)
- [CMS.Tests.csproj](file://backend/CMS.Tests/CMS.Tests.csproj)
- [MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md)
- [VALIDATION_SUMMARY_MODULES_5-10.md](file://backend/docs/VALIDATION_SUMMARY_MODULES_5-10.md)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Backend Unit Testing with xUnit](#backend-unit-testing-with-xunit)
3. [Frontend Unit Testing with Jest](#frontend-unit-testing-with-jest)
4. [Test Organization and Naming Conventions](#test-organization-and-naming-conventions)
5. [Mocking Strategies](#mocking-strategies)
6. [Testing Business Logic Components](#testing-business-logic-components)
7. [Edge Case Testing](#edge-case-testing)
8. [Code Coverage Guidelines](#code-coverage-guidelines)
9. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive guidance on unit testing practices within the CMS application. It covers both backend and frontend testing strategies, focusing on the use of xUnit for .NET backend services and Jest for React frontend components. The document details best practices for writing isolated, fast, and deterministic tests for critical business logic components such as the MembershipProratedService and frontend formatters. It also outlines mocking strategies, test organization, naming conventions, and code coverage requirements to ensure high-quality, maintainable tests across the application.

## Backend Unit Testing with xUnit

The CMS backend utilizes xUnit as its primary unit testing framework for .NET components. The testing strategy focuses on achieving 80%+ code coverage for business logic, with particular emphasis on services, validators, and calculators. The CMS.Tests project is configured with xUnit, Moq for mocking, and FluentAssertions for more expressive assertions.

xUnit is used to test the core business logic in the CMS.Application layer, particularly services that handle complex calculations and business rules. The framework's attribute-based test discovery and parameterized testing capabilities make it well-suited for testing various scenarios with different input combinations. Tests are designed to be isolated and deterministic, ensuring consistent results across test runs.

**Section sources**
- [CMS.Tests.csproj](file://backend/CMS.Tests/CMS.Tests.csproj#L1-L32)
- [MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md#L716-L737)

## Frontend Unit Testing with Jest

The frontend testing strategy employs Jest as the primary testing framework for React components and utility functions. Jest provides a complete solution for testing React applications with built-in mocking, code coverage, and snapshot testing capabilities. The framework is configured to work with TypeScript and React, providing a seamless testing experience for the frontend codebase.

Jest is particularly effective for testing utility functions like those in the formatters.ts file, which handle data formatting for display. The framework's mocking capabilities allow for testing functions that depend on browser APIs or external libraries without requiring a full browser environment. Snapshot testing is used to ensure that UI components render consistently across test runs.

**Section sources**
- [package.json](file://frontend/package.json#L1-L48)
- [formatters.ts](file://frontend/src/utils/formatters.ts#L1-L37)

## Test Organization and Naming Conventions

The CMS application follows a consistent naming convention for unit tests to improve readability and maintainability. Tests are organized using the pattern MethodName_State_ExpectedBehavior, which clearly communicates the purpose of each test. This convention helps developers quickly understand what is being tested and the expected outcome.

For example, a test for the CalculateUpgradeProration method might be named CalculateUpgradeProration_WithRemainingDays_ReturnsCorrectAmountDue. This naming pattern makes it easy to identify the method being tested, the specific state or scenario, and the expected behavior. Tests are organized in a directory structure that mirrors the source code, making it easy to locate tests for specific components.

The test organization follows the same structure as the source code, with test files placed in corresponding directories within the test project. This approach ensures that tests are co-located with the components they test, improving maintainability and reducing the likelihood of tests being overlooked during refactoring.

**Section sources**
- [MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md#L716-L737)
- [VALIDATION_SUMMARY_MODULES_5-10.md](file://backend/docs/VALIDATION_SUMMARY_MODULES_5-10.md#L275-L292)

## Mocking Strategies

### Backend Mocking with Moq
The backend testing strategy uses Moq to create mock objects for dependencies in unit tests. Moq allows for the creation of mock implementations of interfaces, enabling isolated testing of services without relying on external dependencies or database connections. This is particularly important for testing services that depend on repositories or external APIs.

For example, when testing the MembershipProratedService, Moq can be used to create mock instances of any dependencies, allowing the service to be tested in isolation. This ensures that tests are fast and deterministic, as they do not rely on external systems that might be slow or unreliable. Moq also provides powerful verification capabilities, allowing tests to assert that specific methods were called with expected parameters.

### Frontend Mocking with Jest
The frontend testing strategy leverages Jest's built-in mocking capabilities to isolate components and utility functions. Jest provides several approaches to mocking, including manual mocks, mock functions, and module mocks. For utility functions like those in formatters.ts, Jest's mock functions can be used to verify that the functions are called with expected parameters and return the expected values.

For components that depend on external services or APIs, Jest's module mocking capabilities can be used to create mock implementations that return predefined data. This allows components to be tested in isolation without requiring a running backend server. Jest's timer mocking capabilities are also useful for testing components that use setTimeout or setInterval, allowing tests to advance timers programmatically without waiting for real time to pass.

**Section sources**
- [CMS.Tests.csproj](file://backend/CMS.Tests/CMS.Tests.csproj#L1-L32)
- [formatters.ts](file://frontend/src/utils/formatters.ts#L1-L37)

## Testing Business Logic Components

### Testing MembershipProratedService
The MembershipProratedService is a critical business logic component responsible for calculating prorated amounts when upgrading or downgrading membership plans. This service contains complex business rules that must be thoroughly tested to ensure accurate calculations in all scenarios.

Key aspects to test include:
- Upgrade proration calculations with remaining days
- Downgrade proration calculations with credit amounts
- Renewal calculations with discount application
- Edge cases such as expired memberships
- Boundary conditions around zero and negative values

Tests should verify that the service correctly calculates the unused amount from the current plan, the prorated cost of the new plan, and the resulting amount due or credit. The service's ability to handle edge cases, such as memberships that have already expired, should also be thoroughly tested.

```mermaid
flowchart TD
Start([CalculateUpgradeProration]) --> ValidateInput["Validate Input Parameters"]
ValidateInput --> HasRemainingDays{"Days Remaining > 0?"}
HasRemainingDays --> |No| ReturnFullPrice["Return Full New Plan Price"]
HasRemainingDays --> |Yes| CalculateUnused["Calculate Unused Amount"]
CalculateUnused --> CalculateProrated["Calculate Prorated New Plan Cost"]
CalculateProrated --> CalculateDue["Calculate Amount Due"]
CalculateDue --> RoundValues["Round Values to Nearest Integer"]
RoundValues --> GenerateDescription["Generate Description"]
GenerateDescription --> ReturnResult["Return ProratedCalculationDto"]
ReturnFullPrice --> End([Return Result])
ReturnResult --> End
```

**Diagram sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L14-L63)

### Testing Formatters
The formatters in frontend/utils are utility functions responsible for formatting data for display in the user interface. These functions include currency formatting, date formatting, phone number formatting, and other presentation-related transformations.

Key aspects to test include:
- Currency formatting with Vietnamese locale and VND currency
- Date and datetime formatting with Vietnamese locale
- Phone number formatting for Vietnamese numbers
- Edge cases such as null or undefined inputs
- Internationalization considerations

The formatCurrency function, for example, should be tested with various numeric inputs to ensure it correctly formats amounts using the Vietnamese locale and VND currency. Tests should verify that the function handles edge cases such as zero, negative numbers, and very large numbers correctly.

```mermaid
flowchart TD
Start([formatCurrency]) --> ValidateInput["Validate Input Parameter"]
ValidateInput --> CreateFormatter["Create Intl.NumberFormat"]
CreateFormatter --> ConfigureOptions["Configure: vi-VN, currency, VND"]
ConfigureOptions --> FormatAmount["Format Amount"]
FormatAmount --> ReturnResult["Return Formatted String"]
ReturnResult --> End([Return Result])
```

**Diagram sources**
- [formatters.ts](file://frontend/src/utils/formatters.ts#L3-L8)

**Section sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L14-L164)
- [formatters.ts](file://frontend/src/utils/formatters.ts#L1-L37)

## Edge Case Testing

### Proration Logic Edge Cases
Testing the proration logic requires careful consideration of edge cases that could lead to incorrect calculations or unexpected behavior. Key edge cases to test include:

- Memberships with zero remaining days (expired memberships)
- Memberships with one day remaining
- Upgrades from a higher-priced plan to a lower-priced plan
- Downgrades from a lower-priced plan to a higher-priced plan
- Plans with different durations (e.g., monthly vs. annual)
- Plans with zero price (free plans)
- Plans with very large prices (boundary testing)

These edge cases are critical to test because they represent scenarios where the proration calculations could produce incorrect results, potentially leading to financial discrepancies. Tests should verify that the service handles these edge cases correctly and produces mathematically accurate results.

### Pricing Rules and Validation Workflows
Pricing rules and validation workflows contain numerous edge cases that must be thoroughly tested. These include:

- Discount application with zero or negative discount percentages
- Tax calculations with different tax rates
- Validation of input parameters (null, empty, invalid values)
- Boundary conditions for numeric inputs
- Time-based pricing rules (peak vs. off-peak rates)
- Tiered pricing based on usage or volume

The validation workflows should be tested to ensure they correctly reject invalid inputs and accept valid ones. This includes testing both the happy path (valid inputs) and various error conditions (invalid inputs). Tests should verify that appropriate error messages are generated and that the system behaves predictably in error conditions.

**Section sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L14-L164)
- [formatters.ts](file://frontend/src/utils/formatters.ts#L1-L37)

## Code Coverage Guidelines

The CMS application targets 80%+ code coverage for business logic components and 70%+ coverage for API endpoints. The focus is on achieving high coverage for critical modules such as payment calculations, booking validations, and membership proration logic.

Coverage should be measured using tools like coverlet for the backend and Jest's built-in coverage reporting for the frontend. The coverage reports should be reviewed regularly to identify untested code paths and ensure that new code is adequately tested.

Particular attention should be paid to achieving high coverage for:
- Payment calculation logic
- Booking validation rules
- Membership proration calculations
- Data formatting functions
- Error handling and exception paths

The goal is not just to achieve a coverage percentage, but to ensure that the tests provide meaningful validation of the application's behavior. Tests should cover both the happy path and various error conditions to ensure the application behaves correctly in all scenarios.

**Section sources**
- [MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md#L716-L737)
- [VALIDATION_SUMMARY_MODULES_5-10.md](file://backend/docs/VALIDATION_SUMMARY_MODULES_5-10.md#L275-L292)

## Conclusion
The unit testing strategy for the CMS application emphasizes thorough testing of business logic components using appropriate tools and frameworks for both backend and frontend code. By following the guidelines outlined in this document, developers can create high-quality, maintainable tests that ensure the reliability and correctness of the application's critical functionality. The combination of xUnit and Moq for backend testing, and Jest for frontend testing, provides a robust foundation for building a comprehensive test suite that covers both the happy path and edge cases for key business logic components.
# Frontend Architecture

<cite>
**Referenced Files in This Document**   
- [App.tsx](file://frontend/src/App.tsx)
- [main.tsx](file://frontend/src/main.tsx)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx)
- [useAuth.ts](file://frontend/src/hooks/useAuth.ts)
- [api.ts](file://frontend/src/services/api.ts)
- [theme.ts](file://frontend/src/theme.ts)
- [MainLayout.tsx](file://frontend/src/components/layout/MainLayout.tsx)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [courtService.ts](file://frontend/src/services/courtService.ts)
- [paymentService.ts](file://frontend/src/services/paymentService.ts)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)
- [auth.ts](file://frontend/src/types/auth.ts)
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
The frontend architecture of the CMS application is built on React with TypeScript, utilizing Material-UI for UI components and React Router for navigation. The system implements a modular structure with feature-based organization, proper state management through Context API and custom hooks, and a robust service layer for API integration. The application supports both authenticated administrative functionality and public-facing user experiences with appropriate routing and access control.

## Project Structure
The frontend application follows a well-organized directory structure that separates concerns and groups functionality by feature domains. The src directory contains components, contexts, hooks, pages, services, types, and utilities, with a clear distinction between shared components and feature-specific implementations.

```mermaid
graph TD
A[src] --> B[components]
A --> C[contexts]
A --> D[hooks]
A --> E[pages]
A --> F[services]
A --> G[types]
A --> H[utils]
A --> I[App.tsx]
A --> J[main.tsx]
A --> K[theme.ts]
B --> L[common]
B --> M[layout]
B --> N[ProtectedRoute.tsx]
E --> O[Analytics]
E --> P[Bookings]
E --> Q[CRM]
E --> R[Courts]
E --> S[Inventory]
E --> T[Marketing]
E --> U[Memberships]
E --> V[Payments]
E --> W[Public]
E --> X[Staff]
E --> Y[Tournaments]
```

**Diagram sources**
- [App.tsx](file://frontend/src/App.tsx#L1-L524)

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L1-L524)

## Core Components
The application's core components include the main App component that orchestrates routing and layout, the AuthContext for authentication state management, and the service layer that handles API communication. The component hierarchy is designed to provide a consistent user experience while maintaining separation of concerns and reusability.

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L1-L524)
- [main.tsx](file://frontend/src/main.tsx#L1-L11)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L1-L104)

## Architecture Overview
The frontend architecture follows a layered approach with clear separation between presentation, state management, and data access layers. The application uses React's Context API for global state management, particularly for authentication state, while custom hooks provide a clean interface for consuming this state. The service layer abstracts API interactions, providing a consistent interface for data operations across different feature domains.

```mermaid
graph TD
A[UI Components] --> B[React Hooks]
B --> C[Context API]
A --> D[Service Layer]
D --> E[API Client]
E --> F[Backend API]
C --> G[Auth State]
D --> G
A --> H[Material-UI]
H --> I[Theming]
style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style C fill:#f96,stroke:#333
style D fill:#6f9,stroke:#333
style E fill:#69f,stroke:#333
```

**Diagram sources**
- [App.tsx](file://frontend/src/App.tsx#L1-L524)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L1-L104)
- [api.ts](file://frontend/src/services/api.ts#L1-L42)
- [theme.ts](file://frontend/src/theme.ts#L1-L41)

## Detailed Component Analysis

### Component Hierarchy and Routing
The application implements a comprehensive routing structure that separates public and protected routes, with appropriate access control for authenticated users. The routing configuration in App.tsx defines the navigation flow and component mapping for different application views.

```mermaid
graph TD
A[App] --> B[Router]
B --> C[Public Routes]
B --> D[Protected Routes]
C --> E[/home]
C --> F[/search]
C --> G[/venues/:id]
C --> H[/login]
D --> I[/dashboard]
D --> J[/courts]
D --> K[/bookings]
D --> L[/payments]
D --> M[/memberships]
D --> N[/customers]
D --> O[Placeholder Pages]
style C fill:#9f9,stroke:#333
style D fill:#f99,stroke:#333
```

**Diagram sources**
- [App.tsx](file://frontend/src/App.tsx#L1-L524)

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L1-L524)

### State Management with Context API and Custom Hooks
The authentication state is managed using React's Context API, with the AuthContext providing a centralized store for user authentication status and related operations. The useAuth hook provides a convenient interface for components to access authentication state and functions.

```mermaid
classDiagram
class AuthContextType {
+user : User | null
+isAuthenticated : boolean
+isLoading : boolean
+login(email : string, password : string) : Promise~void~
+logout() : void
}
class User {
+id : string
+email : string
+name : string
+role : string
}
class AuthProvider {
-user : User | null
-isLoading : boolean
+login(email : string, password : string) : Promise~void~
+logout() : void
}
class useAuth {
+() : AuthContextType
}
AuthProvider --> AuthContextType : "provides"
useAuth --> AuthContext : "consumes"
AuthProvider --> User : "manages"
```

**Diagram sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L1-L104)
- [useAuth.ts](file://frontend/src/hooks/useAuth.ts#L1-L37)
- [auth.ts](file://frontend/src/types/auth.ts#L1-L39)

**Section sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L1-L104)
- [useAuth.ts](file://frontend/src/hooks/useAuth.ts#L1-L37)

### Service Layer for API Integration
The service layer consists of multiple service modules (bookingService, courtService, paymentService, membershipService) that encapsulate API interactions for different feature domains. Each service provides a clean interface for data operations, handling HTTP requests and responses while abstracting the underlying API details.

```mermaid
classDiagram
class ApiService {
+api : AxiosInstance
+request interceptor
+response interceptor
}
class BookingService {
+getAll(query? : BookingQueryDto) : Promise~BookingDto[]~
+getById(id : string) : Promise~BookingDto~
+create(data : CreateBookingDto) : Promise~BookingDto~
+update(id : string, data : UpdateBookingDto) : Promise~BookingDto~
+cancel(id : string, reason : string) : Promise~BookingDto~
}
class CourtService {
+getAll() : Promise~CourtDto[]~
+getByVenue(venueId : string) : Promise~CourtDto[]~
+getById(id : string) : Promise~CourtDto~
+create(data : CreateCourtDto) : Promise~CourtDto~
+update(id : string, data : UpdateCourtDto) : Promise~CourtDto~
}
class PaymentService {
+getAll(query? : PaymentQueryDto) : Promise~{ data : PaymentDto[], total : number, page : number, pageSize : number }~
+getById(id : string) : Promise~PaymentDto~
+create(data : CreatePaymentDto) : Promise~PaymentDto~
+refund(id : string, data : RefundPaymentDto) : Promise~PaymentDto~
}
class MembershipService {
+getPlans(activeOnly : boolean) : Promise~MembershipPlanDto[]~
+getMembers(query? : MembershipQueryDto) : Promise~MembershipDto[]~
+createMember(data : CreateMembershipDto) : Promise~MembershipDto~
+updateMember(id : string, data : UpdateMembershipDto) : Promise~MembershipDto~
+freeze(memberId : string, days : number, reason? : string) : Promise~MembershipDto~
+upgrade(memberId : string, newPlanId : string) : Promise~MembershipDto~
}
ApiService <|-- BookingService
ApiService <|-- CourtService
ApiService <|-- PaymentService
ApiService <|-- MembershipService
```

**Diagram sources**
- [api.ts](file://frontend/src/services/api.ts#L1-L42)
- [bookingService.ts](file://frontend/src/services/bookingService.ts#L1-L181)
- [courtService.ts](file://frontend/src/services/courtService.ts#L1-L111)
- [paymentService.ts](file://frontend/src/services/paymentService.ts#L1-L285)
- [membershipService.ts](file://frontend/src/services/membershipService.ts#L1-L444)

**Section sources**
- [api.ts](file://frontend/src/services/api.ts#L1-L42)
- [bookingService.ts](file://frontend/src/services/bookingService.ts#L1-L181)
- [courtService.ts](file://frontend/src/services/courtService.ts#L1-L111)
- [paymentService.ts](file://frontend/src/services/paymentService.ts#L1-L285)
- [membershipService.ts](file://frontend/src/services/membershipService.ts#L1-L444)

### Layout Components and Theming
The application uses Material-UI for UI components and implements a consistent theme across all components. The MainLayout component provides a standard layout with header and sidebar, while the theme.ts file defines the application's visual style including palette, typography, and component overrides.

```mermaid
classDiagram
class MainLayout {
+mobileOpen : boolean
+handleDrawerToggle() : void
}
class Header {
+onMenuClick : function
}
class Sidebar {
+mobileOpen : boolean
+onDrawerToggle : function
}
class Theme {
+palette : Palette
+typography : Typography
+components : Components
}
class Palette {
+primary : Color
+secondary : Color
+background : Background
}
MainLayout --> Header
MainLayout --> Sidebar
MainLayout --> Theme
Header --> Sidebar : "communicates via props"
```

**Diagram sources**
- [MainLayout.tsx](file://frontend/src/components/layout/MainLayout.tsx#L1-L44)
- [theme.ts](file://frontend/src/theme.ts#L1-L41)

**Section sources**
- [MainLayout.tsx](file://frontend/src/components/layout/MainLayout.tsx#L1-L44)
- [theme.ts](file://frontend/src/theme.ts#L1-L41)

### Authentication Flow Implementation
The authentication flow is implemented using a combination of context, hooks, and protected routes. The AuthContext manages the authentication state, storing the user token in localStorage and providing login/logout functionality. The ProtectedRoute component ensures that only authenticated users can access certain routes, redirecting unauthenticated users to the login page.

```mermaid
sequenceDiagram
participant User
participant Login as Login Page
participant AuthContext
participant API as Backend API
participant ProtectedRoute
participant Dashboard
User->>Login : Enter credentials
Login->>AuthContext : Call login() with email/password
AuthContext->>API : POST /api/v1/auth/login
API-->>AuthContext : Return accessToken and user data
AuthContext->>AuthContext : Store token in localStorage
AuthContext->>AuthContext : Set axios Authorization header
AuthContext->>AuthContext : Update user state
AuthContext-->>Login : Login successful
Login->>User : Redirect to dashboard
User->>Dashboard : Navigate to protected route
Dashboard->>ProtectedRoute : Render protected content
ProtectedRoute->>AuthContext : Check isAuthenticated
AuthContext-->>ProtectedRoute : Return true
ProtectedRoute->>Dashboard : Render dashboard
User->>AuthContext : Call logout()
AuthContext->>AuthContext : Remove token from localStorage
AuthContext->>AuthContext : Clear axios Authorization header
AuthContext->>AuthContext : Clear user state
AuthContext-->>User : Logged out
```

**Diagram sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L1-L104)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L1-L58)
- [api.ts](file://frontend/src/services/api.ts#L1-L42)

**Section sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L1-L104)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L1-L58)

### UI Component Organization
The UI components are organized by feature domains and shared components. Feature-specific components are located in their respective page directories (e.g., Bookings, Payments, Memberships), while shared components are placed in the common directory for reuse across the application. This organization promotes code reuse and maintainability.

```mermaid
graph TD
A[components] --> B[common]
A --> C[layout]
A --> D[ProtectedRoute.tsx]
B --> E[EmptyState.tsx]
B --> F[LoadingSpinner.tsx]
B --> G[PageHeader.tsx]
B --> H[QRCodeWrapper.tsx]
B --> I[StatCard.tsx]
C --> J[Header.tsx]
C --> K[MainLayout.tsx]
C --> L[Sidebar.tsx]
M[pages] --> N[Bookings]
M --> O[Payments]
M --> P[Memberships]
M --> Q[Courts]
N --> R[BookingCalendarDay.tsx]
N --> S[BookingCalendarMonth.tsx]
N --> T[BookingCalendarWeek.tsx]
N --> U[BookingDetailModal.tsx]
O --> V[TransactionList.tsx]
O --> W[PaymentDashboard.tsx]
O --> X[ProcessPayment.tsx]
P --> Y[PlanList.tsx]
P --> Z[MemberDirectory.tsx]
P --> AA[MemberProfile.tsx]
Q --> AB[CourtList.tsx]
Q --> AC[CourtDetail.tsx]
Q --> AD[CourtStatus.tsx]
style B fill:#9f9,stroke:#333
style C fill:#9f9,stroke:#333
style N fill:#f99,stroke:#333
style O fill:#f99,stroke:#333
style P fill:#f99,stroke:#333
style Q fill:#f99,stroke:#333
```

**Diagram sources**
- [App.tsx](file://frontend/src/App.tsx#L1-L524)
- [components](file://frontend/src/components/)

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L1-L524)
- [components](file://frontend/src/components/)

## Dependency Analysis
The frontend application has a well-defined dependency structure with clear relationships between components, services, and external libraries. The application relies on React and React Router for core functionality, Material-UI for UI components, and Axios for HTTP requests.

```mermaid
graph TD
A[React] --> B[React Router]
A --> C[Material-UI]
A --> D[Axios]
B --> E[App.tsx]
C --> F[theme.ts]
C --> G[MainLayout.tsx]
C --> H[Header.tsx]
C --> I[Sidebar.tsx]
D --> J[api.ts]
J --> K[bookingService.ts]
J --> L[courtService.ts]
J --> M[paymentService.ts]
J --> N[membershipService.ts]
E --> O[AuthContext.tsx]
O --> P[useAuth.ts]
O --> Q[ProtectedRoute.tsx]
style A fill:#ff9,stroke:#333
style B fill:#9ff,stroke:#333
style C fill:#f9f,stroke:#333
style D fill:#9f9,stroke:#333
```

**Diagram sources**
- [package.json](file://frontend/package.json)
- [App.tsx](file://frontend/src/App.tsx#L1-L524)
- [main.tsx](file://frontend/src/main.tsx#L1-L11)

**Section sources**
- [package.json](file://frontend/package.json)
- [App.tsx](file://frontend/src/App.tsx#L1-L524)
- [main.tsx](file://frontend/src/main.tsx#L1-L11)

## Performance Considerations
The application implements several performance optimization techniques, including code splitting and lazy loading patterns. The routing structure naturally enables code splitting by feature, allowing the application to load only the necessary code for the current view. The use of React's lazy loading for components and Suspense for fallback content ensures a smooth user experience during navigation.

The service layer implements caching strategies through Axios interceptors, automatically attaching authentication tokens to requests and handling unauthorized responses by redirecting to the login page. This reduces the need for repeated authentication checks and improves the overall responsiveness of the application.

The component structure follows React best practices for performance, with proper use of memoization, useCallback, and useMemo hooks to prevent unnecessary re-renders. The use of Material-UI components ensures consistent performance across different views, with optimized rendering and accessibility features built-in.

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L1-L524)
- [api.ts](file://frontend/src/services/api.ts#L1-L42)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L1-L104)

## Troubleshooting Guide
When troubleshooting issues with the frontend application, consider the following common scenarios:

1. **Authentication issues**: Check that the access token is properly stored in localStorage and that the axios default headers are correctly set. Verify that the AuthContext is properly initialized and that the user state is being updated correctly.

2. **API connectivity problems**: Ensure that the API_BASE_URL environment variable is correctly configured and that the backend service is running. Check the network tab in browser developer tools to verify that requests are being sent and responses are being received.

3. **Routing issues**: Verify that the route paths in App.tsx match the expected URLs and that protected routes are properly wrapped with the ProtectedRoute component. Check that the BrowserRouter is correctly configured.

4. **State management problems**: Ensure that context providers are properly wrapped around the component tree and that custom hooks are only used within their respective provider components.

5. **Theming inconsistencies**: Verify that the ThemeProvider is wrapping the entire application and that the theme object in theme.ts is correctly configured with the desired palette, typography, and component overrides.

**Section sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L1-L104)
- [api.ts](file://frontend/src/services/api.ts#L1-L42)
- [App.tsx](file://frontend/src/App.tsx#L1-L524)
- [theme.ts](file://frontend/src/theme.ts#L1-L41)

## Conclusion
The frontend architecture of the CMS application demonstrates a well-structured, maintainable approach to building a complex React application. The use of TypeScript provides type safety and improved developer experience, while the modular organization by feature domains promotes code reuse and separation of concerns. The implementation of Context API for state management and custom hooks for encapsulating logic follows React best practices, creating a robust foundation for the application.

The service layer abstraction provides a clean interface for API integration, making it easier to maintain and extend the application's functionality. The use of Material-UI ensures a consistent, accessible user interface across all components, while the theming system allows for easy customization of the application's visual style.

Overall, the architecture balances flexibility and structure, providing a solid foundation for future development while maintaining good performance characteristics and a positive developer experience.
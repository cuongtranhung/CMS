# Routing and Navigation

<cite>
**Referenced Files in This Document**   
- [App.tsx](file://frontend/src/App.tsx)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx)
- [Sidebar.tsx](file://frontend/src/components/layout/Sidebar.tsx)
- [Homepage.tsx](file://frontend/src/pages/Public/Homepage.tsx)
- [NotFound.tsx](file://frontend/src/pages/NotFound.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Route Configuration](#route-configuration)
3. [Public and Protected Routes](#public-and-protected-routes)
4. [Navigation Structure](#navigation-structure)
5. [Route Parameters and Programmatic Navigation](#route-parameters-and-programmatic-navigation)
6. [Error Handling and Redirects](#error-handling-and-redirects)
7. [Best Practices and Future Extensions](#best-practices-and-future-extensions)

## Introduction
The CMS frontend application implements a comprehensive routing system using React Router v6 to manage navigation between public website pages and authenticated admin dashboard features. The routing architecture is designed to support both public access for venue discovery and booking, as well as protected access for administrative functions across multiple modules including courts, bookings, payments, memberships, and customer relationship management. This documentation details the implementation of the routing system, focusing on the App.tsx configuration, protected route handling, navigation patterns, and best practices for route organization.

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L1-L524)

## Route Configuration
The routing system is configured in App.tsx using React Router v6's Routes and Route components. The application defines a clear separation between public website routes and protected admin dashboard routes. Public routes include the homepage, venue search, availability calendar, booking flow, and membership information pages, while protected routes encompass all administrative functionality.

The route configuration follows a feature-based organization, with nested paths for each major module. For example, the courts module includes routes for court listing, detailed views, status monitoring, pricing rules, operating hours, maintenance scheduling, and analytics. Similarly, the bookings module provides routes for booking lists, calendar views (day, week, month), check-in/check-out functionality, conflict resolution, and waitlist management.

```mermaid
flowchart TD
A[/] --> B[/home]
A --> C[/login]
B --> D[/search]
B --> E[/venues/:id]
E --> F[/venues/:id/availability]
B --> G[/book]
G --> H[/booking/confirmation/:id]
B --> I[/my-bookings]
B --> J[/membership/plans]
J --> K[/membership/plans/:id]
J --> L[/membership/purchase]
B --> M[/my-membership]
C --> N[/dashboard]
N --> O[/courts]
O --> P[/courts/:id]
O --> Q[/courts/status]
O --> R[/courts/pricing]
O --> S[/courts/hours]
O --> T[/courts/features]
O --> U[/courts/maintenance]
U --> V[/courts/maintenance/history]
O --> W[/courts/analytics]
N --> X[/bookings]
X --> Y[/bookings/calendar]
Y --> Z[/bookings/calendar/week]
Y --> AA[/bookings/calendar/month]
X --> AB[/bookings/checkin]
X --> AC[/bookings/conflicts]
X --> AD[/bookings/waitlist]
```

**Diagram sources**
- [App.tsx](file://frontend/src/App.tsx#L98-L515)

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L98-L515)

## Public and Protected Routes
The routing system distinguishes between public and protected routes, with the latter requiring authentication. Public routes are accessible without login and include the homepage, venue search, availability calendar, booking flow, and membership information pages. These routes are designed for potential customers to discover venues, check availability, and book courts.

Protected routes are wrapped with the ProtectedRoute component, which verifies authentication status before rendering the requested page. The ProtectedRoute component, defined in ProtectedRoute.tsx, checks the user's authentication status using the useAuth hook from AuthContext. If the user is not authenticated, they are redirected to the login page. During the authentication check, a loading spinner is displayed to provide visual feedback.

```mermaid
sequenceDiagram
participant User
participant App as App.tsx
participant ProtectedRoute
participant AuthContext
participant Page
User->>App : Navigate to protected route
App->>ProtectedRoute : Render ProtectedRoute wrapper
ProtectedRoute->>AuthContext : Check authentication status
AuthContext-->>ProtectedRoute : Return isLoading, isAuthenticated, user
alt isLoading
ProtectedRoute->>User : Display loading spinner
else not isAuthenticated
ProtectedRoute->>User : Redirect to /login
else isAuthenticated
ProtectedRoute->>Page : Render requested page
Page-->>User : Display page content
end
```

**Diagram sources**
- [App.tsx](file://frontend/src/App.tsx#L110-L515)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L1-L58)

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L110-L515)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L1-L58)

## Navigation Structure
The application's navigation is primarily managed through the Sidebar component, which provides a consistent navigation interface for authenticated users. The sidebar displays a list of main modules including Dashboard, Courts, Bookings, Payments, Memberships, Customers, Tournaments, Staff, Inventory, Analytics, and Marketing. Each module is represented with an icon and label, and some modules may have nested sub-routes.

The Sidebar component uses the useNavigate and useLocation hooks from React Router to manage navigation and highlight the currently active route. When a user clicks on a menu item, the navigate function is called with the corresponding route path. The component also handles responsive design, with a temporary drawer on mobile devices and a permanent drawer on desktop screens.

```mermaid
graph TD
A[Sidebar] --> B[Dashboard]
A --> C[Courts]
A --> D[Bookings]
A --> E[Payments]
A --> F[Memberships]
A --> G[Customers]
A --> H[Tournaments]
A --> I[Staff]
A --> J[Inventory]
A --> K[Analytics]
A --> L[Marketing]
C --> C1[Court List]
C --> C2[Court Detail]
C --> C3[Status]
C --> C4[Pricing]
C --> C5[Operating Hours]
C --> C6[Features]
C --> C7[Maintenance]
C --> C8[Maintenance History]
C --> C9[Court Analytics]
D --> D1[Booking List]
D --> D2[Calendar]
D --> D3[Week View]
D --> D4[Month View]
D --> D5[Check-in/Check-out]
D --> D6[Conflicts]
D --> D7[Waitlist]
```

**Diagram sources**
- [Sidebar.tsx](file://frontend/src/components/layout/Sidebar.tsx#L1-L236)

**Section sources**
- [Sidebar.tsx](file://frontend/src/components/layout/Sidebar.tsx#L1-L236)

## Route Parameters and Programmatic Navigation
The routing system utilizes route parameters to handle dynamic content, particularly for entity-specific views. Route parameters are implemented using the colon syntax in route paths, such as "/courts/:id" for court details and "/payments/invoices/:id" for invoice details. These parameters can be accessed within components using the useParams hook from React Router.

Programmatic navigation is implemented throughout the application using the useNavigate hook. This approach is used for form submissions, button clicks, and other user interactions that require navigation to different routes. For example, the homepage's search functionality constructs a query string from search parameters and navigates to the search results page. Similarly, the NotFound component includes a button that programmatically navigates back to the dashboard.

```mermaid
flowchart TD
A[Component] --> B{Navigation Trigger}
B --> C[Form Submission]
B --> D[Button Click]
B --> E[State Change]
C --> F[useNavigate Hook]
D --> F
E --> F
F --> G[Construct Path]
G --> H[Navigation]
H --> I[Route Match]
I --> J[Render Component]
```

**Diagram sources**
- [App.tsx](file://frontend/src/App.tsx#L127-L133)
- [Homepage.tsx](file://frontend/src/pages/Public/Homepage.tsx#L1-L474)
- [NotFound.tsx](file://frontend/src/pages/NotFound.tsx#L1-L35)

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L127-L133)
- [Homepage.tsx](file://frontend/src/pages/Public/Homepage.tsx#L1-L474)
- [NotFound.tsx](file://frontend/src/pages/NotFound.tsx#L1-L35)

## Error Handling and Redirects
The routing system includes comprehensive error handling and redirect strategies. A catch-all route with the path "*" is configured to handle invalid URLs by rendering the NotFound component. This component displays a user-friendly 404 error message and provides a button to navigate back to the dashboard.

The application also implements a redirect strategy from the root path ("/") to the homepage ("/home"). This ensures that users are directed to meaningful content when accessing the application's base URL. Additionally, the ProtectedRoute component handles authentication-related redirects, sending unauthenticated users to the login page and displaying a 403 error for users without sufficient permissions.

```mermaid
flowchart TD
A[User Request] --> B{Route Match?}
B --> |Yes| C[Render Component]
B --> |No| D{Is Root Path?}
D --> |Yes| E[Redirect to /home]
D --> |No| F[Render NotFound]
F --> G[Display 404 Message]
G --> H[Dashboard Button]
H --> I[useNavigate to /dashboard]
C --> J{Protected Route?}
J --> |Yes| K[Check Authentication]
K --> |Not Authenticated| L[Redirect to /login]
K --> |Insufficient Permissions| M[Display 403 Error]
K --> |Authenticated| N[Render Component]
```

**Diagram sources**
- [App.tsx](file://frontend/src/App.tsx#L511-L515)
- [NotFound.tsx](file://frontend/src/pages/NotFound.tsx#L1-L35)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L1-L58)

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L511-L515)
- [NotFound.tsx](file://frontend/src/pages/NotFound.tsx#L1-L35)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L1-L58)

## Best Practices and Future Extensions
The routing implementation follows several best practices for maintainability and scalability. Route definitions are organized by feature modules, making it easy to locate and modify routes related to specific functionality. The use of the ProtectedRoute wrapper ensures consistent authentication handling across all protected routes, reducing code duplication and potential security vulnerabilities.

For future extensions, the routing system could benefit from lazy loading of route components to improve initial load performance. This could be implemented using React's lazy import and Suspense components. Additionally, role-based access control could be enhanced by expanding the allowedRoles parameter in the ProtectedRoute component to support more granular permission levels.

The current implementation includes placeholder pages for modules that are not yet fully implemented (Tournaments, Staff, Inventory, Analytics, Marketing). These placeholders follow a consistent pattern using the PlaceholderPage component, which displays a loading message in Vietnamese. As these modules are developed, their routes can be updated to point to actual implementation components while maintaining the existing route structure.

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L77-L89)
- [App.tsx](file://frontend/src/App.tsx#L470-L508)
# State Management

<cite>
**Referenced Files in This Document**   
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx)
- [useAuth.ts](file://frontend/src/hooks/useAuth.ts)
- [auth.ts](file://frontend/src/types/auth.ts)
- [Login.tsx](file://frontend/src/pages/Login.tsx)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx)
- [api.ts](file://frontend/src/services/api.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [State Shape and Context Definition](#state-shape-and-context-definition)
3. [AuthProvider Implementation](#authprovider-implementation)
4. [Authentication Flow](#authentication-flow)
5. [useAuth Hook](#useauth-hook)
6. [Persistence and Token Management](#persistence-and-token-management)
7. [Protected Route Implementation](#protected-route-implementation)
8. [Component Consumption Examples](#component-consumption-examples)
9. [Performance Considerations](#performance-considerations)
10. [Best Practices for Extension](#best-practices-for-extension)

## Introduction
The CMS frontend application implements a robust state management system for authentication using React Context API. This system provides a centralized mechanism to manage user authentication state across the entire application, ensuring consistent access to authentication data and methods. The implementation consists of an AuthContext provider, a custom useAuth hook, and supporting types that define the authentication state shape. This documentation details how the system maintains authentication state through page navigation, validates access on protected routes, and provides a clean interface for components to interact with authentication functionality.

## State Shape and Context Definition
The authentication state is defined through TypeScript interfaces that specify the structure of user data and the authentication context. The User interface includes essential properties such as id, email, name, and role, while the AuthContextType interface defines the complete shape of the authentication context, including the user object, authentication status flags, and authentication methods.

```mermaid
erDiagram
USER {
string id PK
string email
string name
string role
}
AUTH_CONTEXT {
User user
boolean isAuthenticated
boolean isLoading
function login
function logout
}
USER ||--o{ AUTH_CONTEXT : "contained in"
```

**Diagram sources**
- [auth.ts](file://frontend/src/types/auth.ts#L3-L13)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L11-L16)

**Section sources**
- [auth.ts](file://frontend/src/types/auth.ts#L1-L38)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L4-L16)

## AuthProvider Implementation
The AuthProvider component serves as the central state management container for authentication data. It uses React's useState hook to maintain the user object and loading state, and useEffect to check for existing authentication tokens when the application mounts. The provider initializes with isLoading set to true and user set to null, ensuring components can respond appropriately to the authentication initialization process.

```mermaid
flowchart TD
A[AuthProvider Mount] --> B{Token in localStorage?}
B --> |Yes| C[Set axios Authorization Header]
C --> D[Call verifyToken API]
D --> E{Valid Token?}
E --> |Yes| F[Set User State]
E --> |No| G[Clear Token]
B --> |No| H[Skip Verification]
F --> I[Set isLoading to false]
G --> I
H --> I
I --> J[Provide Context Value]
```

**Diagram sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L25-L44)

**Section sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L24-L94)

## Authentication Flow
The authentication system implements a complete flow for user login and logout operations. The login process involves making an API call to the authentication endpoint with user credentials, storing the received access token in localStorage, setting the authorization header for axios, and updating the user state. The logout process clears the token from localStorage, removes the authorization header, and resets the user state to null.

```mermaid
sequenceDiagram
participant Component
participant AuthContext
participant API
participant Storage
Component->>AuthContext : login(email, password)
AuthContext->>API : POST /api/v1/auth/login
API-->>AuthContext : accessToken, userData
AuthContext->>Storage : localStorage.setItem('accessToken')
AuthContext->>AuthContext : Set axios Authorization Header
AuthContext->>AuthContext : setUser(userData)
AuthContext-->>Component : Success
Component->>AuthContext : logout()
AuthContext->>Storage : localStorage.removeItem('accessToken')
AuthContext->>AuthContext : Remove axios Authorization Header
AuthContext->>AuthContext : setUser(null)
```

**Diagram sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L54-L83)

**Section sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L54-L83)
- [Login.tsx](file://frontend/src/pages/Login.tsx#L71-L99)

## useAuth Hook
The useAuth custom hook provides a clean and type-safe interface for components to access the authentication context. It uses React's useContext hook to consume the AuthContext and includes error handling to ensure the hook is used within an AuthProvider. The hook returns the complete authentication context, allowing components to access user data and authentication methods directly.

```mermaid
classDiagram
class useAuth {
+() : AuthContextType
}
class AuthContext {
+user : User | null
+isAuthenticated : boolean
+isLoading : boolean
+login(email : string, password : string) : Promise~void~
+logout() : void
}
useAuth --> AuthContext : "uses useContext"
```

**Diagram sources**
- [useAuth.ts](file://frontend/src/hooks/useAuth.ts#L24-L35)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L96-L102)

**Section sources**
- [useAuth.ts](file://frontend/src/hooks/useAuth.ts#L1-L36)

## Persistence and Token Management
The authentication system maintains state persistence across page refreshes by storing the access token in localStorage. When the application initializes, the AuthProvider checks for an existing token and attempts to verify it with the backend API. If the token is valid, the user state is restored; if invalid, the token is cleared. Additionally, axios interceptors are configured to automatically include the authorization header in all outgoing requests and handle 401 responses by redirecting to the login page.

```mermaid
flowchart TD
A[Page Load] --> B[Check localStorage for accessToken]
B --> C{Token Exists?}
C --> |Yes| D[Set axios Authorization Header]
D --> E[Call /api/v1/auth/me]
E --> F{Valid Response?}
F --> |Yes| G[Set User State]
F --> |No| H[Clear Token and Headers]
C --> |No| I[Proceed with null user]
G --> J[Complete Initialization]
H --> J
I --> J
```

**Diagram sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L30-L43)
- [api.ts](file://frontend/src/services/api.ts#L15-L38)

**Section sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L30-L52)
- [api.ts](file://frontend/src/services/api.ts#L1-L41)

## Protected Route Implementation
The ProtectedRoute component leverages the authentication context to control access to restricted application areas. It consumes the authentication state to determine whether to render the protected content, show a loading spinner, redirect to login, or display a permission error. The component supports role-based access control by accepting an optional allowedRoles prop that restricts access to users with specific roles.

```mermaid
flowchart TD
A[ProtectedRoute Render] --> B{isLoading?}
B --> |Yes| C[Show Loading Spinner]
B --> |No| D{isAuthenticated?}
D --> |No| E[Redirect to /login]
D --> |Yes| F{allowedRoles specified?}
F --> |No| G[Render Children]
F --> |Yes| H{User has required role?}
H --> |Yes| G
H --> |No| I[Show 403 Error]
```

**Diagram sources**
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L10-L56)

**Section sources**
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L1-L58)

## Component Consumption Examples
Components consume the authentication context through the useAuth hook, which provides access to user data and authentication methods. The Login component demonstrates how to handle form submission with authentication, manage loading states, and handle authentication errors. Components can check authentication status, access user information, and invoke login/logout operations through the hook's returned values.

```mermaid
sequenceDiagram
participant LoginComponent
participant useAuthHook
participant AuthContext
LoginComponent->>useAuthHook : useAuth()
useAuthHook->>AuthContext : useContext(AuthContext)
AuthContext-->>useAuthHook : Return context value
useAuthHook-->>LoginComponent : {user, isAuthenticated, isLoading, login, logout}
LoginComponent->>LoginComponent : Handle form submission
LoginComponent->>useAuthHook : login(email, password)
useAuthHook->>AuthContext : Call login function
```

**Diagram sources**
- [Login.tsx](file://frontend/src/pages/Login.tsx#L47-L99)
- [useAuth.ts](file://frontend/src/hooks/useAuth.ts#L24-L35)

**Section sources**
- [Login.tsx](file://frontend/src/pages/Login.tsx#L1-L310)

## Performance Considerations
The authentication context implementation considers performance by minimizing unnecessary re-renders. Since the context value object contains function references that don't change between renders, components that consume the context won't re-render unless the user or isLoading state changes. The implementation avoids storing derived values in state by calculating isAuthenticated as !!user, ensuring consistency without additional state management overhead. For applications with multiple context providers, this authentication context could be memoized or combined with other providers to reduce the component tree nesting depth.

**Section sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L86-L91)

## Best Practices for Extension
To extend the context system with additional global state, consider creating separate context providers for different state domains rather than adding unrelated state to the authentication context. For complex state management needs, consider integrating Redux or Zustand while maintaining the existing authentication context interface. When adding new authentication-related functionality, update the AuthContextType interface and ensure all implementations adhere to the contract. For improved type safety, consider using a reducer pattern with TypeScript discriminated unions for authentication state transitions.

**Section sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L11-L16)
- [auth.ts](file://frontend/src/types/auth.ts#L24-L31)
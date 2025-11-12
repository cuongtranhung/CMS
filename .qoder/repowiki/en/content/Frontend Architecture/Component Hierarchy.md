# Component Hierarchy

<cite>
**Referenced Files in This Document**   
- [App.tsx](file://frontend/src/App.tsx)
- [MainLayout.tsx](file://frontend/src/components/layout/MainLayout.tsx)
- [Header.tsx](file://frontend/src/components/layout/Header.tsx)
- [Sidebar.tsx](file://frontend/src/components/layout/Sidebar.tsx)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx)
- [EmptyState.tsx](file://frontend/src/components/common/EmptyState.tsx)
- [LoadingSpinner.tsx](file://frontend/src/components/common/LoadingSpinner.tsx)
- [StatCard.tsx](file://frontend/src/components/common/StatCard.tsx)
- [PageHeader.tsx](file://frontend/src/components/common/PageHeader.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Layout Structure](#layout-structure)
3. [Shared UI Components](#shared-ui-components)
4. [Component Composition Patterns](#component-composition-patterns)
5. [Authentication Enforcement](#authentication-enforcement)
6. [Routing and Feature Integration](#routing-and-feature-integration)
7. [Component Creation Guidelines](#component-creation-guidelines)

## Introduction
This document provides comprehensive documentation for the React component hierarchy in the CMS frontend application. It details the architectural patterns, shared components, and composition strategies used throughout the system to maintain consistency and reusability across the application.

## Layout Structure
The CMS frontend employs a consistent layout structure across all protected pages using three core components: MainLayout, Header, and Sidebar. These components work together to provide a unified user interface with navigation, branding, and responsive behavior.

The MainLayout component serves as the primary container that orchestrates the positioning of the Header and Sidebar components while providing appropriate spacing for the main content area. It manages the mobile navigation state through the mobileOpen flag and coordinates the drawer toggle functionality between the Header and Sidebar.

```mermaid
graph TD
A[MainLayout] --> B[Header]
A --> C[Sidebar]
A --> D[Main Content Area]
B --> E[Menu Button]
B --> F[Logo]
B --> G[User Profile]
C --> H[Navigation Menu]
C --> I[Logo]
```

**Diagram sources**
- [MainLayout.tsx](file://frontend/src/components/layout/MainLayout.tsx#L12-L40)
- [Header.tsx](file://frontend/src/components/layout/Header.tsx#L26-L106)
- [Sidebar.tsx](file://frontend/src/components/layout/Sidebar.tsx#L116-L234)

**Section sources**
- [MainLayout.tsx](file://frontend/src/components/layout/MainLayout.tsx#L12-L40)
- [Header.tsx](file://frontend/src/components/layout/Header.tsx#L26-L106)
- [Sidebar.tsx](file://frontend/src/components/layout/Sidebar.tsx#L116-L234)

## Shared UI Components
The CMS frontend includes a collection of reusable UI components in the common directory that promote design consistency across the application. These components abstract common UI patterns and can be easily composed to build feature pages.

### EmptyState
The EmptyState component displays a visual representation when no data is available. It includes an icon, title, optional description, and an optional action button. This component ensures a consistent user experience when data sets are empty.

**Section sources**
- [EmptyState.tsx](file://frontend/src/components/common/EmptyState.tsx#L14-L56)

### LoadingSpinner
The LoadingSpinner component provides visual feedback during data loading operations. It can be displayed in full-screen mode or as an inline spinner with an optional message. This component is used throughout the application to indicate asynchronous operations.

**Section sources**
- [LoadingSpinner.tsx](file://frontend/src/components/common/LoadingSpinner.tsx#L8-L31)

### StatCard
The StatCard component displays key metrics in a consistent format with a title, value, icon, and optional trend indicator. It supports color customization and is used extensively in dashboard and analytics pages to present important business metrics.

**Section sources**
- [StatCard.tsx](file://frontend/src/components/common/StatCard.tsx#L12-L64)

### PageHeader
The PageHeader component provides a standardized header for pages, including a title, subtitle, breadcrumbs, and optional action elements. It ensures consistent page titling and navigation patterns across the application.

**Section sources**
- [PageHeader.tsx](file://frontend/src/components/common/PageHeader.tsx#L17-L64)

## Component Composition Patterns
The CMS frontend follows a composition-based approach to build feature pages from smaller, reusable components. This pattern promotes code reuse, maintainability, and consistent UI design across the application.

Feature pages are typically composed of:
1. A PageHeader component for the page title and navigation
2. A main content area containing specialized components for the feature
3. Shared UI components like StatCard, EmptyState, or LoadingSpinner as needed
4. Action buttons or forms integrated into the header or content area

This composition pattern allows developers to build complex pages by combining simple, focused components rather than creating monolithic page components.

**Section sources**
- [PageHeader.tsx](file://frontend/src/components/common/PageHeader.tsx#L17-L64)
- [StatCard.tsx](file://frontend/src/components/common/StatCard.tsx#L12-L64)
- [EmptyState.tsx](file://frontend/src/components/common/EmptyState.tsx#L14-L56)
- [LoadingSpinner.tsx](file://frontend/src/components/common/LoadingSpinner.tsx#L8-L31)

## Authentication Enforcement
The ProtectedRoute component enforces authentication requirements across the application by wrapping protected routes in the routing configuration. It handles three distinct states: loading, unauthenticated, and unauthorized.

When a user attempts to access a protected route, the component checks the authentication status through the useAuth hook. If authentication is still being determined, it displays a loading spinner. If the user is not authenticated, it redirects to the login page. If role-based access control is specified and the user lacks the required role, it displays a 403 access denied message.

```mermaid
flowchart TD
A[ProtectedRoute] --> B{Loading?}
B --> |Yes| C[Show Loading Spinner]
B --> |No| D{Authenticated?}
D --> |No| E[Redirect to Login]
D --> |Yes| F{Has Required Role?}
F --> |No| G[Show 403 Access Denied]
F --> |Yes| H[Render Children]
```

**Diagram sources**
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L10-L56)

**Section sources**
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L10-L56)

## Routing and Feature Integration
The App.tsx file contains the routing configuration that integrates feature modules with the global layout system. All protected routes are wrapped with the ProtectedRoute component and rendered within the MainLayout component to ensure consistent UI scaffolding.

The routing configuration demonstrates component nesting by importing feature pages and composing them with layout and protection components. Public routes (such as the homepage and booking flow) do not require authentication, while administrative routes require authentication and are wrapped with the ProtectedRoute component.

```mermaid
graph TD
A[App] --> B[Router]
B --> C[AuthProvider]
C --> D[Routes]
D --> E[Public Routes]
D --> F[Protected Routes]
F --> G[ProtectedRoute]
G --> H[MainLayout]
H --> I[Feature Page]
```

**Diagram sources**
- [App.tsx](file://frontend/src/App.tsx#L91-L523)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L10-L56)
- [MainLayout.tsx](file://frontend/src/components/layout/MainLayout.tsx#L12-L40)

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L91-L523)

## Component Creation Guidelines
When creating new components for the CMS frontend, follow these guidelines to maintain consistency with existing patterns:

1. **Location**: Place new components in appropriate directories:
   - Layout components in `components/layout/`
   - Shared UI components in `components/common/`
   - Feature-specific components in the relevant pages directory

2. **Naming**: Use PascalCase for component names and include the `.tsx` extension.

3. **Props**: Define component props using TypeScript interfaces with clear, descriptive names.

4. **Composition**: Build complex components by composing simpler ones rather than creating monolithic components.

5. **Styling**: Use MUI's sx prop for styling to ensure consistency with the design system.

6. **Reusability**: Design components to be reusable by parameterizing behavior through props.

7. **Documentation**: Include JSDoc comments for component props to document their purpose and usage.

Following these guidelines ensures that new components integrate seamlessly with the existing component hierarchy and maintain the application's design consistency.

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L91-L523)
- [MainLayout.tsx](file://frontend/src/components/layout/MainLayout.tsx#L12-L40)
- [Header.tsx](file://frontend/src/components/layout/Header.tsx#L26-L106)
- [Sidebar.tsx](file://frontend/src/components/layout/Sidebar.tsx#L116-L234)
- [ProtectedRoute.tsx](file://frontend/src/components/ProtectedRoute.tsx#L10-L56)
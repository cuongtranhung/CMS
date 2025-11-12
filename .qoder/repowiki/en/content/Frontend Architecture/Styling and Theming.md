# Styling and Theming

<cite>
**Referenced Files in This Document**   
- [theme.ts](file://frontend/src/theme.ts)
- [App.tsx](file://frontend/src/App.tsx)
- [main.tsx](file://frontend/src/main.tsx)
- [MainLayout.tsx](file://frontend/components/layout/MainLayout.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Theme Configuration](#theme-configuration)
3. [Theme Provider Implementation](#theme-provider-implementation)
4. [Styling Patterns](#styling-patterns)
5. [Responsive Design](#responsive-design)
6. [Component Styling](#component-styling)
7. [Best Practices](#best-practices)

## Introduction
The CMS frontend application implements a consistent design system using Material-UI (MUI) 5.x for styling and theming. The application establishes a unified visual language through a centralized theme configuration that defines typography, color palette, spacing, and component behaviors. This documentation details the implementation of the MUI theming system, focusing on the ThemeProvider, custom theme configuration, and styling patterns used throughout the application.

The styling strategy follows MUI best practices, leveraging the ThemeProvider to inject theme values into the component tree, using the sx prop for component styling, and ensuring consistent cross-browser rendering with CSSBaseline. This approach enables a cohesive user experience across all application modules while maintaining flexibility for component-specific styling needs.

## Theme Configuration

The application's visual design system is defined in the `theme.ts` file, which creates a custom MUI theme using the `createTheme` function. This theme configuration establishes the foundation for consistent styling across all components.

The theme configuration includes several key aspects:

- **Color Palette**: Defines primary and secondary colors with main, light, and dark variants for different UI states
- **Typography**: Specifies the font family stack for consistent text rendering
- **Component Overrides**: Customizes default component behaviors, such as disabling text transformation for buttons

```mermaid
classDiagram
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
class Color {
+main : string
+light : string
+dark : string
}
class Background {
+default : string
+paper : string
}
class Typography {
+fontFamily : string[]
}
class Components {
+MuiButton : ButtonStyle
}
class ButtonStyle {
+styleOverrides : StyleOverrides
}
class StyleOverrides {
+root : object
}
Theme --> Palette
Theme --> Typography
Theme --> Components
Palette --> Color : "contains"
Palette --> Background : "contains"
Components --> ButtonStyle : "contains"
ButtonStyle --> StyleOverrides : "contains"
```

**Diagram sources**
- [theme.ts](file://frontend/src/theme.ts#L1-L40)

**Section sources**
- [theme.ts](file://frontend/src/theme.ts#L1-L40)

## Theme Provider Implementation

The theme is applied to the entire application through the ThemeProvider component, which is wrapped around the App component. This ensures that all components in the application have access to the theme values via MUI's useTheme hook or through the sx prop.

The ThemeProvider is implemented in the App.tsx file, where it wraps the entire application component tree. Alongside the ThemeProvider, the CssBaseline component is used to normalize CSS across different browsers, ensuring consistent rendering of HTML elements.

```mermaid
graph TD
A[Root] --> B[ThemeProvider]
B --> C[CssBaseline]
C --> D[AuthProvider]
D --> E[Router]
E --> F[Routes]
F --> G[ProtectedRoute]
G --> H[MainLayout]
H --> I[Page Components]
style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333,color:#fff
style C fill:#bbf,stroke:#333,color:#fff
style D fill:#bbf,stroke:#333,color:#fff
style E fill:#bbf,stroke:#333,color:#fff
style F fill:#bbf,stroke:#333,color:#fff
style G fill:#bbf,stroke:#333,color:#fff
style H fill:#bbf,stroke:#333,color:#fff
style I fill:#cfc,stroke:#333
subgraph "Styling Context"
B
C
end
```

**Diagram sources**
- [App.tsx](file://frontend/src/App.tsx#L93-L94)
- [main.tsx](file://frontend/src/main.tsx#L6-L10)

**Section sources**
- [App.tsx](file://frontend/src/App.tsx#L91-L523)
- [main.tsx](file://frontend/src/main.tsx#L1-L11)

## Styling Patterns

The application employs several MUI styling patterns to achieve consistent and maintainable UI development. The primary styling mechanism is the sx prop, which allows for responsive style objects to be passed directly to MUI components.

The sx prop enables developers to apply styles using a shorthand syntax that references theme values, supports responsive design with breakpoint values, and provides a clean separation between structure and presentation. This approach eliminates the need for external CSS files while maintaining access to the full power of CSS.

```mermaid
flowchart TD
A["Styling Request"] --> B{"Component Type"}
B --> |Layout| C[Box with sx prop]
B --> |Text| D[Typography with variant]
B --> |Container| E[Paper with elevation]
B --> |Interactive| F[Button with variant]
C --> G["sx: { display: 'flex', flexDirection: 'column', p: 2, gap: 2 }"]
D --> H["variant: 'h4', fontWeight: 'bold'"]
E --> I["elevation: 2, sx: { p: 3 }"]
F --> J["variant: 'contained', color: 'primary'"]
G --> K[Accesses theme.spacing]
H --> L[Accesses theme.typography]
I --> M[Accesses theme.palette]
J --> N[Accesses theme.palette]
style G fill:#f9f,stroke:#333
style H fill:#f9f,stroke:#333
style I fill:#f9f,stroke:#333
style J fill:#f9f,stroke:#333
```

**Diagram sources**
- [MainLayout.tsx](file://frontend/components/layout/MainLayout.tsx#L20-L38)
- [theme.ts](file://frontend/src/theme.ts#L1-L40)

**Section sources**
- [MainLayout.tsx](file://frontend/components/layout/MainLayout.tsx#L1-L44)

## Responsive Design

The application implements responsive design principles using MUI's built-in breakpoint system. Components adapt their layout and styling based on screen size, ensuring optimal user experience across different devices.

The responsive design strategy leverages MUI's grid system and responsive sx prop values to create flexible layouts that adjust to different viewport sizes. This approach allows for mobile-first design while maintaining readability and usability on larger screens.

```mermaid
graph LR
A[Breakpoints] --> B[xs: 0px]
A --> C[sm: 600px]
A --> D[md: 900px]
A --> E[lg: 1200px]
A --> F[xl: 1536px]
G[Component] --> H{Screen Size}
H --> |xs| I[Stacked Layout]
H --> |sm| J[Two-column Layout]
H --> |md| K[Three-column Layout]
H --> |lg| L[Four-column Layout]
H --> |xl| M[Five-column Layout]
I --> N["width: '100%'"]
J --> O["width: { sm: '50%' }"]
K --> P["width: { md: '33.33%' }"]
L --> Q["width: { lg: '25%' }"]
M --> R["width: { xl: '20%' }"]
```

**Diagram sources**
- [MainLayout.tsx](file://frontend/components/layout/MainLayout.tsx#L29-L30)
- [theme.ts](file://frontend/src/theme.ts#L1-L40)

## Component Styling

MUI components are styled consistently throughout the application using theme-aware properties and the sx prop. The Box component serves as a foundational layout element, while Typography ensures consistent text styling.

The application uses MUI's variant system for Typography components to maintain typographic hierarchy, and leverages the theme's spacing system for consistent padding and margins. This approach ensures visual consistency while reducing the need for custom CSS.

```mermaid
classDiagram
class Box {
+sx : object
+component : string
+display : string
+flexGrow : number
+p : number
+width : object
}
class Typography {
+variant : string
+gutterBottom : boolean
+fontWeight : string
+color : string
}
class Paper {
+elevation : number
+sx : object
}
class Container {
+maxWidth : string
+sx : object
}
MainLayout --> Box : "uses"
MainLayout --> Paper : "uses"
MainLayout --> Container : "uses"
PageComponent --> Typography : "uses"
PageComponent --> Box : "uses"
```

**Diagram sources**
- [MainLayout.tsx](file://frontend/components/layout/MainLayout.tsx#L20-L38)
- [App.tsx](file://frontend/src/App.tsx#L80-L88)

## Best Practices

The application follows MUI best practices for theming and styling, including:

- Centralizing theme configuration in a single file
- Using ThemeProvider to inject theme values
- Leveraging CssBaseline for consistent cross-browser rendering
- Utilizing the sx prop for component styling
- Following MUI's responsive design principles
- Maintaining consistent spacing with theme.spacing
- Using theme colors and typography variants

These practices ensure a maintainable and scalable styling system that can be easily extended as the application grows. When adding new components, developers should reference the existing theme configuration and follow the established patterns to maintain design consistency.

**Section sources**
- [theme.ts](file://frontend/src/theme.ts#L1-L40)
- [App.tsx](file://frontend/src/App.tsx#L91-L523)
- [MainLayout.tsx](file://frontend/components/layout/MainLayout.tsx#L1-L44)
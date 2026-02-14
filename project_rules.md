# Project Rules & Best Practices

## 1. Code Structure & Modularity
-   **Modular OOP**: Adhere to Object-Oriented principles. Use classes for distinct systems and components.
-   **Single Responsibility**: Each class/file should have a single, clear purpose.
-   **File Size Limit**: Files should NOT exceed **~400 Lines of Code (LOC)**. If a file grows larger, refactor and split it into sub-modules or helper classes immediately.
-   **No Spaghetti Code**: Avoid long, nested functions and tightly coupled dependencies. Use events or defined interfaces for communication between systems.

## 2. Coding Standards
-   **Language**: JavaScript (ES6+ Modules).
-   **Comments**: MUST be in **ENGLISH**. Clear and concise JSDoc for methods and classes.
-   **Naming**: 
    -   Classes: `PascalCase` (e.g., `EconomySystem`)
    -   Methods/Variables: `camelCase` (e.g., `earnCredits`)
    -   Constants: `UPPER_SNAKE_CASE` (e.g., `MAX_SKILL_LEVEL`)
-   **Clean Code**: Remove unused variables, dead code, and console logs before committing.

## 3. Git Workflow
-   **Atomic Commits**: Commit changes frequently.
-   **Granular Messages**: Use descriptive commit messages explaining *what* and *why*.
-   **Staging**: Stage files individually or in logical groups, not `git add .` blindly.

## 4. Refactoring Triggers
-   If you see a file > 400 LOC: **Refactor**.
-   If you copy-paste code: **Refactor** into a shared function.
-   If a method has > 50 lines: **Refactor** into sub-methods.

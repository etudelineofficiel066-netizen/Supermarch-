# Design Guidelines: Import Existing Application As-Is

## Project Directive
**Import the existing Grand-march marketplace application from GitHub WITHOUT ANY MODIFICATIONS.**

The user has explicitly requested to preserve the application in its original state ("sans rien changer à l'application" / "version originale").

## Implementation Approach

### Core Principle
**Zero Design Changes**: Import and display the complete existing application exactly as it exists in the GitHub repository.

### Technical Structure to Preserve

**Frontend (React)**
- All existing pages: home, authentication, delivery notifications
- Original component library and UI elements
- Existing color schemes, typography, and layouts
- All interactive features as currently implemented

**Backend (Express.js)**
- All API endpoints in their current configuration
- Authentication system (including admin login)
- Real-time notification system
- Database schema and connections

**Shared Resources**
- Common utilities and types
- Asset management structure
- All generated images and resources in `attached_assets/generated_images`

### File Structure to Maintain
```
client/ - React frontend (preserve all)
server/ - Express.js backend (preserve all)
shared/ - Shared code (preserve all)
attached_assets/ - Images and assets (preserve all)
```

## Execution Instructions

1. **Import all files** from `maodok595-ai/Grand-march-` repository
2. **Preserve exact file structure** and configurations
3. **Maintain all existing functionality**: marketplace features, driver notifications, admin authentication
4. **Display in preview** without any visual or functional modifications

**No design decisions are needed** - the application design already exists and should be imported exactly as-is.
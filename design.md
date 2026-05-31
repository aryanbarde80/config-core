# Config Management System (CMS) - Mobile App Design

## Overview
A production-grade mobile app for managing feature flags, API keys, and environment settings. Users can create, update, version, and rollback configurations across multiple environments (Dev, Staging, Prod).

---

## Screen List

### 1. **Home / Config List Screen**
- Displays all configurations in a searchable, filterable list
- Shows: Service name, Key, Current value, Environment badge
- Actions: Tap to view details, swipe to delete, pull-to-refresh
- Filter options: By service, by environment, by key name

### 2. **Config Detail Screen**
- Shows full config information: service, key, current value, environment
- Displays version history (version number, timestamp, changed by)
- Actions: Edit config, view rollback options, copy value to clipboard

### 3. **Create/Edit Config Screen**
- Form with fields: Service name, Environment (Dev/Staging/Prod), Key, Value
- Value type selector: Boolean toggle, String input, JSON editor
- Submit button creates new version (never overwrites)
- Validation: Required fields, format checking

### 4. **Version History Screen**
- Timeline view of all versions for a specific config
- Shows: Version number, value, timestamp, author
- Tap to view details or rollback to that version
- Displays audit log: who changed it, when, old value → new value

### 5. **Rollback Screen**
- Confirmation dialog before rollback
- Shows: Current version, target version, what will change
- Rollback button with loading state
- Success/error notification

### 6. **Audit Log Screen**
- List of all changes across all configs
- Shows: Timestamp, service, key, old value, new value, author
- Filters: By service, by date range, by author
- Search by config key or service name

### 7. **Environment Switcher Screen**
- Quick toggle between Dev, Staging, Prod
- Shows active environment with badge
- All configs filtered by selected environment
- Persisted preference (saved to AsyncStorage)

### 8. **Settings Screen**
- App theme toggle (Light/Dark mode)
- API endpoint configuration (for custom backend)
- Clear cache option
- About / Version info

---

## Primary Content and Functionality

### Config List Screen
- **Content:** Scrollable list of config items
- **Layout:** Each item shows service name (bold), key (secondary), value preview (truncated), environment badge (colored)
- **Functionality:**
  - Search by service or key name
  - Filter by environment
  - Pull-to-refresh to sync from backend
  - Tap item → navigate to Detail screen
  - Swipe left → delete option (with confirmation)

### Config Detail Screen
- **Content:** Full config info + version history timeline
- **Layout:** Header with service/key, main section with current value, expandable version history below
- **Functionality:**
  - Copy value to clipboard (haptic feedback)
  - Edit button → navigate to Edit screen
  - Tap version → show details and rollback option
  - Audit log shows who changed it and when

### Create/Edit Config Screen
- **Content:** Form with input fields and toggles
- **Layout:** Vertical form with labels, inputs, and submit button at bottom
- **Functionality:**
  - Service name autocomplete (from existing services)
  - Environment picker (radio buttons or segmented control)
  - Key input with validation
  - Value input (changes based on type: toggle, text, JSON)
  - Submit creates new version with timestamp and author
  - Success toast notification

### Audit Log Screen
- **Content:** Chronological list of all changes
- **Layout:** Each entry shows timestamp, service → key, old value → new value, author
- **Functionality:**
  - Filter by service, date range, or author
  - Search by key or service name
  - Tap entry to see full details
  - Infinite scroll or pagination

---

## Key User Flows

### Flow 1: Create a New Config
1. User taps "+" button on Config List screen
2. Navigate to Create Config screen
3. Fill form: Service (autocomplete), Environment (picker), Key (text), Value (type-based input)
4. Tap "Create" button
5. Backend creates v1 of config, logs audit entry
6. Success toast shown, navigate back to Config List
7. New config appears in list

### Flow 2: Update a Config
1. User taps config item on Config List screen
2. Navigate to Config Detail screen
3. Tap "Edit" button
4. Navigate to Edit Config screen (pre-filled with current values)
5. Modify value
6. Tap "Update" button
7. Backend creates new version (v2, v3, etc.), logs audit entry
8. Success toast shown, navigate back to Detail screen
9. Version history updated with new entry

### Flow 3: Rollback to Previous Version
1. User on Config Detail screen, scrolls to Version History
2. Taps on a previous version
3. Rollback confirmation dialog appears (shows old value → new value)
4. User taps "Confirm Rollback"
5. Backend creates new version pointing to old value, logs audit entry
6. Success notification shown
7. Version history updated

### Flow 4: Switch Environment
1. User taps Environment Switcher (top of Config List or in Settings)
2. Segmented control shows Dev / Staging / Prod
3. User selects new environment
4. Config List refreshes to show only configs for that environment
5. Selection persisted to AsyncStorage

### Flow 5: View Audit Log
1. User taps "Audit Log" tab or button
2. Navigate to Audit Log screen
3. Shows all changes across all configs
4. User can filter by service, date range, or search by key
5. Tap entry to see full details (old value, new value, author, timestamp)

---

## Color Choices

| Element | Color | Usage |
|---------|-------|-------|
| **Primary** | `#0a7ea4` (Ocean Blue) | Buttons, active states, highlights |
| **Background** | `#ffffff` (Light) / `#151718` (Dark) | Screen background |
| **Surface** | `#f5f5f5` (Light) / `#1e2022` (Dark) | Cards, elevated surfaces |
| **Foreground** | `#11181C` (Light) / `#ECEDEE` (Dark) | Primary text |
| **Muted** | `#687076` (Light) / `#9BA1A6` (Dark) | Secondary text, labels |
| **Border** | `#E5E7EB` (Light) / `#334155` (Dark) | Dividers, borders |
| **Success** | `#22C55E` (Green) | Success states, checkmarks |
| **Warning** | `#F59E0B` (Amber) | Warning states, caution |
| **Error** | `#EF4444` (Red) | Error states, delete actions |
| **Environment Badges** | Dev: `#3B82F6` (Blue), Staging: `#F59E0B` (Amber), Prod: `#EF4444` (Red) | Environment indicators |

---

## Design Principles

1. **Mobile-First:** All screens optimized for portrait orientation (9:16) and one-handed usage
2. **iOS-Native Feel:** Follows Apple Human Interface Guidelines (HIG) — clean, minimal, intuitive
3. **Performance:** Lists use FlatList, no unnecessary re-renders
4. **Feedback:** Every action provides haptic or visual feedback (loading states, toasts, animations)
5. **Safety:** Destructive actions (delete, rollback) require confirmation
6. **Accessibility:** Sufficient color contrast, readable font sizes, semantic HTML/accessibility labels

---

## Navigation Structure

```
Root
├── (tabs)
│   ├── Home (Config List)
│   │   ├── Config Detail
│   │   │   ├── Edit Config
│   │   │   └── Version History → Rollback
│   │   └── Create Config
│   ├── Audit Log
│   │   └── Audit Entry Detail
│   └── Settings
│       └── Environment Switcher
└── OAuth Callback (for future auth)
```

---

## Data Model (Frontend State)

```typescript
interface Config {
  id: string;
  service: string;
  env: "dev" | "staging" | "prod";
  key: string;
  value: string | boolean | object;
  version: number;
  createdAt: string;
  updatedAt: string;
}

interface ConfigVersion {
  version: number;
  value: string | boolean | object;
  timestamp: string;
  author: string;
}

interface AuditLog {
  id: string;
  service: string;
  key: string;
  oldValue: string | boolean | object;
  newValue: string | boolean | object;
  author: string;
  timestamp: string;
}

interface AppState {
  currentEnvironment: "dev" | "staging" | "prod";
  configs: Config[];
  selectedConfig: Config | null;
  auditLogs: AuditLog[];
  loading: boolean;
  error: string | null;
}
```

---

## Next Steps

1. Build Config List screen with search and filter
2. Build Config Detail screen with version history
3. Build Create/Edit Config screen with form validation
4. Build Rollback functionality with confirmation
5. Build Audit Log screen with filtering
6. Integrate with backend API (FastAPI)
7. Add environment switcher and persistence
8. Polish UI, animations, and error handling

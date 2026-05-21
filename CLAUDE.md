# Project: Education Platform Mobile App

## Overview
A cross-platform mobile education app built with Expo (React Native) and TypeScript.
Features include: course browsing, video lessons, quizzes, progress tracking, and user profiles.

---

## Tech Stack
- **Framework**: Expo SDK (latest) + React Native
- **Language**: TypeScript (strict mode)
- **Navigation**: Expo Router (file-based routing in `app/` directory)
- **State Management**: Zustand
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **API/Data Fetching**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod (validation)
- **Storage**: AsyncStorage (local), Expo SecureStore (tokens)
- **Icons**: `@expo/vector-icons` (Ionicons set)
- **UI Components**: Custom component library in `components/ui/`

---

## Project Structure
```
app/
  (auth)/           # Auth screens (login, register, forgot password)
  (tabs)/           # Bottom tab screens (home, courses, progress, profile)
  course/[id]/      # Dynamic course detail screen
  lesson/[id]/      # Individual lesson screen
  _layout.tsx       # Root layout
components/
  ui/               # Reusable primitives (Button, Card, Input, Badge, etc.)
  course/           # Course-specific components
  quiz/             # Quiz components
  shared/           # Shared components across features
hooks/              # Custom hooks (useAuth, useCourse, useProgress, etc.)
stores/             # Zustand stores (authStore, courseStore, progressStore)
services/           # API service layer (auth.ts, courses.ts, lessons.ts)
types/              # Shared TypeScript types and interfaces
constants/          # Colors, fonts, layout constants
utils/              # Pure helper functions
assets/             # Images, fonts, static files
```

---

## Dev Commands
```bash
npx expo start          # Start dev server (scan QR with Expo Go)
npx expo start --clear  # Clear cache and start
npx tsc --noEmit        # Type-check without building
npx expo lint           # Lint the project
eas build -p android    # Cloud build for Android (no Android Studio needed)
eas build -p ios        # Cloud build for iOS
```

---

## Coding Rules — Follow These Every Time

### General
- **Always use TypeScript**. No `any` types — use `unknown` and narrow, or define proper types in `types/`.
- **Functional components only**. No class components.
- Use **named exports** for components, **default exports** for screen files (Expo Router requires it).
- Keep files under 200 lines. Split into smaller components or hooks when exceeded.
- **No inline styles**. Use NativeWind classes (`className="..."`) or `StyleSheet.create` for dynamic styles.

### Components
- Every reusable UI element goes in `components/ui/`. Use it across screens.
- Props must have explicit TypeScript interfaces defined above the component.
- Use `React.memo()` only when there's a measured performance reason.
- Avoid deeply nested JSX. Extract sub-components when nesting exceeds 4 levels.

```tsx
// GOOD — explicit props interface
interface CourseCardProps {
  title: string;
  instructor: string;
  progress?: number;
  onPress: () => void;
}

export function CourseCard({ title, instructor, progress = 0, onPress }: CourseCardProps) {
  return (
    <Pressable onPress={onPress} className="bg-white rounded-2xl p-4 shadow-sm">
      ...
    </Pressable>
  );
}
```

### Navigation (Expo Router)
- Use `router.push()`, `router.replace()`, `router.back()` — never manipulate navigation state directly.
- Pass only primitive params through routes. For complex data use Zustand or React Query cache.
- Dynamic routes use `[id]` pattern. Access with `useLocalSearchParams<{ id: string }>()`.

### State Management (Zustand)
- One store per domain: `authStore`, `courseStore`, `progressStore`, `uiStore`.
- Keep stores lean — derived values go in selectors or custom hooks, not the store.
- Persist only what's necessary using `zustand/middleware` `persist` with AsyncStorage.

```ts
// stores/authStore.ts
interface AuthState {
  user: User | null;
  token: string | null;
  setUser: (user: User) => void;
  logout: () => void;
}
```

### Data Fetching (React Query)
- All API calls go in `services/`. Screens call hooks, hooks call services.
- Use `useQuery` for reads, `useMutation` for writes.
- Always handle `isLoading`, `isError`, and empty states in the UI.
- Set `staleTime` appropriately — course list: 5 min, user profile: 1 min.

### Forms
- Use React Hook Form for all forms. Validation schema always defined with Zod.
- Show field-level errors below each input. Never alert() for form errors.

### Error Handling
- Wrap screens in an error boundary component.
- Network errors: show a retry button, never crash the screen.
- Never swallow errors silently — at minimum `console.error` with context.

### Accessibility
- Every `Pressable` / `TouchableOpacity` must have `accessibilityLabel`.
- Images must have `accessibilityLabel` or `accessibilityElementsHidden={true}` if decorative.
- Test with dynamic font sizes in mind — avoid fixed heights on text containers.

---

## Making Changes — Rules for Every Edit

When I ask you to add a feature or change something:

1. **Check existing components first** — don't create a new `Button` if `components/ui/Button.tsx` exists.
2. **Update types** — if you add a new data field, update the relevant interface in `types/`.
3. **Keep the store clean** — don't put UI state (modal open/closed) in domain stores; use `uiStore` or local `useState`.
4. **No hardcoded strings** — user-visible text should be in a `constants/strings.ts` file or prop.
5. **Run type-check mentally** — before finishing, confirm there are no obvious TypeScript errors.
6. **One concern per file** — if adding API logic, it goes in `services/`, not inside a component.
7. **Don't remove existing features** — if changing a screen, preserve all existing functionality unless I explicitly say to remove it.
8. **Mobile-first layout** — test that layouts work on small screens (375px width) and large (430px+).
9. **Loading + empty + error states** — every data-driven screen must handle all three states.
10. **Ask before installing new packages** — if a task requires a new library, tell me what and why before adding it.

---

## Design System

### Colors (defined in `constants/colors.ts`)
```ts
primary:   '#6C63FF'  // purple — CTAs, active states
secondary: '#FF6584'  // pink — highlights, badges
success:   '#4CAF50'
warning:   '#FF9800'
error:     '#F44336'
bg:        '#F8F9FA'  // screen background
card:      '#FFFFFF'
text:      '#1A1A2E'
muted:     '#6B7280'
```

### Typography
- Headings: `font-bold text-2xl` → `text-base` scale via NativeWind
- Body: `font-normal text-base text-text`
- Captions: `text-sm text-muted`

### Spacing
- Use multiples of 4 (4, 8, 12, 16, 24, 32) — NativeWind `p-1` = 4px, `p-4` = 16px.
- Screen padding: `px-4` (16px horizontal).
- Card border radius: `rounded-2xl`.

---

## Key Screens & Features

### Auth Flow
- `/auth/login` — email + password, "Forgot password?" link
- `/auth/register` — name, email, password, confirm password
- `/auth/forgot-password` — email input → OTP → reset password

### Main Tabs
- **Home** — featured courses, continue learning, recommended
- **Courses** — browse/search/filter by category, difficulty, duration
- **Progress** — enrolled courses progress, completed certificates
- **Profile** — user info, settings, logout

### Course Detail (`/course/[id]`)
- Hero image, title, instructor, rating, enrollment count
- Curriculum (accordion list of lessons)
- Enroll / Continue button

### Lesson (`/lesson/[id]`)
- Video player (Expo AV)
- Lesson description
- Next/Previous navigation
- Mark as complete button

### Quiz
- Multiple choice questions
- Progress bar
- Score screen with retry option

---

## When Adding a New Screen

Follow this checklist:
1. Create file in correct `app/` subdirectory
2. Add default export (required by Expo Router)
3. Use `SafeAreaView` as root wrapper
4. Add loading skeleton while data fetches
5. Add error state with retry
6. Add empty state if list can be empty
7. Make sure back navigation works correctly
8. Test on both small (375px) and large (430px) screen widths

---

## Do Not
- Do not use `StyleSheet.create` for colors/spacing that belong in NativeWind classes
- Do not call APIs directly inside components — use services + React Query
- Do not use `expo-router`'s `Link` for programmatic navigation — use `router` hook
- Do not store sensitive data (tokens) in AsyncStorage — use `expo-secure-store`
- Do not use `console.log` in production paths — use only for dev debugging
- Do not create files outside the defined project structure above
- **Do not include `Co-Authored-By` lines in any git commit messages** — commits must appear solely under the user's name on GitHub

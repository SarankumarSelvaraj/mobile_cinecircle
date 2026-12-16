# CineCircle Mobile

React Native mobile application for CineCircle — a community-driven movie discovery and social networking platform.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native 0.73.9 |
| Language | TypeScript 5.0.4 |
| State Management | Redux Toolkit 2.x + RTK Query |
| Persistence | redux-persist + AsyncStorage |
| Navigation | React Navigation 6 (native-stack + bottom-tabs) |
| Styling | StyleSheet + react-native-size-matters |
| Gradients | react-native-linear-gradient |
| Safe Areas | react-native-safe-area-context |
| Toast | react-native-toast-message |
| Forms | Formik + Yup |
| HTTP | RTK Query (fetchBaseQuery) |

## Project Structure

```
mobile/
├── App.tsx                     # Root entry — Redux Provider, NavigationContainer
├── src/
│   ├── assets/                 # Images, Lottie JSON
│   ├── components/
│   │   ├── common/             # Avatar, Button, EmptyState, Rating, SkeletonCard
│   │   ├── movie/              # MovieCard
│   │   └── post/               # PostCard
│   ├── configs/
│   │   ├── apiURL.ts           # END_POINT object (all API paths)
│   │   ├── colors.ts           # COLOR design tokens
│   │   ├── typography.ts       # FONT_SIZE, FONT_WEIGHT
│   │   └── index.ts            # Barrel re-exports
│   ├── entities/               # TypeScript interfaces (IMovie, IPost, IUser…)
│   ├── hooks/                  # useAppSelector, useDebounce, useToast, index
│   ├── navigations/
│   │   ├── navigationParamsList.ts   # Typed stack/tab param lists
│   │   ├── RootNavigator.tsx         # Auth vs Main gate
│   │   ├── AuthNavigator.tsx         # Login / Register
│   │   └── MainNavigator.tsx         # Bottom tabs + modal stack
│   ├── redux/
│   │   ├── slices/
│   │   │   ├── authSlice.ts    # user, accessToken, isAuthenticated
│   │   │   └── appSlice.ts     # posts, reviews, watchlist, following, profile
│   │   ├── services/
│   │   │   ├── apiClient.ts    # RTK Query base client + tag types
│   │   │   ├── authService.ts  # login, register, logout, me, refresh
│   │   │   ├── moviesService.ts # search, trending, popular, detail, reviews
│   │   │   └── socialService.ts # feed, posts, comments, reviews, watchlist, follow
│   │   └── store.ts            # configureStore + persistor
│   ├── screens/
│   │   ├── SplashScreen.tsx
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   ├── discover/
│   │   │   ├── DiscoverScreen.tsx   # search + genre/language filters
│   │   │   └── TrendingScreen.tsx   # featured hero + movie grid
│   │   ├── feed/
│   │   │   ├── FeedScreen.tsx       # post composer + following/for-you tabs
│   │   │   └── PostDetailScreen.tsx # post + comments thread
│   │   ├── movie/
│   │   │   ├── MovieDetailScreen.tsx  # backdrop, poster, reviews
│   │   │   └── WriteReviewScreen.tsx  # rating input + review form
│   │   ├── watchlist/
│   │   │   └── WatchlistScreen.tsx
│   │   ├── community/
│   │   │   └── CommunityScreen.tsx
│   │   └── profile/
│   │       ├── ProfileScreen.tsx
│   │       ├── EditProfileScreen.tsx
│   │       └── UserProfileScreen.tsx
│   └── utils/
│       ├── constants.ts        # WATCHLIST_STATUS, GENRES, LANGUAGES, etc.
│       ├── helpers.ts          # transformApiMovie, getPosterUrl, formatRelativeTime…
│       └── storeData.ts        # Seed movies, reviews, posts, people
```

## Screens

### Auth
- **LoginScreen** — email/password login with field validation
- **RegisterScreen** — full registration (displayName, username, email, password)

### Main (Bottom Tabs)
- **FeedScreen** — post composer, following/for-you tabs, like/comment actions
- **DiscoverScreen** — search bar, genre and language filter chips, poster grid
- **WatchlistScreen** — want-to-watch / watched tabs, mark watched, remove actions
- **CommunityScreen** — people cards with follow/unfollow
- **ProfileScreen** — avatar, bio, stats, posts/reviews/watchlist tabs, sign out

### Stack (pushed from tabs)
- **MovieDetailScreen** — backdrop hero, poster, overview, watchlist/review actions, review list with spoiler toggle
- **WriteReviewScreen** — rating picker (0.5–5), title, body, spoiler switch
- **PostDetailScreen** — post card + comment thread + comment composer
- **UserProfileScreen** — public profile with follow button
- **EditProfileScreen** — name, username, bio, genre/language pickers
- **TrendingScreen** — featured backdrop hero + grid

## Setup

### Prerequisites
- Node.js 18+
- Yarn 1.x
- React Native environment (Android SDK or Xcode)
- Running CineCircle backend (see `/server`)

### Install

```bash
cd mobile
yarn install

# iOS only
cd ios && pod install && cd ..
```

### Run

```bash
# Android
yarn android

# iOS
yarn ios

# Metro bundler only
yarn start
```

### Configure the API URL

Edit `src/configs/apiURL.ts`:
- Android emulator: `http://10.0.2.2:5000/api/v1`
- iOS simulator: `http://localhost:5000/api/v1`
- Physical device: use your machine's LAN IP

## State Management

Three Redux slices persisted via AsyncStorage:

| Slice | Persisted fields | Purpose |
|---|---|---|
| `auth` | user, accessToken, isAuthenticated | Session tokens and logged-in user |
| `app` | profile, watchlist, watchlistIds, following, reviews, posts | App-level state |
| `apiClient` | — | RTK Query cache (not persisted) |

RTK Query services injected into `apiClient`:
- `authService`
- `moviesService`
- `socialService`

## Design Tokens

All colors from `src/configs/colors.ts` — never hardcode hex values:

```ts
COLOR.bg           // #101014  page background
COLOR.surface      // #191920  card background
COLOR.surfaceRaised // #22222b  elevated surface
COLOR.border       // #30303a  dividers / borders
COLOR.primary1     // #a78bfa  electric violet accent
COLOR.text         // #f5f5f7  primary text
COLOR.textMuted    // #a3a3ad  secondary text
```

All font sizes from `src/configs/typography.ts` via `moderateScale()`.

## Key Conventions

- `isIOS()` from `src/utils/helpers.ts` for platform guards
- `scale()` / `moderateScale()` for all dimensions
- Never hardcode colors — use `COLOR.*`
- File header copyright block on every source file
- Interfaces prefixed with `I` (IMovie, IPost, IUser…)
- Toast via `useToast()` hook, never `Alert` for transient feedback
- API endpoints only in `END_POINT` object in `apiURL.ts`

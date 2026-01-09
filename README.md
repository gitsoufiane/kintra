# KINTRA

A mobile application for finding players for local activities like bowling, tennis, pickleball, and more. Built with Expo and React Native.

## Tech Stack

- **Framework:** Expo 54, React Native 0.81
- **Language:** TypeScript
- **Backend:** Supabase (Auth, Database, Storage)
- **State Management:** Zustand (client state), TanStack React Query v5 (server state)
- **Styling:** NativeWind (Tailwind CSS for React Native)
- **Forms:** React Hook Form + Zod validation
- **Navigation:** Expo Router

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Yarn](https://yarnpkg.com/) package manager
- [Xcode](https://developer.apple.com/xcode/) (for iOS development)
- [CocoaPods](https://cocoapods.org/) (`sudo gem install cocoapods`)
- [Expo CLI](https://docs.expo.dev/get-started/installation/) (`npm install -g expo-cli`)

## Environment Variables

Create a `.env` file in the project root with the following variables:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_KEY=your_supabase_anon_key
```

You can get these values from your [Supabase project dashboard](https://supabase.com/dashboard).

## Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/kintra.git
   cd kintra
   ```

2. **Install dependencies**

   ```bash
   yarn install
   ```

3. **Install iOS dependencies**

   ```bash
   cd ios && pod install && cd ..
   ```

## Running the App

### Development Server

Start the Expo development server:

```bash
yarn start
```

### iOS

Run on iOS simulator or device:

```bash
yarn ios
```

### Web

Run in web browser:

```bash
yarn web
```

## Available Scripts

| Command             | Description                              |
| ------------------- | ---------------------------------------- |
| `yarn start`        | Start Expo development server            |
| `yarn ios`          | Run app on iOS                           |
| `yarn web`          | Run app in web browser                   |
| `yarn lint`         | Run ESLint                               |
| `yarn format`       | Format code with Prettier                |
| `yarn format:check` | Check code formatting                    |
| `yarn test`         | Run tests                                |
| `yarn test:watch`   | Run tests in watch mode                  |
| `yarn test:coverage`| Run tests with coverage report           |
| `yarn db:push`      | Push database migrations to Supabase     |
| `yarn db:diff`      | Show database schema differences         |
| `yarn db:new`       | Create a new migration file              |
| `yarn db:types`     | Generate TypeScript types from database  |

## Project Structure

```
kintra/
├── app/                 # Expo Router screens and navigation
│   ├── (tabs)/          # Tab navigator screens
│   ├── auth/            # Authentication screens
│   ├── hangout/         # Hangout detail screens
│   ├── profile/         # Profile screens
│   └── settings/        # Settings screens
├── components/          # Reusable UI components
│   └── ui/              # Base UI components
├── hooks/               # Custom React hooks
│   └── queries/         # React Query hooks
├── lib/                 # Utility functions and configurations
│   └── queries/api/     # API functions for Supabase
├── stores/              # Zustand state stores
├── types/               # TypeScript type definitions
└── supabase/            # Supabase migrations and config
```

## Features

- User authentication (sign up, sign in, sign out)
- Create and discover local hangouts/games
- Join and manage game participation
- User profiles with skill levels
- Push notifications
- Location-based game discovery

## License

This project is private and proprietary.

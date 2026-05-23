# Profile Query Form

Small React app that loads a user profile from a local JSON Server API, edits it with React Hook Form, and saves changes with TanStack Query.

## Technologies Used

- React
- TypeScript
- React Hook Form
- TanStack Query
- JSON Server
- Vite

## How to Install

```bash
npm install
```

## How to Run JSON Server and React App

```bash
npm run start
```

The app runs in Vite and the mock API runs at `http://localhost:3001/profile`.

## Brief Feature List

- Loads `/profile` with `useQuery`
- Seeds the form with `reset(data)` after loading
- Validates required username and email format
- Saves updates with `useMutation` and HTTP `PUT`
- Invalidates `["userProfile"]` after save
- Resets the form with saved data after success
- Disables Save when the form is unchanged or saving
- Shows a server-style email error for `conflict@example.com`

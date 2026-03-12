# Polybase Material Insights

Polybase Material Insights is a modern web application for managing, auditing, comparing, and discovering plastic material specifications.

This project was built with a focus on modern UI/UX and is powered by **Next.js 15 (App Router)**.

## Technologies Used

- [Next.js 15](https://nextjs.org/) (App Router)
- [React](https://reactjs.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [shadcn/ui](https://ui.shadcn.com/)
- [Lucide React](https://lucide.dev/) (Icons)

## Getting Started

### Prerequisites

- Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

### Installation

1. Clone the repository:
   ```sh
   git clone <YOUR_GIT_URL>
   cd polybase-material-insights
   ```

2. Install dependencies (legacy peer deps might be required depending on your environment):
   ```sh
   npm install
   # or
   npm install --legacy-peer-deps
   ```

3. Start the development server:
   ```sh
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Available Scripts

- `npm run dev` - Starts the Next.js development server.
- `npm run build` - Builds the application for production usage.
- `npm start` - Starts a Next.js production server.
- `npm run lint` - Runs the ESLint configuration to catch errors.

## Project Structure

- `app/` - App Router page definitions, layouts, and global styles.
- `components/` - Reusable UI components, including the `shadcn/ui` integration.
- `context/` - React Context providers for application state (e.g., Auth, Comparison, Favorites).
- `hooks/` - Custom React hooks for specific functionalities.
- `lib/` - Shared utility functions.
- `data/` - Static mock data and configuration used throughout the app.

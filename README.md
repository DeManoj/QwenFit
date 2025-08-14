# FitConnect - Fitness & Gym Discovery App

FitConnect is a modern fitness tracking application that helps users discover nearby gyms, track their workout routines, and participate in fitness challenges.

## Features

- **Gym Discovery**: Find nearby gyms with detailed information
- **Workout Tracking**: Track your exercise routines and progress
- **Fitness Challenges**: Join or create fitness challenges
- **Progress Monitoring**: Visualize your fitness journey
- **Subscription Tiers**: Different membership options (Basic, Standard, Premium)

## Tech Stack

- React 18
- Vite
- Tailwind CSS (via CDN)
- Lucide React Icons

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Development

Start the development server:
```bash
npm run start
```

The app will be available at http://localhost:3000

### Building for Production

Create a production build:
```bash
npm run build
```

Preview the production build:
```bash
npm run serve
```

## Deployment

This app is ready for deployment on multiple platforms:

### GitHub Pages (Automated)
The project includes a GitHub Actions workflow for automatic deployment to GitHub Pages:
1. Push your code to the `main` branch
2. Enable GitHub Pages in your repository settings
3. The workflow will automatically deploy your app

### Vercel
1. Install Vercel CLI: `npm install -g vercel`
2. Login to Vercel: `vercel login`
3. Deploy the app: `npm run deploy` or `vercel --prod`

### Netlify
1. Install Netlify CLI: `npm install -g netlify-cli`
2. Login to Netlify: `netlify login`
3. Deploy the app: `netlify deploy --prod`

### Manual Deployment
1. Build the app: `npm run build`
2. Upload the contents of the `dist` folder to any static hosting service

## License

MIT
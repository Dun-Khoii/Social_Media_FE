# 🌟 DailyVibe Social Media Platform - Frontend

A modern, feature-rich social media platform built with React, TypeScript, and cutting-edge technologies. This project provides a comprehensive social networking experience with real-time chat, video/audio calls, posts, stories, groups, and advanced user interaction features.

## 📋 Table of Contents

- [✨ Features](#-features)
- [🛠️ Tech Stack](#️-tech-stack)
- [📁 Project Structure](#-project-structure)
- [🚀 Quick Start](#-quick-start)
- [⚙️ Configuration](#️-configuration)
- [🎯 Core Features](#-core-features)
- [📱 Components Overview](#-components-overview)
- [🔧 Development](#-development)
- [🚀 Deployment](#-deployment)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

## ✨ Features

### 🎭 Core Social Features

- **User Authentication & Profiles** - Secure login, registration, and profile management
- **Posts & Feed** - Create, share, like, comment on posts with media support
- **Stories** - Create and view temporary stories (24-hour expiry)
- **Real-time Chat** - Private and group messaging with media sharing
- **Video/Audio Calls** - Individual and group calls using Agora RTC
- **Groups & Communities** - Create and manage groups with admin features
- **Friends System** - Send/accept friend requests and manage connections
- **Notifications** - Real-time notifications for all activities

### 🎨 Advanced Features

- **Dark/Light Theme** - Toggle between themes with system preference detection
- **Responsive Design** - Mobile-first approach with seamless cross-device experience
- **Infinite Scroll** - Optimized feed loading for better performance
- **Media Upload** - Image and video upload with compression
- **Premium Features** - Subscription-based premium content and features
- **Admin Dashboard** - Comprehensive admin panel for platform management
- **Ads Management** - Create and manage advertising campaigns
- **Analytics** - User engagement and platform statistics

## 🛠️ Tech Stack

### Frontend Core

- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and development server
- **React Router DOM** - Client-side routing

### UI & Styling

- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions
- **Lucide React** - Beautiful icon library
- **React Icons** - Additional icon sets
- **Headless UI** - Unstyled, accessible UI components

### Real-time Communication

- **Agora RTC SDK** - Video/audio calling infrastructure
- **Socket.io Client** - Real-time messaging and notifications
- **Agora RTC React** - React components for Agora integration

### State Management & Data

- **React Context API** - Global state management
- **Axios** - HTTP client for API requests
- **React Hot Toast** - Elegant toast notifications
- **React Toastify** - Additional notification system

### Media & File Handling

- **React Easy Crop** - Image cropping functionality
- **UUID** - Unique identifier generation
- **Date-fns** - Date manipulation and formatting

### Development Tools

- **ESLint** - Code linting and quality
- **TypeScript ESLint** - TypeScript-specific linting
- **PostCSS** - CSS post-processing
- **Autoprefixer** - CSS vendor prefixes

## 📁 Project Structure

```
social_media_FE/
├── public/                     # Static assets
│   ├── default-avatar.png     # Default user avatar
│   └── asset/                 # Additional static files
├── src/
│   ├── api/                   # API integration layer
│   │   ├── auth.ts           # Authentication APIs
│   │   ├── axios.ts          # Axios configuration
│   │   ├── chat.ts           # Chat/messaging APIs
│   │   ├── posts.ts          # Posts and feed APIs
│   │   ├── profile.ts        # User profile APIs
│   │   └── ...               # Other API modules
│   ├── components/           # Reusable React components
│   │   ├── Call/            # Video/audio call components
│   │   ├── Chat/            # Chat and messaging UI
│   │   ├── Group/           # Group management components
│   │   ├── Profile/         # User profile components
│   │   ├── Post.tsx         # Post display component
│   │   ├── Header.tsx       # Main navigation header
│   │   └── ...              # Other UI components
│   ├── contexts/            # React Context providers
│   │   ├── AuthContext.tsx  # Authentication state
│   │   ├── ThemeContext.tsx # Theme management
│   │   └── AppContext.tsx   # Global app state
│   ├── hooks/               # Custom React hooks
│   │   ├── useAgoraCall.ts  # Agora RTC integration
│   │   ├── useSocket.ts     # Socket.io management
│   │   ├── useApi.ts        # API request helpers
│   │   └── ChatHooks/       # Chat-specific hooks
│   ├── pages/               # Main application pages
│   │   ├── HomePage.tsx     # Main feed page
│   │   ├── AuthPage.tsx     # Login/register page
│   │   ├── GroupPage.tsx    # Group management page
│   │   └── ...              # Other pages
│   ├── config/              # Configuration files
│   │   └── agora.config.ts  # Agora RTC settings
│   ├── utils/               # Utility functions
│   ├── icons/               # Custom icon assets
│   ├── App.tsx              # Main application component
│   ├── main.tsx             # Application entry point
│   └── index.css            # Global styles
├── .env.production          # Production environment variables
├── package.json             # Dependencies and scripts
├── vite.config.ts          # Vite build configuration
├── tailwind.config.js      # Tailwind CSS configuration
└── tsconfig.json           # TypeScript configuration
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Git**

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/phuongnlh/social_media_FE.git
cd social_media_FE
```

2. **Install dependencies**

```bash
npm install
# or
yarn install
```

3. **Environment Setup**
   Create a `.env.local` file in the root directory:

```bash
# API Configuration
VITE_API_BASE_URL=http://localhost:3000

# Agora RTC Configuration
VITE_AGORA_APP_ID=your_agora_app_id
VITE_AGORA_APP_CERTIFICATE=your_agora_app_certificate
```

4. **Start development server**

```bash
npm run dev
# or
yarn dev
```

5. **Open browser**
   Navigate to `http://localhost:5173`

## ⚙️ Configuration

### Environment Variables

| Variable                     | Description                  | Required | Default |
| ---------------------------- | ---------------------------- | -------- | ------- |
| `VITE_API_BASE_URL`          | Backend API URL              | ✅       | -       |
| `VITE_AGORA_APP_ID`          | Agora App ID for video calls | ✅       | -       |
| `VITE_AGORA_APP_CERTIFICATE` | Agora App Certificate        | ✅       | -       |

### Agora RTC Setup

1. Create an account at [Agora.io](https://www.agora.io/)
2. Create a new project
3. Get your App ID and App Certificate
4. Add them to your environment variables

### Backend Integration

This frontend requires a compatible backend API. Ensure your backend provides:

- Authentication endpoints (`/auth/login`, `/auth/register`)
- User management APIs
- Posts and feed endpoints
- Chat and messaging APIs
- Socket.io server for real-time features
- Agora token generation endpoint

## 🎯 Core Features

### 🔐 Authentication System

- JWT-based authentication
- Secure login and registration
- Password reset functionality
- Protected routes

### 📱 Real-time Chat

- Private messaging
- Group chats
- Media sharing (images, videos)
- Emoji reactions
- Read receipts
- Online status indicators

### 📹 Video/Audio Calling

- One-on-one video calls
- Group video conferences
- Audio-only calls
- Screen sharing (planned)
- Call notifications
- In-call chat

### 📝 Posts & Feed

- Create text, image, and video posts
- Like, comment, and share functionality
- Infinite scroll feed
- Post reactions
- Media compression and optimization

### 👥 Groups & Communities

- Create and manage groups
- Admin and member roles
- Group chat integration
- Event planning (planned)
- File sharing within groups

### 🎨 Stories Feature

- 24-hour temporary stories
- Image and video stories
- Story viewers tracking
- Privacy controls

## 📱 Components Overview

### Core Components

#### `CallInterface.tsx`

Manages video/audio call UI with features:

- Call controls (mute, video toggle, end call)
- Participant management
- Screen layouts for different call types
- Minimizable interface

#### `ChatWidget.tsx`

Floating chat interface providing:

- Chat list with unread indicators
- Message composition
- File upload capabilities
- Integration with call features

#### `Post.tsx`

Displays individual posts with:

- Media gallery
- Like/comment/share actions
- User interactions
- Timestamp and metadata

#### `Header.tsx`

Main navigation component featuring:

- User profile access
- Notifications center
- Search functionality
- Theme toggle

### Custom Hooks

#### `useAgoraCall.ts`

Manages Agora RTC integration:

- Call state management
- Audio/video track handling
- User join/leave events
- Call quality optimization

#### `useCallManager.ts`

Orchestrates call functionality:

- Call initiation and acceptance
- Participant management
- Call notifications
- Integration with chat system

#### `useSocket.ts`

Handles real-time communication:

- Socket connection management
- Event listening and emission
- Automatic reconnection
- Error handling

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint

# Additional commands
npm run lint:fix     # Fix ESLint issues automatically
npm run type-check   # Run TypeScript type checking
```

### Code Style Guidelines

- Use TypeScript for type safety
- Follow React hooks best practices
- Implement responsive design patterns
- Use Tailwind CSS for consistent styling
- Write self-documenting code with clear naming

### Performance Optimization

- **Lazy Loading**: Components and routes are lazy-loaded
- **Code Splitting**: Automatic chunking with Vite
- **Image Optimization**: Automatic compression for uploads
- **Caching**: Efficient API response caching
- **Bundle Analysis**: Monitor build size and dependencies

## 🚀 Deployment

### Production Build

```bash
npm run build
```

### Environment Configuration

For production deployment, ensure:

1. Set correct `VITE_API_BASE_URL` in `.env.production`
2. Configure Agora credentials
3. Set up SSL certificates for HTTPS
4. Configure CDN for static assets (optional)

### Deployment Platforms

#### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

#### Netlify

```bash
# Build and deploy
npm run build
# Upload dist/ folder to Netlify
```

#### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## 🧪 Testing

### Running Tests

```bash
npm run test          # Run all tests
npm run test:watch    # Run tests in watch mode
npm run test:coverage # Generate coverage report
```

### Testing Strategy

- Unit tests for utility functions
- Component testing with React Testing Library
- Integration tests for API interactions
- End-to-end tests for critical user flows

## 🤝 Contributing

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Commit with conventional commits**
   ```bash
   git commit -m "feat: add amazing feature"
   ```
5. **Push to your fork**
   ```bash
   git push origin feature/amazing-feature
   ```
6. **Create a Pull Request**

### Commit Convention

- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation updates
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Test additions/updates
- `chore:` Maintenance tasks

### Code Review Process

- All PRs require review
- Automated checks must pass
- Follow established coding standards
- Update documentation as needed

## 🐛 Troubleshooting

### Common Issues

#### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Video Call Issues

- Check Agora credentials
- Ensure HTTPS in production
- Verify network connectivity
- Check browser permissions

#### Socket Connection Problems

- Verify backend server is running
- Check CORS configuration
- Ensure WebSocket support

### Debug Mode

Enable debug logging:

```bash
# Development
VITE_DEBUG=true npm run dev
```

## 📊 Performance Metrics

### Target Metrics

- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **First Input Delay**: < 100ms

### Monitoring

- Core Web Vitals tracking
- Error reporting with Sentry (planned)
- Analytics integration (planned)
- Performance monitoring

## 🔒 Security

### Security Measures

- JWT token handling
- Input sanitization
- XSS protection
- CSRF prevention
- Secure file uploads
- Environment variable protection

### Best Practices

- Regular dependency updates
- Security audit scanning
- Secure communication (HTTPS)
- Data validation
- Access control implementation

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **React Team** for the amazing framework
- **Agora.io** for video calling infrastructure
- **Tailwind CSS** for the utility-first approach
- **Vite** for the blazing-fast build tool
- **Open Source Community** for the incredible libraries

## 📞 Support

For support and questions:

- Create an issue on GitHub
- Contact: [your-email@domain.com]
- Documentation: [Link to detailed docs]

---

**Built with ❤️ by the DailyVibe Team**

_Last updated: November 2025_

# TimelAIne - AI-Powered Alternative History Generator

A full-stack Next.js application that generates alternative history timelines using AI. Create fascinating "what-if" scenarios and explore how history could have unfolded differently.

## ✨ Features

- 🤖 **AI-Powered Generation**: Uses OpenAI GPT-4 to generate realistic alternative history timelines
- 🎛️ **Customizable Settings**: Control reality level, brutality, details, and more
- 📅 **Interactive Timelines**: View and interact with generated timeline events
- 🔄 **Timeline Continuation**: Continue existing timelines with new events
- 💾 **In-Memory Storage**: No external database required - everything stored in memory
- 🌙 **Dark/Light Mode**: Beautiful theme switching with system preference detection
- 📱 **Responsive Design**: Works perfectly on desktop and mobile devices
- ⚡ **Full-Stack**: Integrated backend API routes with Next.js

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- OpenAI API key

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd TimelAIne
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp env.example .env.local
   ```

   Edit `.env.local` and add your OpenAI API key:

   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎯 Usage

### Creating a New Timeline

1. **Enter a starting event** in the text area (e.g., "What if the Roman Empire never fell?")
2. **Adjust settings**:
   - **Reality Level**: Choose from realistic, semi-realistic, or fantastical
   - **Brutality Level**: Select peaceful, moderate, or brutal scenarios
   - **Details**: Toggle detailed descriptions
   - **Population**: Include population changes
   - **Locations**: Include specific locations
   - **Characters**: Include historical figures
   - **Events per Request**: Number of events to generate (1-10)
3. **Click "Generate Timeline"** to create your alternative history

### Continuing a Timeline

1. **View your generated timeline** with all events displayed as cards
2. **Adjust settings** if desired
3. **Click "Continue Timeline"** to add more events to your story

### Timeline Features

- **Event Categories**: Political, Military, Social, Economic, Technological, Environmental, Cultural
- **Impact Levels**: Minor, Moderate, Major, World-Changing
- **Interactive Cards**: Each event shows detailed information
- **Chronological Order**: Events are automatically sorted by date

## 🛠️ Tech Stack

### Frontend

- **Next.js 14.2.5** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components
- **Radix UI** - Headless UI primitives
- **Zustand** - Lightweight state management
- **React Hot Toast** - Toast notifications

### Backend

- **Next.js API Routes** - Serverless API endpoints
- **OpenAI API** - AI-powered timeline generation
- **In-Memory Storage** - Map-based data storage (no database required)

### Development Tools

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TypeScript** - Static type checking

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── health/        # Health check endpoint
│   │   └── timelines/     # Timeline CRUD operations
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── TimelineForm/      # Timeline generation form
│   ├── TimelineDisplay/   # Timeline visualization
│   └── ui/               # shadcn/ui components
├── hooks/                # Custom React hooks
│   └── useTimeline.ts    # Timeline API integration
├── lib/                  # Utility libraries
│   ├── ai.ts            # AI service integration
│   ├── store.ts         # Zustand state management
│   └── utils.ts         # Utility functions
└── types/               # TypeScript type definitions
    └── index.ts         # Core type definitions
```

## 🔧 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint errors
npm run type-check   # Run TypeScript type checking
npm run format       # Format code with Prettier
npm run format:check # Check code formatting
```

### API Endpoints

The application includes a complete REST API:

- `GET /api/health` - Health check
- `POST /api/timelines/generate` - Generate new timeline
- `POST /api/timelines/[id]/continue` - Continue existing timeline
- `GET /api/timelines` - List all timelines
- `GET /api/timelines/[id]` - Get specific timeline
- `PUT /api/timelines/[id]` - Update timeline
- `DELETE /api/timelines/[id]` - Delete timeline
- `POST /api/timelines` - Save timeline

See `BACKEND_API_DOCUMENTATION.md` for detailed API specifications.

## 🚀 Deployment

### Vercel (Recommended)

1. **Push to GitHub**
2. **Connect to Vercel**
3. **Add environment variables**:
   - `OPENAI_API_KEY`: Your OpenAI API key
4. **Deploy**

### Other Platforms

The app can be deployed to any platform that supports Next.js:

```bash
npm run build
npm start
```

## 🔒 Environment Variables

| Variable         | Description                          | Required |
| ---------------- | ------------------------------------ | -------- |
| `OPENAI_API_KEY` | Your OpenAI API key                  | Yes      |
| `OPENAI_MODEL`   | OpenAI model to use (default: gpt-4) | No       |
| `NODE_ENV`       | Environment (development/production) | No       |
| `PORT`           | Server port (default: 3000)          | No       |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

- Check the [Backend API Documentation](BACKEND_API_DOCUMENTATION.md) for technical details
- Review the [Next.js documentation](https://nextjs.org/docs)
- Examine the source code in `src/app/api/` for API implementation

## 🎉 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- AI powered by [OpenAI](https://openai.com/)
- Icons from [Lucide React](https://lucide.dev/)

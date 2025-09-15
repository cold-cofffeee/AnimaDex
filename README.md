# Animadex - AI Animal Identifier

Animadex is an AI-powered animal identification app that gamifies wildlife discovery. Snap photos, identify animals, collect achievements, and compete on leaderboards—all in a fun, interactive experience.

## Features
- **AI Animal Identification:** Instantly recognize animals from your photos using advanced AI models.
- **Achievements & Quests:** Unlock badges, complete quests, and track your wildlife journey.
- **Leaderboards & Leagues:** Compete with friends and global users for top spots.
- **Profile & Bag:** Manage your collection, customize your profile, and view your animal discoveries.
- **Interactive UI:** Modern, responsive interface with modals, toasts, and engaging feedback.
- **Firebase Integration:** Secure authentication and real-time data storage.
- **Netlify Functions:** Serverless backend for AI identification and more.

## Tech Stack
- **Frontend:** React, TypeScript, Vite
- **Backend:** Netlify Functions (TypeScript)
- **AI Service:** Gemini (Google AI)
- **Database & Auth:** Firebase

## Project Structure
```
- App.tsx
- index.html / index.tsx
- components/         # UI components & icons
- data/               # Static data (achievements, leagues, etc.)
- services/           # Firebase, AI, and utility services
- netlify/functions/  # Serverless backend (identify.ts)
- types.ts            # TypeScript types
- vite.config.ts      # Vite configuration
- tsconfig.json       # TypeScript configuration
```

## Getting Started

### Prerequisites
- Node.js (v16+ recommended)
- npm or yarn

### Installation
1. **Clone the repository:**
   ```sh
   git clone https://github.com/mahmudnibir/animadex-ai-animal-identifier.git
   cd animadex-ai-animal-identifier
   ```
2. **Install dependencies:**
   ```sh
   npm install
   # or
   yarn install
   ```
3. **Configure Firebase:**
   - Update `services/firebaseConfig.ts` with your Firebase project credentials.
4. **Run locally:**
   ```sh
   npm run dev
   # or
   yarn dev
   ```
5. **Deploy:**
   - Deploy to Netlify for serverless backend support.

## Contributing

Contributions are welcome! This project is maintained by [@mahmudnibir](https://github.com/mahmudnibir) and [@cold-cofffeee]([https://github.com/hiranmoydas](https://github.com/cold-cofffeee/)).

1. Fork the repo and create your branch: `git checkout -b feature/your-feature`
2. Commit your changes: `git commit -m 'Add some feature'`
3. Push to the branch: `git push origin feature/your-feature`
4. Open a pull request

## License

MIT License. See [LICENSE](LICENSE) for details.

---

> Built with ❤️ by [@mahmudnibir](https://github.com/mahmudnibir) & [@cold-cofffeee]([https://github.com/hiranmoydas](https://github.com/cold-cofffeee/))

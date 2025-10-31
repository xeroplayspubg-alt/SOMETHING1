
# StudyCircle - A Modern React Study Application

Welcome to StudyCircle! This is a production-ready single-page application built with React, TypeScript, and Tailwind CSS. It features AI-powered study tools, collaborative circles, and productivity features like a Pomodoro timer.

## Features

- **AI Study Buddy:** A chat interface to get help and explanations.
- **AI Flashcard Generator:** Create sets of flashcards on any topic.
- **Pomodoro Timer:** Stay focused with a built-in work/break timer.
- **Study Circles:** Discover and join groups to study with others.
- **Responsive Design:** Works beautifully on desktop and mobile devices.
- **Light/Dark Mode:** Choose your preferred theme.
- **Keyboard Accessible:** Navigate and use the app with your keyboard, including a Command Palette (Cmd/Ctrl+K).
- **Mock Mode:** The app is fully functional without a Gemini API key for local development.

## How to Run

This project uses TypeScript and needs a compilation step to run in the browser.

### Prerequisites

- Node.js (v18+)
- A package manager like `npm` or `yarn`

### Option A (Recommended): Using a Dev Server

This is the standard approach for modern web development.

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Set up AI (Optional):**
    To use the real Gemini AI features, you need an API key.
    - Create a file named `.env` in the root of the project.
    - Add your API key to it:
      ```
      API_KEY=your_gemini_api_key_here
      ```
    - The application will automatically use this key. If the key is not provided, it will run in **mock mode** with simulated AI responses.

3.  **Run the Development Server:**
    You'll need a simple dev server that can compile TypeScript on the fly. `vite` is a great choice.
    ```bash
    npm install -D vite
    npx vite
    ```
    This will start a dev server, and you can open the provided URL (usually `http://localhost:5173`) in your browser.

### Option B (No Dev Server - Manual Compilation)

If you prefer not to use a dev server, you can compile the TypeScript files manually and serve the `index.html` file.

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Compile TypeScript:**
    ```bash
    npx tsc
    ```
    This command will transpile all `.tsx` and `.ts` files into `.js` files in the same directories. You'll need to re-run this command every time you make a change.

3.  **Serve `index.html`:**
    You can use any static file server. A simple one is `serve`.
    ```bash
    npm install -g serve
    serve .
    ```
    This will serve the project folder. Open the provided URL in your browser.

## Testing

This project is set up for testing with a framework like Vitest or Jest.

To run tests:
```bash
npm test
```
*(Note: Test scripts and configurations are placeholders in the provided `package.json` and would need to be fully set up in a real-world scenario.)*

## Linting and Formatting

This project should be configured with ESLint and Prettier to maintain code quality.
```bash
npm run lint
```
*(Note: Linter configurations are placeholders in the provided `package.json`.)*

---
Happy studying!

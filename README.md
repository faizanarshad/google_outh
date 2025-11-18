# Google OAuth Login Application

A modern web application with Google OAuth authentication and traditional username/password registration and login.

## Features

- ✅ User registration with username, email, and password
- ✅ User login with username/email and password
- ✅ Google OAuth login integration
- ✅ Beautiful, modern UI with smooth animations
- ✅ Responsive design for mobile and desktop
- ✅ Session management
- ✅ Secure password hashing with bcrypt

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Google Cloud Console account (for OAuth credentials)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google+ API** (or **Google Identity Services API**)
4. Go to **"APIs & Services"** → **"Credentials"**
5. Click **"Create Credentials"** → **"OAuth client ID"**
6. If prompted, configure the OAuth consent screen first:
   - Choose "External" user type
   - Fill in the required information (App name, User support email, Developer contact)
   - Add your email to test users if needed
7. Choose **"Web application"** as the application type
8. **IMPORTANT:** Add the authorized redirect URI:
   - For localhost: `http://localhost:3000/auth/google/callback`
   - The URL must match EXACTLY (including http/https, port number, and path)
9. Click **"Create"** and copy your **Client ID** and **Client Secret**

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and add your credentials:

```
PORT=3000
SESSION_SECRET=your-super-secret-session-key-change-this-in-production
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here
```

### 4. Run the Application

```bash
npm start
```

Or for development with auto-reload:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

1. **Register a new account:**
   - Click "Sign up" on the login page
   - Enter username, email, and password
   - Click "Sign Up"

2. **Login with username/password:**
   - Enter your username/email and password
   - Click "Sign In"

3. **Login with Google:**
   - Click the "Sign in with Google" button
   - Authorize the application in the Google popup
   - You'll be redirected back and logged in

## Project Structure

```
google_outh/
├── server.js              # Express server and authentication logic
├── package.json           # Dependencies and scripts
├── .env                   # Environment variables (create from .env.example)
├── .env.example          # Example environment variables
├── .gitignore            # Git ignore file
├── README.md             # This file
└── public/               # Frontend files
    ├── index.html        # Main HTML page
    ├── styles.css        # CSS styling
    └── script.js         # Frontend JavaScript
```

## Security Notes

⚠️ **Important for Production:**

1. Change `SESSION_SECRET` to a strong, random string
2. Use HTTPS in production (set `cookie.secure: true` in session config)
3. Replace in-memory user storage with a proper database (MongoDB, PostgreSQL, etc.)
4. Add rate limiting to prevent brute force attacks
5. Implement CSRF protection
6. Add input validation and sanitization
7. Use environment variables for all sensitive data

## Technologies Used

- **Backend:** Node.js, Express.js
- **Authentication:** Passport.js, Google OAuth 2.0
- **Password Hashing:** bcryptjs
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Session Management:** express-session

## License

ISC


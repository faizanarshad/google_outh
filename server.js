const express = require('express');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // Set to true in production with HTTPS
}));

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

// In-memory user storage (use a database in production)
const users = [];

// Passport Google OAuth Strategy
const callbackURL = process.env.CALLBACK_URL || `http://localhost:${PORT}/auth/google/callback`;
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: callbackURL
  },
  function(accessToken, refreshToken, profile, done) {
    // Check if user already exists
    let user = users.find(u => u.googleId === profile.id);
    
    if (!user) {
      // Create new user
      user = {
        id: users.length + 1,
        googleId: profile.id,
        username: profile.displayName,
        email: profile.emails[0].value,
        provider: 'google'
      };
      users.push(user);
    }
    
    return done(null, user);
  }
));

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser((id, done) => {
  const user = users.find(u => u.id === id);
  done(null, user);
});

// Routes

// Home page
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// Register route
app.post('/api/register', async (req, res) => {
  const { username, password, email } = req.body;
  
  if (!username || !password || !email) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  
  // Check if user already exists
  if (users.find(u => u.username === username || u.email === email)) {
    return res.status(400).json({ error: 'User already exists' });
  }
  
  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);
  
  // Create new user
  const user = {
    id: users.length + 1,
    username,
    email,
    password: hashedPassword,
    provider: 'local'
  };
  
  users.push(user);
  
  res.json({ message: 'User registered successfully', user: { id: user.id, username: user.username, email: user.email } });
});

// Login route
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  
  // Find user
  const user = users.find(u => u.username === username || u.email === username);
  
  if (!user || !user.password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  // Check password
  const isValid = await bcrypt.compare(password, user.password);
  
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  // Create session
  req.login(user, (err) => {
    if (err) {
      return res.status(500).json({ error: 'Login failed' });
    }
    res.json({ message: 'Login successful', user: { id: user.id, username: user.username, email: user.email } });
  });
});

// Google OAuth routes
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/?error=google_auth_failed' }),
  function(req, res) {
    // Successful authentication
    res.redirect('/?success=logged_in');
  }
);

// Logout route
app.get('/api/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ message: 'Logout successful' });
  });
});

// Get current user
app.get('/api/user', (req, res) => {
  if (req.isAuthenticated()) {
    const { password, ...userWithoutPassword } = req.user;
    res.json({ user: userWithoutPassword });
  } else {
    res.status(401).json({ error: 'Not authenticated' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Make sure to set up your Google OAuth credentials in .env file');
  if (process.env.GOOGLE_CLIENT_ID) {
    console.log(`\nGoogle OAuth Callback URL: ${callbackURL}`);
    console.log('Make sure this EXACT URL is added to your Google Cloud Console:');
    console.log('  - Go to APIs & Services > Credentials');
    console.log('  - Click on your OAuth 2.0 Client ID');
    console.log('  - Add this URL to "Authorized redirect URIs"\n');
  }
});


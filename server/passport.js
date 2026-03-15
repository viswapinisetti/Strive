const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const pool = require('./db');

passport.use(
  new GoogleStrategy(
    {
      clientID:     process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:  `${process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`}/api/auth/google/callback`,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) return done(new Error('No email from Google'));

        // Upsert user: find by google_id or email
        let { rows } = await pool.query(
          'SELECT * FROM users WHERE google_id = $1 OR email = $2 LIMIT 1',
          [profile.id, email]
        );

        let user;
        if (rows.length === 0) {
          // New user — create
          const inserted = await pool.query(
            'INSERT INTO users (email, google_id) VALUES ($1, $2) RETURNING *',
            [email, profile.id]
          );
          user = inserted.rows[0];
          // Auto-create profile
          await pool.query(
            `INSERT INTO profiles (user_id, name) VALUES ($1, $2) ON CONFLICT (user_id) DO NOTHING`,
            [user.id, profile.displayName || '']
          );
        } else {
          user = rows[0];
          // Link google_id if signing in via email account for first time
          if (!user.google_id) {
            await pool.query('UPDATE users SET google_id = $1 WHERE id = $2', [profile.id, user.id]);
          }
        }

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  )
);

// We use JWT (stateless), so no serialize/deserialize needed
passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

module.exports = passport;

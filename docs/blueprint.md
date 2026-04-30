# **App Name**: Badminton Tracker

## Core Features:

- User Authentication: Secure sign-in via Firebase Google Authentication, restricting access to authenticated users only.
- Session Creation: Users can create new badminton sessions by specifying date, time, and an optional location, which are then listed chronologically.
- RSVP System: Players can mark their attendance as 'Going', 'Not Going', or 'Maybe' for each session, with real-time updates and grouping of attendees by status using Firestore.
- Match Recording: Allows users to log matches within sessions by selecting two players for Team A, two for Team B, and entering their scores, with automatic winner determination and storing history in Firestore.
- Player Statistics: Automatic calculation and display of individual player statistics including total matches played, wins, losses, and win ratio, derived from Firestore match data.
- Team Performance Tracking: Tracks and stores win/loss records for specific player combinations to assess team chemistry, based on Firestore match data.
- Global Leaderboard: Ranks players based on their win ratio, with a minimum match threshold (5 matches) to ensure fair representation of top performers.
- Real-time Data Sync: Instant updates for RSVPs, match results, and leaderboard changes across all devices using Firestore's real-time listeners.

## Style Guidelines:

- The interface is optimized for mobile-first, single-hand (thumb) usage, making it ideal for courtside interaction.
- A centralized dashboard displaying the next upcoming session with a one-click RSVP button, a quick view of the leaderboard, and recent match outcomes.
- Highly optimized match entry flow with large, tappable user avatars for team selection and prominent score input controls (e.g., +/- buttons or a numpad).
# CollabClash - Creator Collaboration Platform

CollabClash is a comprehensive Android application that connects creators from different disciplines to collaborate on projects. The platform combines Tinder-style swipe matching for discovery, social media features for community building, and collaboration tools for project execution.

## 📱 Features

### MVP (Phase 1)
- ✅ User Authentication (Email/Password, Google OAuth)
- ✅ Profile Creation & Management
- ✅ Swipe-based Discovery with Matching Algorithm
- ✅ Real-time Messaging System
- ✅ Portfolio Showcase
- ✅ Project Management Tools
- ✅ Premium Subscriptions (Razorpay Integration)

### Upcoming (Phase 2)
- Social Media Features (Posts, Feed, Stories)
- Advanced Analytics Dashboard
- Team Plans
- Job Board

## 🏗️ Architecture

### Android App
- **Language:** Kotlin
- **UI Framework:** Jetpack Compose
- **Architecture:** MVVM (Model-View-ViewModel)
- **Networking:** Retrofit + OkHttp
- **Database:** Room (SQLite)
- **Authentication:** Firebase Auth
- **Image Loading:** Coil
- **Payments:** Razorpay

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Authentication:** JWT
- **Email:** SendGrid
- **File Storage:** AWS S3
- **Real-time:** Socket.IO

## 📁 Project Structure

```
creators-clash/
├── app/                          # Android Application
│   ├── build.gradle             # App-level Gradle configuration
│   ├── src/
│   │   └── main/
│   │       ├── java/com/collabclash/
│   │       │   ├── data/
│   │       │   │   ├── api/           # API services
│   │       │   │   ├── local/         # Room database
│   │       │   │   ├── model/         # Data models
│   │       │   │   └── repository/    # Repository pattern
│   │       │   ├── ui/
│   │       │   │   ├── auth/          # Login/Signup screens
│   │       │   │   ├── discovery/     # Swipe interface
│   │       │   │   ├── chat/          # Messaging
│   │       │   │   ├── profile/       # User profiles
│   │       │   │   ├── settings/      # Settings
│   │       │   │   └── theme/         # UI theme
│   │       │   ├── utils/             # Utilities
│   │       │   ├── MainActivity.kt
│   │       │   └── CollabClashApp.kt
│   │       ├── res/                   # Resources
│   │       └── AndroidManifest.xml
│   └── google-services.json     # Firebase config (add this)
│
├── backend/                      # Backend API
│   ├── controllers/             # Request handlers
│   ├── models/                  # Database models
│   ├── routes/                  # API routes
│   │   ├── auth.js             # Authentication routes
│   │   ├── users.js            # User routes
│   │   ├── discovery.js        # Discovery routes
│   │   ├── matches.js          # Matching routes
│   │   ├── messages.js         # Messaging routes
│   │   ├── projects.js         # Project routes
│   │   └── subscriptions.js    # Payment routes
│   ├── middleware/              # Express middleware
│   │   └── auth.js             # JWT authentication
│   ├── services/                # Business logic
│   │   └── email.js            # Email service
│   ├── config/                  # Configuration
│   │   └── database.js         # PostgreSQL config
│   ├── server.js               # Entry point
│   ├── package.json            # Dependencies
│   └── .env.example            # Environment variables template
│
├── database/
│   ├── migrations/
│   │   └── 001_initial_schema.sql   # Database schema
│   └── seeds/                        # Seed data
│
├── build.gradle                 # Project-level Gradle
├── settings.gradle             # Gradle settings
└── README.md                   # This file
```

## 🚀 Getting Started

### Prerequisites

#### For Android App:
- Android Studio Hedgehog (2023.1.1) or later
- JDK 17 or later
- Android SDK (API 26+)
- Gradle 8.0+

#### For Backend:
- Node.js 18+ and npm
- PostgreSQL 14+
- SendGrid account (for emails)
- AWS account (for S3 storage)
- Razorpay account (for payments)
- Firebase project (for authentication & push notifications)

### Installation

#### 1. Clone the Repository

```bash
git clone https://github.com/RealBhupesh/creators-clash.git
cd creators-clash
```

#### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your credentials
nano .env
```

**Required Environment Variables:**

```env
# Database
DATABASE_URL=postgresql://username:password@localhost:5432/collabclash
DB_HOST=localhost
DB_PORT=5432
DB_NAME=collabclash
DB_USER=your_db_user
DB_PASSWORD=your_db_password

# JWT
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRY=24h

# SendGrid (Email)
SENDGRID_API_KEY=your_sendgrid_api_key
FROM_EMAIL=noreply@collabclash.com

# AWS S3
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
S3_BUCKET_NAME=collabclash-media
AWS_REGION=us-east-1

# Razorpay (Payments)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Firebase
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_PRIVATE_KEY=your_firebase_private_key
FIREBASE_CLIENT_EMAIL=your_firebase_client_email

# App URLs
APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001
```

**Setup PostgreSQL Database:**

```bash
# Create database
createdb collabclash

# Run migrations
psql collabclash < ../database/migrations/001_initial_schema.sql
```

**Start Backend Server:**

```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:3000`

#### 3. Android App Setup

**Configure Firebase:**

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or use existing one
3. Add Android app with package name: `com.collabclash`
4. Download `google-services.json`
5. Place it in `app/` directory

**Update API Base URL:**

Edit `app/src/main/java/com/collabclash/data/api/RetrofitClient.kt`:

```kotlin
private const val BASE_URL = "http://10.0.2.2:3000/" // For Android Emulator
// OR
private const val BASE_URL = "http://YOUR_IP:3000/" // For Physical Device
// OR
private const val BASE_URL = "https://your-production-url.com/" // For Production
```

**Build and Run:**

1. Open project in Android Studio
2. Sync Gradle files
3. Connect Android device or start emulator
4. Click Run ▶️

## 📊 Database Schema

The application uses PostgreSQL with the following main tables:

- `users` - User accounts and profiles
- `skills` - User skills and expertise levels
- `portfolio_items` - Portfolio showcases
- `collaboration_preferences` - User preferences
- `swipes` - Swipe history
- `matches` - Matched users
- `messages` - Chat messages
- `projects` - Collaboration projects
- `tasks` - Project tasks
- `reviews` - User reviews
- `subscriptions` - Premium subscriptions
- `notifications` - App notifications

See `database/migrations/001_initial_schema.sql` for complete schema.

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Login
- `POST /api/auth/verify-email` - Verify email
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update profile
- `POST /api/users/:id/portfolio` - Add portfolio item

### Discovery & Matching
- `GET /api/discovery/profiles` - Get discovery profiles
- `POST /api/swipes` - Record swipe
- `GET /api/matches` - Get matches

### Messaging
- `GET /api/conversations` - Get conversations
- `GET /api/conversations/:id/messages` - Get messages
- `POST /api/conversations/:id/messages` - Send message

### Projects
- `POST /api/projects` - Create project
- `GET /api/projects` - Get user projects
- `GET /api/projects/:id` - Get project details
- `POST /api/projects/:id/tasks` - Create task

### Subscriptions
- `POST /api/subscriptions` - Create subscription
- `GET /api/subscriptions/current` - Get current subscription
- `POST /api/subscriptions/cancel` - Cancel subscription

## 💰 Pricing Plans

### Free
- 50 swipes per day
- 3 active projects
- 5 portfolio items
- Basic filters

### Creator Pro (₹499/month or ₹4,999/year)
- Unlimited swipes
- Unlimited projects
- 20 portfolio items
- Advanced filters
- Profile boost
- Verified badge
- Analytics dashboard

### Team Plan (₹1,999/month or ₹19,999/year)
- Everything in Pro
- Up to 5 team members
- Advanced project management
- API access
- Dedicated support

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Android Testing
- Unit Tests: Run in Android Studio
- UI Tests: Use Espresso framework
- Manual Testing: Follow test cases in documentation

## 🚢 Deployment

### Backend Deployment (AWS/DigitalOcean/Heroku)

```bash
# Example: Deploy to Heroku
heroku create collabclash-api
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set NODE_ENV=production
git push heroku main
```

### Android App Deployment

1. **Build Release APK:**
   ```bash
   ./gradlew assembleRelease
   ```

2. **Generate Signed Bundle:**
   - Build → Generate Signed Bundle/APK
   - Select Android App Bundle
   - Create or select keystore
   - Build release bundle

3. **Upload to Google Play Console:**
   - Go to [Google Play Console](https://play.google.com/console)
   - Create app or select existing
   - Upload AAB file
   - Complete store listing
   - Submit for review

## 🔒 Security

- All passwords are hashed using bcrypt (10 salt rounds)
- JWT tokens for authentication (24-hour expiry)
- HTTPS enforced on all endpoints
- Rate limiting: 100 requests/15 minutes
- Input validation on all forms
- XSS protection
- CORS configured
- SQL injection prevention

## 📝 License

This project is licensed under the MIT License.

## 👥 Contributors

- Development Team: [Your Team]
- Project Lead: Bhupesh

## 🐛 Bug Reports

Report bugs at: https://github.com/RealBhupesh/creators-clash/issues

## 📧 Contact

For questions or support: support@collabclash.com

---

**Built with ❤️ for creators, by creators**

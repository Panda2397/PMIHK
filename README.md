# VsFire — Project Summary & MVP Roadmap

## Project Vision

VsFire is a community-driven fire safety and emergency response platform focused on:

- residential estates
- public housing communities
- emergency coordination
- localized building/block discussions
- crowdsourced hazard reporting
- preparedness education
- shelter/resource coordination

The project combines:

- prevention
- emergency response
- recovery support
- community collaboration

into one integrated mobile-first platform.

---

# Current Technical Stack

## Frontend

- Next.js App Router
- React
- TypeScript
- TailwindCSS
- Zustand
- Axios
- Mobile-first responsive design

## Backend

- FastAPI
- SQLAlchemy ORM
- PostgreSQL
- Alembic migrations
- JWT Authentication

---

# Current Database Architecture

## Buildings

Represents estates / residential communities.

Examples:

- Tai Wo Estate
- Wang Tau Hom Estate

Fields include:

- multilingual names
- coordinates
- district
- region
- estate type
- risk level
- intake year

---

## Building Blocks

Each building contains multiple blocks.

Examples:

- Wang Chak House
- Fook Wo House

Blocks are:

- individually searchable
- independently discussable
- independently reportable

---

# Current Completed Features

# ✅ Authentication System

- JWT login/register
- `/me` endpoint
- Zustand auth persistence
- auto logout on 401
- interceptor-based token handling
- anonymous posting support

---

# ✅ Building & Map System

- government estate data extraction
- PRH / HOS import scripts
- multilingual building support
- building/block database structure
- map integration
- estate pins
- emergency map mode foundation
- geolocation support

---

# ✅ Building / Block Forum System

## Block Forum

Implemented:

- block forum feed
- block forum detail page
- nested replies
- inline reply editor
- Reddit-style vote system
- image upload support
- mobile responsive UI
- anonymous mode
- reaction persistence
- recursive threaded replies
- category filtering
- sorting

---

## Building Forum

Implemented:

- building-wide forum feed
- aggregated block + building posts
- building-wide posts (`block_id = null`)
- mobile optimized Reddit-style UI
- building forum detail page
- image upload support
- voting system
- filtering system
- sorting system

---

# ✅ Reaction System

Implemented:

- upvote/downvote logic
- toggle behavior
- reaction persistence
- reply reactions
- post reactions
- Reddit-style reaction UI
- user-specific reaction state

Reaction logic:

- clicking same reaction again cancels it
- switching like/dislike automatically updates counts

---

# ✅ Media Upload

Implemented:

- image preview
- image validation
- JPG / PNG / WEBP support
- image upload endpoints
- UUID image filenames
- static image serving

---

# ✅ Emergency Map Foundation

Implemented:

- shelter pins
- hospital pins
- incident pins
- emergency mode UI
- nearby resource logic
- emergency detail sheet UI

---

# ✅ Mobile Responsive UX

Implemented:

- mobile-first layouts
- Reddit-style compact cards
- responsive forum feed
- responsive vote controls
- responsive filters
- improved spacing hierarchy

---

# Partially Implemented Features

# 🟡 Issue Reporting System

Current:

- some UI foundation exists
- some issue/forum relationship exists

Still missing:

- structured issue lifecycle
- open/closed state
- solved/unsolved state
- severity system
- issue labels/tags
- admin moderation flow
- issue history

---

# 🟡 Safety Reporting System

Current:

- some UI foundation exists

Still missing:

- backend persistence
- emergency aggregation
- responder/admin dashboard
- analytics

---

# Remaining MVP Features

# Prevention Stage

## 1. Issue / Hazard Reporting System

To implement:

- GitHub-style issue workflow
- open/closed status
- solved/unsolved status
- severity levels
- issue labels
- issue filtering
- image attachments
- issue moderation
- issue escalation

### Smart Reporting Questionnaire

Goal:

Allow non-technical residents to report hazards easily.

Examples:

- smoke smell
- blocked corridor
- damaged extinguisher
- fire alarm malfunction

Questionnaire should simplify reporting.

---

## 2. Building Danger Level System

To implement:

- building risk scoring
- unresolved issue weighting
- severity aggregation
- incident frequency scoring
- nearby fire incident influence

Initial implementation:

- rule-based

Future:

- ML-assisted prediction

---

## 3. Educational Dashboard

To implement:

- fire safety articles
- educational videos
- emergency preparation guides
- evacuation checklists
- emergency contact information
- what to bring during evacuation
- fire alarm activation guidance
- emergency response tips

Potential future:

- gamification
- quizzes
- learning rewards

---

# Emergency Stage

## 1. Real-Time Emergency Map

Current:

- UI foundation exists

Still missing:

- live fire data
- real-time updates
- dynamic emergency routing
- responder coordination
- WebSocket updates

---

## 2. Notification / Alert System

To implement:

- push notifications
- nearby fire alerts
- estate-specific alerts
- shelter updates
- evacuation notices
- emergency escalation notifications

Possible technologies:

- Firebase Cloud Messaging (FCM)
- Expo Notifications
- OneSignal

---

## 3. Shelter Resource Coordination

To implement:

- shelter dashboards
- resource inventory
- shelter capacity tracking
- donation coordination
- request fulfillment tracking

Examples:

- water
- food
- medicine
- blankets
- emergency equipment

---

## 4. Unit Safety Reporting

To implement:

Residents can report:

- safe
- trapped
- assistance required
- evacuated

Need:

- unit-level visualization
- responder dashboard
- emergency analytics
- aggregation logic

---

## 5. Search & Tracking System

Potential features:

- emergency people finder
- missing person coordination
- shelter check-in system
- forum-style emergency tracking

Requires:

- privacy considerations
- moderation
- verification logic

---

## 6. Admin Moderation System

To implement:

- admin dashboard
- content moderation
- user reports
- emergency override controls
- issue moderation
- shelter moderation

Very important before production deployment.

---

# Recovery Stage

## 1. Smart Subsidy Checker

To implement:

- questionnaire flow
- eligibility engine
- subsidy recommendation system
- application guidance

---

## 2. Mental Health Support

To implement:

- support questionnaire
- hotline matching
- NGO resource recommendation
- trauma support resources

---

# Important Technical Features Still Missing

## Real-Time Infrastructure

- WebSockets
- live updates
- push notification queue
- presence system

---

## Security Hardening

- rate limiting
- upload malware scanning
- admin permissions
- audit logs
- abuse prevention

---

## Scalability

- cloud object storage
- CDN
- queue workers
- caching layer
- search indexing

---

# Recommended MVP Priority Order

## Tier 1 — Core MVP Completion

1. Finish issue reporting system
2. Finish emergency unit reporting
3. Push notification system
4. Admin moderation
5. Building risk/danger scoring

---

## Tier 2 — Strong Demo Features

6. Educational dashboard
7. Shelter resource coordination
8. Emergency escalation system
9. Real-time updates

---

## Tier 3 — Future Expansion

10. Subsidy checker
11. Mental health support
12. AI fire risk prediction
13. IoT integration

---

# Strongest Current Differentiators

The strongest parts of VsFire are:

- hyperlocal building/block forums
- Reddit-style emergency discussion UX
- nested community coordination
- emergency map integration
- crowdsourced reporting
- estate/block hierarchy system
- community-based emergency coordination

The app is becoming:

> a localized community emergency coordination platform

rather than only:

- a reporting tool
- a static alert dashboard
- a government announcement portal

---

# Suggested Future Architecture Expansion

## Future Infrastructure

Potential additions:

- WebSocket server
- Redis cache
- background workers
- S3 / Cloudflare R2 storage
- search engine indexing
- analytics pipeline

---

# Long-Term Vision

VsFire can eventually become:

- community emergency coordination platform
- fire safety ecosystem
- preparedness education platform
- shelter coordination network
- disaster recovery assistance platform
- localized civic-tech infrastructure

---

# Current Overall Status

Current state:

- strong backend foundation
- scalable forum architecture
- solid mobile UX direction
- realistic community interaction model
- extensible emergency architecture

Main remaining work:

- issue system completion
- notification system
- emergency workflows
- moderation
- deployment
- real-time infrastructure
- AI/risk features
- production hardening

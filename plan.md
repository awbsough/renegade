# RENEGADE BBS Web Application - Development Plan

## Project Overview
Recreating the classic RENEGADE BBS software as a **pure retro terminal experience** in the browser, preserving the authentic character-based interface and ANSI art aesthetic that made BBSes legendary.

## Technical Stack Decisions

### Frontend
- **Terminal**: xterm.js as the primary interface (full-screen terminal emulator)
- **Framework**: Vanilla TypeScript + minimal framework for terminal management
- **Styling**: Pure ANSI escape codes and character-based graphics
- **Real-time**: Socket.io client for terminal I/O over WebSocket
- **Build Tool**: Vite for fast development and building
- **Fonts**: Classic monospace fonts (IBM VGA, MS-DOS codepage 437)

### Backend
- **Runtime**: Node.js 18+ with Express.js
- **Language**: TypeScript for consistency and type safety
- **Database**: PostgreSQL for structured data with proper relations
- **ORM**: Prisma for type-safe database operations
- **Real-time**: Socket.io for terminal session management
- **Authentication**: JWT with refresh tokens
- **File Storage**: Local filesystem initially, S3-compatible for production
- **Validation**: Zod for runtime type validation
- **ANSI Engine**: Custom ANSI art rendering and screen management system

### Infrastructure
- **Development**: Docker Compose for local development
- **Database**: PostgreSQL 15+
- **Cache**: Redis for session storage and terminal state
- **File Upload**: Terminal-based file transfer protocols (XMODEM/YMODEM style)
- **Security**: Helmet.js, CORS, rate limiting

## Project Structure
```
renegade/
├── frontend/                 # Terminal-based web client
│   ├── src/
│   │   ├── terminal/         # xterm.js terminal management
│   │   ├── ansi/            # ANSI art rendering and utilities
│   │   ├── commands/        # Terminal command handlers
│   │   ├── screens/         # BBS screen definitions
│   │   ├── protocols/       # File transfer protocols
│   │   └── types/           # TypeScript type definitions
│   ├── assets/
│   │   ├── fonts/           # Retro monospace fonts
│   │   ├── ansi/            # ANSI art files
│   │   └── sounds/          # Optional BBS sound effects
│   └── package.json
├── backend/                  # BBS Terminal Server
│   ├── src/
│   │   ├── terminal/        # Terminal session management
│   │   ├── screens/         # Server-side screen rendering
│   │   ├── commands/        # BBS command processors
│   │   ├── ansi/            # ANSI art and screen utilities
│   │   ├── middleware/      # Custom middleware
│   │   ├── services/        # Business logic
│   │   ├── models/          # Database models (Prisma)
│   │   └── types/           # TypeScript type definitions
│   ├── prisma/              # Database schema and migrations
│   ├── ansi-art/            # ANSI art library
│   ├── uploads/             # File storage (development)
│   └── package.json
├── shared/                   # Shared types and utilities
├── docker-compose.yml        # Development environment
├── docs/                     # Documentation
└── README.md
```

## Development Phases

### Phase 1: Terminal Foundation Setup (Week 1)
**Goal**: Establish retro terminal environment and basic BBS infrastructure

**Tasks**:
- [ ] Initialize project repositories (terminal client/BBS server)
- [ ] Set up TypeScript configurations
- [ ] Configure Docker Compose with PostgreSQL and Redis
- [ ] Set up xterm.js with full-screen terminal interface
- [ ] Create ANSI escape code rendering system
- [ ] Implement IBM VGA font and character set support
- [ ] Build basic terminal session management with Socket.io
- [ ] Create ANSI art loading and display system
- [ ] Set up terminal command parsing infrastructure

**Deliverables**: 
- Working terminal-based development environment
- Full-screen BBS terminal interface
- ANSI art rendering system

### Phase 2: User Authentication & Management (Week 2)
**Goal**: Terminal-based login system with classic BBS user management

**Database Schema**:
```sql
Users: id, username, password_hash, role, access_level (1-26), last_login, total_logins, created_at
UserProfiles: user_id, real_name, location, phone, bio, signature, ansi_avatar
UserSessions: user_id, terminal_session_id, login_time, last_activity
UserStats: user_id, messages_posted, files_uploaded, files_downloaded, total_time_online
```

**Tasks**:
- [ ] Design classic BBS login sequence with ANSI art
- [ ] Implement terminal-based user registration flow
- [ ] Create password verification with retry limits
- [ ] Build 26-level access control system
- [ ] Design user profile editor (terminal forms)
- [ ] Implement "last callers" display
- [ ] Create user statistics tracking
- [ ] Build "new user questionnaire" system
- [ ] Add terminal-based user listing and search

**Deliverables**:
- Complete terminal-based authentication
- Classic BBS login/registration experience
- User profile management via terminal interface

### Phase 3: Main Menu & Navigation System (Week 3)
**Goal**: Classic BBS main menu and navigation structure

**Tasks**:
- [ ] Design iconic BBS main menu with ANSI art
- [ ] Implement command-driven navigation (single key commands)
- [ ] Create menu system with access level restrictions
- [ ] Build "lightbar" menu system (arrow key navigation)
- [ ] Implement help system and command reference
- [ ] Create user statistics display screens
- [ ] Build "who's online" display
- [ ] Add system information and statistics screens
- [ ] Implement time/date display and user time limits

**Deliverables**:
- Classic BBS main menu system
- Complete navigation framework
- User interface standards for all screens

### Phase 4: Message System - Classic BBS Style (Week 4-5)
**Goal**: Traditional BBS messaging with message bases and private mail

**Database Schema**:
```sql
MessageBases: id, name, description, access_level_read, access_level_post, moderator_id
Messages: id, base_id, user_id, to_user_id, subject, body, date_posted, times_read
MessageReplies: id, original_message_id, user_id, body, date_posted
PrivateMessages: id, from_user_id, to_user_id, subject, body, date_sent, date_read, deleted
```

**Tasks**:
- [ ] Create message base listing and selection
- [ ] Build message reading interface with ANSI formatting
- [ ] Implement message posting with full-screen editor
- [ ] Create private message system (email-style)
- [ ] Build message threading and reply system
- [ ] Add message search functionality
- [ ] Implement message import/export (QWK packets)
- [ ] Create moderator tools for message management
- [ ] Build automatic message scanning/new message detection

**Deliverables**:
- Complete message base system
- Private messaging functionality
- Classic BBS message reading experience

### Phase 5: File Areas & Transfer System (Week 6)
**Goal**: Traditional BBS file areas with upload/download and file points

**Database Schema**:
```sql
FileAreas: id, name, description, access_level_view, access_level_download, access_level_upload
Files: id, area_id, uploader_id, filename, original_name, description, size, upload_date, download_count, points_cost
FilePoints: user_id, points_balance, points_earned_uploads, points_spent_downloads
FileTransfers: id, user_id, file_id, transfer_type, start_time, completion_time, success
```

**Tasks**:
- [ ] Create file area browsing with descriptions
- [ ] Implement file upload system with progress
- [ ] Build file download with transfer protocols
- [ ] Create file points economy system
- [ ] Add file search and tagging
- [ ] Build upload/download ratio tracking
- [ ] Implement file transfer queue system
- [ ] Create file area statistics and "top files"
- [ ] Add batch file operations

**Deliverables**:
- Complete file transfer system
- Points-based file economy
- Classic BBS file area experience

### Phase 6: ANSI Customization & Art System (Week 7)
**Goal**: Full ANSI art customization and user personalization

**Database Schema**:
```sql
AnsiScreens: id, screen_name, ansi_content, access_level, created_by, is_system_screen
UserAnsiPrefs: user_id, custom_login_screen, custom_menu_screen, color_preferences
AnsiGallery: id, title, artist, ansi_content, upload_date, user_id, category
```

**Tasks**:
- [ ] Build ANSI art editor/viewer in terminal
- [ ] Create customizable screen system (login, menus, etc.)
- [ ] Implement ANSI art gallery and sharing
- [ ] Add user signature customization with ANSI
- [ ] Create screen transition effects
- [ ] Build ANSI animation support
- [ ] Implement user avatar system (ANSI-based)
- [ ] Add seasonal/event-based screen changes
- [ ] Create ANSI art contest and voting system

**Deliverables**:
- Complete ANSI customization system
- User-generated content sharing
- Authentic BBS personalization experience

### Phase 7: Door Games & External Programs (Week 8)
**Goal**: Classic BBS door game integration

**Database Schema**:
```sql
DoorGames: id, name, description, command_line, access_level, max_time_limit, multiplayer
GameScores: user_id, game_id, score, game_date, rank
GameSessions: id, user_id, game_id, start_time, end_time, session_data
```

**Tasks**:
- [ ] Research and port classic BBS door games to web
- [ ] Build door game launcher and session management
- [ ] Create game state persistence system
- [ ] Implement inter-game messaging and tournaments
- [ ] Build leaderboard and achievement system
- [ ] Add game time limits and scheduling
- [ ] Create multiplayer game coordination
- [ ] Port popular games: Trade Wars, LORD, Usurper
- [ ] Build game installation and configuration tools

**Deliverables**:
- Working door game system
- Collection of ported classic games
- Tournament and scoring framework

### Phase 8: SysOp Tools & Administration (Week 9)
**Goal**: Complete system operator control panel

**Tasks**:
- [ ] Build terminal-based SysOp menu system
- [ ] Create user management and editing tools
- [ ] Implement system configuration interfaces
- [ ] Build log file viewers and analysis tools
- [ ] Create backup and maintenance utilities
- [ ] Add system statistics and monitoring
- [ ] Implement user validation and verification tools
- [ ] Build message base and file area management
- [ ] Create automated maintenance scripts

**Deliverables**:
- Complete SysOp control system
- System monitoring and maintenance tools
- User and content management interfaces

### Phase 9: Network Features & Multi-Line Support (Week 10)
**Goal**: Multiple user connections and networking capabilities

**Tasks**:
- [ ] Implement multi-line support (multiple concurrent users)
- [ ] Build inter-user chat and paging system
- [ ] Create message networking (FidoNet-style)
- [ ] Add file distribution networks
- [ ] Implement BBS list and linking
- [ ] Build user-to-user file transfers
- [ ] Create group chat rooms and conferences
- [ ] Add external API integration for content feeds
- [ ] Implement federation with other BBS instances

**Deliverables**:
- Multi-user concurrent access
- Inter-BBS networking features
- Real-time user communication

### Phase 10: Security & System Hardening (Week 11)
**Goal**: Secure the terminal environment and prevent abuse

**Tasks**:
- [ ] Implement terminal input sanitization
- [ ] Add comprehensive rate limiting
- [ ] Security audit of file transfer system
- [ ] Build intrusion detection and logging
- [ ] Implement session timeout and limits
- [ ] Add ANSI bomb protection
- [ ] Create user behavior monitoring
- [ ] Build automated abuse detection
- [ ] Implement emergency lockdown procedures

**Deliverables**:
- Hardened terminal security
- Comprehensive abuse prevention
- System monitoring and alerting

### Phase 11: Polish & Launch Preparation (Week 12)
**Goal**: Final polish and production deployment

**Tasks**:
- [ ] Create comprehensive SysOp documentation
- [ ] Build user tutorial and help system
- [ ] Optimize terminal performance and responsiveness
- [ ] Create installation and setup automation
- [ ] Build system migration and backup tools
- [ ] Add telnet-style external access option
- [ ] Create promotional ANSI art and materials
- [ ] Establish beta testing program
- [ ] Prepare historical BBS content and archives

**Deliverables**:
- Production-ready BBS system
- Complete documentation and setup guides
- Marketing and community outreach materials

## Key Design Principles

### 1. Authentic Terminal Experience
- Everything happens in the terminal - no modern web UI elements
- Respect 80x25 character limitations (with optional extended modes)
- Use authentic ANSI escape codes and character graphics
- Preserve the typing/command-driven interaction model

### 2. Character-Perfect Recreation
- Support IBM PC character set (CP437) and VGA fonts
- Implement authentic ANSI art rendering and display
- Recreate classic BBS sound effects and notifications
- Honor traditional BBS conventions and terminology

### 3. Community & Nostalgia
- Focus on features that built tight-knit BBS communities
- Preserve the "local personality" aspects of individual BBSes
- Support traditional BBS culture: handles, signatures, ANSI art
- Maintain the "earn your way" philosophy of file sharing

### 4. Performance in Constraints
- Optimize for the terminal environment and character-based display
- Ensure responsive typing and command execution
- Handle multiple concurrent terminal sessions efficiently
- Respect bandwidth limitations of the era (even if not necessary)

---

**This is going to be PURE retro BBS experience - no compromises with modern web bullshit!** 🔥 
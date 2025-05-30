# RENEGADE BBS - Web Terminal Edition

A pure retro BBS experience recreated for the modern web. This project brings the authentic terminal-based Bulletin Board System experience to your browser, complete with ANSI art, classic navigation, and the nostalgic feel of 1990s online communities.

## 🎯 Project Goals

- **Authentic Terminal Experience**: Pure character-based interface with no modern web UI elements
- **ANSI Art & Graphics**: Full support for CP437 character set and classic BBS art
- **Classic BBS Features**: Messages, files, door games, user profiles, and more
- **Real-time Terminal**: WebSocket-based terminal with xterm.js for authentic feel
- **Retro Aesthetics**: Preserving the look, feel, and culture of original BBSes

## 🛠 Tech Stack

### Frontend
- **xterm.js** - Full-featured terminal emulator
- **TypeScript** - Type-safe development
- **Vite** - Fast development and building
- **Socket.io** - Real-time communication

### Backend
- **Node.js + Express** - Server framework
- **Socket.io** - WebSocket terminal sessions
- **PostgreSQL** - User data and content
- **Redis** - Session management and caching
- **Prisma** - Database ORM

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Docker and Docker Compose
- Git

### Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd renegade
   ```

2. **Start the infrastructure:**
   ```bash
   docker-compose up -d
   ```
   This starts PostgreSQL and Redis containers.

3. **Set up the backend:**
   ```bash
   cd backend
   npm install
   
   # Copy environment template
   cp env.example .env
   
   # Initialize database
   npm run db:generate
   npm run db:push
   ```

4. **Set up the frontend:**
   ```bash
   cd ../frontend
   npm install
   ```

5. **Start development servers:**
   
   Backend (in one terminal):
   ```bash
   cd backend
   npm run dev
   ```
   
   Frontend (in another terminal):
   ```bash
   cd frontend
   npm run dev
   ```

6. **Access the BBS:**
   Open your browser to `http://localhost:3000`

## 🎮 Using the BBS

### First Connection
- When you first connect, you'll see the RENEGADE welcome screen
- Press any key to enter the terminal interface
- Type `help` to see available commands

### Basic Commands
- `help` or `?` - Show command help
- `who` or `users` - See who's online
- `time` - Current system time
- `clear` or `cls` - Clear screen
- `login` - Login to the system
- `logout` - Logout
- `quit` or `exit` - Disconnect

### Terminal Features
- **Full keyboard support** - All keys work as expected
- **ANSI color support** - Rich colors and graphics
- **Copy/paste** - Modern clipboard integration
- **Resize handling** - Adapts to window size
- **Control keys** - Ctrl+C, Ctrl+D, etc.

## 📁 Project Structure

```
renegade/
├── frontend/                 # Terminal web client
│   ├── src/
│   │   ├── terminal/         # xterm.js management
│   │   ├── ansi/            # ANSI rendering
│   │   └── types/           # TypeScript types
├── backend/                  # BBS server
│   ├── src/
│   │   ├── terminal/        # Session management
│   │   ├── ansi/            # Screen management
│   │   ├── services/        # Database/Redis
│   │   └── types/           # TypeScript types
├── shared/                   # Shared types
├── docs/                     # Documentation
└── docker-compose.yml        # Development environment
```

## 🔧 Development

### Phase 1 Status ✅
- [x] Terminal foundation with xterm.js
- [x] Socket.io communication
- [x] Basic ANSI rendering
- [x] PostgreSQL + Redis setup
- [x] Terminal session management
- [x] Command parsing
- [x] ANSI screen system

### Commands Available
- Basic terminal interaction
- Help system
- User listing
- Time display
- Screen clearing
- Connection management

### ANSI Art Support
- Built-in welcome screens
- CP437 character mapping
- Color and formatting
- Box drawing characters
- Custom screen loading

## 🎨 ANSI Art

The system includes a complete ANSI art management system:

- **Default Screens**: Welcome, login, main menu
- **Custom Screens**: Load your own .ans files
- **Character Support**: Full CP437 character set
- **Color Support**: 16-color ANSI palette

Place `.ans` files in `backend/ansi-art/` to load them automatically.

## 🐳 Docker Development

The included `docker-compose.yml` provides:
- PostgreSQL 15 database
- Redis 7 cache
- Redis Commander (optional UI)
- Automatic networking
- Data persistence

Start with: `docker-compose up -d`
Stop with: `docker-compose down`

## 🔧 Configuration

Environment variables (backend/.env):

```bash
# Database
DATABASE_URL="postgresql://renegade:retroBBS1985@localhost:5432/renegade_bbs"

# Redis
REDIS_URL="redis://localhost:6379"

# Server
PORT=8080
NODE_ENV="development"

# BBS Settings
BBS_NAME="RENEGADE BBS"
BBS_SYSOP="System Operator"
BBS_LOCATION="Cyberspace"
BBS_PHONE="555-BBS-RETRO"
```

## 🚧 Coming Next (Phase 2+)

- User authentication and registration
- Message system with bases
- File areas and transfers
- Door games integration
- Multi-user chat
- SysOp tools
- Network features

## 🎯 The Vision

This project aims to recreate the authentic BBS experience that connected communities in the 1980s and 1990s. Every feature is designed to honor the original aesthetic and functionality while providing modern reliability and security.

**No modern web UI elements. No mobile responsiveness. Just pure terminal BBS experience.**

## 📞 Getting Help

- Check the in-system help: Type `help` in the terminal
- Review the documentation in the `docs/` folder
- Check the Phase 1 plan in `plan.md`

---

**Welcome to the past. The year is 1995, and BBSes rule the digital underground.**

*Project Status: Phase 1 Complete - Terminal Foundation Established* 
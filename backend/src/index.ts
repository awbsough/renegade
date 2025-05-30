import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import { TerminalSessionManager } from './terminal/TerminalSessionManager';
import { AnsiScreenManager } from './ansi/AnsiScreenManager';
import { initializeDatabase } from './services/database';
import { initializeRedis } from './services/redis';
import type { 
  ServerToClientEvents, 
  ClientToServerEvents 
} from '../../shared/types';
import { PrismaClient } from '@prisma/client';

// Load environment variables
dotenv.config();

const { PORT = 8080, NODE_ENV = 'development' } = process.env;

class RenegadeBBSServer {
  private app: express.Application;
  private server: ReturnType<typeof createServer>;
  private io: SocketIOServer<ClientToServerEvents, ServerToClientEvents>;
  private terminalSessionManager!: TerminalSessionManager;
  private ansiScreenManager: AnsiScreenManager;
  private prisma!: PrismaClient;

  constructor() {
    this.app = express();
    this.server = createServer(this.app);
    this.io = new SocketIOServer(this.server, {
      cors: {
        origin: NODE_ENV === 'development' ? "http://localhost:3000" : false,
        methods: ["GET", "POST"],
        credentials: true
      },
      transports: ['websocket', 'polling'],
      allowEIO3: true,
    });

    this.ansiScreenManager = new AnsiScreenManager();
  }

  async initialize(): Promise<void> {
    try {
      // Initialize database connection
      this.prisma = await initializeDatabase();
      console.log('✓ Database connected successfully');

      // Now create terminal session manager with Prisma client
      this.terminalSessionManager = new TerminalSessionManager(this.io, this.prisma);

      // Initialize Redis connection
      await initializeRedis();
      console.log('✓ Redis connected successfully');

      // Set up middleware
      this.setupMiddleware();

      // Set up routes
      this.setupRoutes();

      // Set up Socket.io handlers
      this.setupSocketHandlers();

      // Load initial ANSI screens
      await this.ansiScreenManager.loadDefaultScreens();
      console.log('✓ ANSI screens loaded');

      console.log(`🚀 RENEGADE BBS Server initialized`);

    } catch (error) {
      console.error('❌ Failed to initialize server:', error);
      throw error;
    }
  }

  private setupMiddleware(): void {
    // Security middleware
    this.app.use(helmet({
      contentSecurityPolicy: false, // Allow socket.io
      crossOriginEmbedderPolicy: false
    }));

    // CORS
    this.app.use(cors({
      origin: NODE_ENV === 'development' ? "http://localhost:3000" : false,
      credentials: true
    }));

    // Rate limiting
    const limiter = rateLimit({
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || '900000'), // 15 minutes
      max: parseInt(process.env.RATE_LIMIT_MAX || '100'), // limit each IP to 100 requests per windowMs
      message: 'Too many requests from this IP, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
    });
    this.app.use(limiter);

    // Logging
    if (NODE_ENV === 'development') {
      this.app.use(morgan('dev'));
    } else {
      this.app.use(morgan('combined'));
    }

    // Body parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  }

  private setupRoutes(): void {
    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        environment: NODE_ENV
      });
    });

    // BBS info endpoint
    this.app.get('/api/bbs/info', (req, res) => {
      res.json({
        name: process.env.BBS_NAME || 'RENEGADE BBS',
        sysop: process.env.BBS_SYSOP || 'System Operator',
        location: process.env.BBS_LOCATION || 'Cyberspace',
        phone: process.env.BBS_PHONE || '555-BBS-RETRO',
        online: true,
        users: this.terminalSessionManager.getActiveSessionCount(),
        uptime: process.uptime(),
      });
    });

    // Catch-all for undefined routes
    this.app.use('*', (req, res) => {
      res.status(404).json({ 
        error: 'Not Found',
        message: 'This endpoint does not exist on RENEGADE BBS'
      });
    });
  }

  private setupSocketHandlers(): void {
    this.io.on('connection', (socket) => {
      console.log(`New terminal connection: ${socket.id}`);

      // Create new terminal session
      this.terminalSessionManager.createSession(socket);

      // Send welcome screen
      this.sendWelcomeScreen(socket);

      // Handle disconnection
      socket.on('disconnect', (reason) => {
        console.log(`Terminal disconnected: ${socket.id} (${reason})`);
        this.terminalSessionManager.removeSession(socket.id);
      });

      // Handle terminal input
      socket.on('terminal:input', (message) => {
        this.terminalSessionManager.handleInput(socket.id, message);
      });

      // Handle terminal commands
      socket.on('terminal:command', (command) => {
        this.terminalSessionManager.handleCommand(socket.id, command);
      });

      // Handle terminal resize
      socket.on('terminal:resize', (cols, rows) => {
        this.terminalSessionManager.handleResize(socket.id, cols, rows);
      });

      // Handle user authentication
      socket.on('user:login', (username, password) => {
        this.terminalSessionManager.handleLogin(socket.id, username, password);
      });

      socket.on('user:logout', () => {
        this.terminalSessionManager.handleLogout(socket.id);
      });
    });

    console.log('✓ Socket.io handlers configured');
  }

  private sendWelcomeScreen(socket: any): void {
    // Send the main welcome screen
    const welcomeScreen = this.ansiScreenManager.getScreen('welcome');
    if (welcomeScreen) {
      socket.emit('ansi:display', welcomeScreen);
    } else {
      // Fallback text welcome
      socket.emit('terminal:output', {
        type: 'output',
        data: `\r\n\x1b[1;36mWelcome to ${process.env.BBS_NAME || 'RENEGADE BBS'}!\x1b[0m\r\n`,
        ansi: true,
        timestamp: Date.now()
      });
    }
  }

  async start(): Promise<void> {
    await this.initialize();
    
    this.server.listen(PORT, () => {
      console.log(`
\x1b[1;33m
██████╗ ███████╗███╗   ██╗███████╗ ██████╗  █████╗ ██████╗ ███████╗
██╔══██╗██╔════╝████╗  ██║██╔════╝██╔════╝ ██╔══██╗██╔══██╗██╔════╝
██████╔╝█████╗  ██╔██╗ ██║█████╗  ██║  ███╗███████║██║  ██║█████╗  
██╔══██╗██╔══╝  ██║╚██╗██║██╔══╝  ██║   ██║██╔══██║██║  ██║██╔══╝  
██║  ██║███████╗██║ ╚████║███████╗╚██████╔╝██║  ██║██████╔╝███████╗
╚═╝  ╚═╝╚══════╝╚═╝  ╚═══╝╚══════╝ ╚═════╝ ╚═╝  ╚═╝╚═════╝ ╚══════╝
\x1b[0m
\x1b[1;36m                    B U L L E T I N   B O A R D   S Y S T E M\x1b[0m

\x1b[1;32m🚀 Server running on port ${PORT}\x1b[0m
\x1b[1;37m📡 Socket.io ready for connections\x1b[0m
\x1b[1;37m🌐 Environment: ${NODE_ENV}\x1b[0m
\x1b[1;37m📊 Health check: http://localhost:${PORT}/health\x1b[0m
\x1b[0m
`);
    });
  }

  async shutdown(): Promise<void> {
    console.log('🛑 Shutting down RENEGADE BBS Server...');
    
    // Close Socket.io connections
    this.io.close();
    
    // Close HTTP server
    this.server.close();
    
    // Close database connections
    // TODO: Add database cleanup
    
    console.log('✓ Server shutdown complete');
  }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received');
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received');
  process.exit(0);
});

// Start the server
const server = new RenegadeBBSServer();
server.start().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
}); 
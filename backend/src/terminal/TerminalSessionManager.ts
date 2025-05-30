import { Server as SocketIOServer } from 'socket.io';
import type { Socket } from 'socket.io';
import type { 
  ServerToClientEvents, 
  ClientToServerEvents, 
  TerminalMessage, 
  TerminalResponse,
  TerminalCommand,
  BBSUser,
  TerminalSessionInfo
} from '../../../shared/types';

interface TerminalSession {
  id: string;
  socket: Socket<ClientToServerEvents, ServerToClientEvents>;
  user?: BBSUser;
  loginTime: Date;
  lastActivity: Date;
  ipAddress?: string;
  userAgent?: string;
  isActive: boolean;
  currentScreen?: string;
  inputBuffer: string;
  cols: number;
  rows: number;
}

export class TerminalSessionManager {
  private sessions: Map<string, TerminalSession> = new Map();
  private io: SocketIOServer<ClientToServerEvents, ServerToClientEvents>;

  constructor(io: SocketIOServer<ClientToServerEvents, ServerToClientEvents>) {
    this.io = io;
  }

  createSession(socket: Socket<ClientToServerEvents, ServerToClientEvents>): void {
    const session: TerminalSession = {
      id: socket.id,
      socket,
      loginTime: new Date(),
      lastActivity: new Date(),
      ipAddress: socket.handshake.address,
      userAgent: socket.handshake.headers['user-agent'],
      isActive: true,
      inputBuffer: '',
      cols: 80,
      rows: 25,
    };

    this.sessions.set(socket.id, session);
    console.log(`Created terminal session: ${socket.id}`);

    // Send initial prompt
    this.sendInitialPrompt(session);
  }

  removeSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.isActive = false;
      this.sessions.delete(sessionId);
      console.log(`Removed terminal session: ${sessionId}`);
    }
  }

  getSession(sessionId: string): TerminalSession | undefined {
    return this.sessions.get(sessionId);
  }

  getActiveSessionCount(): number {
    return Array.from(this.sessions.values()).filter(s => s.isActive).length;
  }

  getActiveSessions(): TerminalSessionInfo[] {
    return Array.from(this.sessions.values())
      .filter(s => s.isActive)
      .map(s => ({
        id: s.id,
        userId: s.user?.id,
        sessionId: s.id,
        loginTime: s.loginTime,
        lastActivity: s.lastActivity,
        ipAddress: s.ipAddress,
        isActive: s.isActive,
      }));
  }

  handleInput(sessionId: string, message: TerminalMessage): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      console.warn(`Input received for unknown session: ${sessionId}`);
      return;
    }

    // Update last activity
    session.lastActivity = new Date();

    switch (message.type) {
      case 'data':
        this.handleDataInput(session, message.payload);
        break;
      case 'command':
        this.handleControlCommand(session, message.payload);
        break;
      case 'ansi':
        this.handleAnsiInput(session, message.payload);
        break;
      case 'clear':
        this.clearScreen(session);
        break;
      case 'bell':
        this.sendBell(session);
        break;
    }
  }

  handleCommand(sessionId: string, command: TerminalCommand): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      console.warn(`Command received for unknown session: ${sessionId}`);
      return;
    }

    // Update last activity
    session.lastActivity = new Date();

    // Process the command
    this.processCommand(session, command);
  }

  handleResize(sessionId: string, cols: number, rows: number): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      console.warn(`Resize received for unknown session: ${sessionId}`);
      return;
    }

    session.cols = cols;
    session.rows = rows;
    console.log(`Terminal resized: ${sessionId} (${cols}x${rows})`);
  }

  async handleLogin(sessionId: string, username: string, password: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (!session) {
      console.warn(`Login attempt for unknown session: ${sessionId}`);
      return;
    }

    // TODO: Implement actual authentication
    // For now, create a mock user
    const mockUser: BBSUser = {
      id: 'user_' + Date.now(),
      username,
      role: 'USER',
      accessLevel: 1,
      totalLogins: 1,
      createdAt: new Date(),
    };

    session.user = mockUser;
    
    // Send login confirmation
    session.socket.emit('user:login', mockUser);
    
    // Send welcome message
    this.sendResponse(session, {
      type: 'output',
      data: `\r\n\x1b[1;32mWelcome, ${username}!\x1b[0m\r\n`,
      ansi: true,
      timestamp: Date.now(),
    });

    console.log(`User logged in: ${username} (${sessionId})`);
  }

  handleLogout(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (!session) {
      console.warn(`Logout attempt for unknown session: ${sessionId}`);
      return;
    }

    if (session.user) {
      console.log(`User logged out: ${session.user.username} (${sessionId})`);
      session.user = undefined;
      session.socket.emit('user:logout');
      
      this.sendResponse(session, {
        type: 'output',
        data: '\r\n\x1b[1;33mGoodbye! Thanks for calling.\x1b[0m\r\n',
        ansi: true,
        timestamp: Date.now(),
      });
    }
  }

  private sendInitialPrompt(session: TerminalSession): void {
    const welcomeMessage = `\r\n\x1b[1;36m╔══════════════════════════════════════════════════════════════════════════════╗\x1b[0m
\x1b[1;36m║\x1b[0m                          \x1b[1;33mREGENADE BBS TERMINAL CONNECTED\x1b[0m                     \x1b[1;36m║\x1b[0m
\x1b[1;36m╚══════════════════════════════════════════════════════════════════════════════╝\x1b[0m

\x1b[1;37mTerminal ready. Press any key to continue...\x1b[0m`;

    this.sendResponse(session, {
      type: 'output',
      data: welcomeMessage,
      ansi: true,
      timestamp: Date.now(),
    });
  }

  private handleDataInput(session: TerminalSession, data: string): void {
    // Handle character input
    for (const char of data) {
      const code = char.charCodeAt(0);
      
      if (code === 13) { // Enter key
        this.processInputBuffer(session);
      } else if (code === 8 || code === 127) { // Backspace
        this.handleBackspace(session);
      } else if (code >= 32 && code <= 126) { // Printable characters
        this.addToInputBuffer(session, char);
      }
    }
  }

  private handleControlCommand(session: TerminalSession, command: string): void {
    switch (command) {
      case '\x03': // Ctrl+C
        this.sendResponse(session, {
          type: 'output',
          data: '\r\n^C\r\n',
          ansi: false,
          timestamp: Date.now(),
        });
        this.clearInputBuffer(session);
        break;
      case '\x04': // Ctrl+D
        // Handle EOF/logout
        this.handleLogout(session.id);
        break;
      case '\x1a': // Ctrl+Z
        this.sendResponse(session, {
          type: 'output',
          data: '\r\n^Z\r\n',
          ansi: false,
          timestamp: Date.now(),
        });
        break;
    }
  }

  private handleAnsiInput(session: TerminalSession, ansiData: string): void {
    // Process ANSI sequences
    this.sendResponse(session, {
      type: 'output',
      data: ansiData,
      ansi: true,
      timestamp: Date.now(),
    });
  }

  private addToInputBuffer(session: TerminalSession, char: string): void {
    session.inputBuffer += char;
    
    // Echo the character back to the terminal
    this.sendResponse(session, {
      type: 'output',
      data: char,
      ansi: false,
      timestamp: Date.now(),
    });
  }

  private handleBackspace(session: TerminalSession): void {
    if (session.inputBuffer.length > 0) {
      session.inputBuffer = session.inputBuffer.slice(0, -1);
      
      // Send backspace sequence
      this.sendResponse(session, {
        type: 'output',
        data: '\b \b',
        ansi: false,
        timestamp: Date.now(),
      });
    }
  }

  private processInputBuffer(session: TerminalSession): void {
    const input = session.inputBuffer.trim();
    session.inputBuffer = '';

    // Send newline
    this.sendResponse(session, {
      type: 'output',
      data: '\r\n',
      ansi: false,
      timestamp: Date.now(),
    });

    if (input) {
      // Process the command
      this.processSimpleCommand(session, input);
    } else {
      // Show prompt again
      this.showPrompt(session);
    }
  }

  private processSimpleCommand(session: TerminalSession, input: string): void {
    const parts = input.split(' ');
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    switch (command) {
      case 'help':
      case '?':
        this.showHelp(session);
        break;
      case 'who':
      case 'users':
        this.showOnlineUsers(session);
        break;
      case 'time':
        this.showTime(session);
        break;
      case 'clear':
      case 'cls':
        this.clearScreen(session);
        break;
      case 'login':
        this.promptLogin(session);
        break;
      case 'logout':
        this.handleLogout(session.id);
        break;
      case 'quit':
      case 'exit':
        this.disconnect(session);
        break;
      default:
        this.sendResponse(session, {
          type: 'output',
          data: `\x1b[1;31mUnknown command: ${command}\x1b[0m\r\nType 'help' for available commands.\r\n`,
          ansi: true,
          timestamp: Date.now(),
        });
        this.showPrompt(session);
        break;
    }
  }

  private processCommand(session: TerminalSession, command: TerminalCommand): void {
    // Process structured commands
    console.log(`Processing command: ${command.command} for session ${session.id}`);
    
    // For now, echo the command
    this.sendResponse(session, {
      type: 'output',
      data: `Command: ${command.command} ${command.args.join(' ')}\r\n`,
      ansi: false,
      timestamp: Date.now(),
    });
  }

  private clearInputBuffer(session: TerminalSession): void {
    session.inputBuffer = '';
  }

  private clearScreen(session: TerminalSession): void {
    session.socket.emit('terminal:clear');
  }

  private sendBell(session: TerminalSession): void {
    this.sendResponse(session, {
      type: 'output',
      data: '\x07', // Bell character
      ansi: false,
      timestamp: Date.now(),
    });
  }

  private showPrompt(session: TerminalSession): void {
    let prompt = '\x1b[1;36m';
    if (session.user) {
      prompt += `[${session.user.username}@RENEGADE]`;
    } else {
      prompt += '[Guest@RENEGADE]';
    }
    prompt += '\x1b[0m$ ';

    this.sendResponse(session, {
      type: 'prompt',
      data: prompt,
      ansi: true,
      timestamp: Date.now(),
    });
  }

  private showHelp(session: TerminalSession): void {
    const helpText = `\x1b[1;33mAvailable Commands:\x1b[0m\r\n` +
      `  help, ?     - Show this help message\r\n` +
      `  who, users  - Show online users\r\n` +
      `  time        - Show current time\r\n` +
      `  clear, cls  - Clear screen\r\n` +
      `  login       - Login to BBS\r\n` +
      `  logout      - Logout from BBS\r\n` +
      `  quit, exit  - Disconnect from BBS\r\n\r\n`;

    this.sendResponse(session, {
      type: 'output',
      data: helpText,
      ansi: true,
      timestamp: Date.now(),
    });

    this.showPrompt(session);
  }

  private showOnlineUsers(session: TerminalSession): void {
    const activeSessions = this.getActiveSessions();
    let output = `\x1b[1;33mOnline Users (${activeSessions.length}):\x1b[0m\r\n`;
    
    activeSessions.forEach((s, index) => {
      const sessionData = this.sessions.get(s.sessionId);
      const username = sessionData?.user?.username || 'Guest';
      const loginTime = s.loginTime.toLocaleTimeString();
      output += `  ${index + 1}. ${username} (connected at ${loginTime})\r\n`;
    });
    
    output += '\r\n';

    this.sendResponse(session, {
      type: 'output',
      data: output,
      ansi: true,
      timestamp: Date.now(),
    });

    this.showPrompt(session);
  }

  private showTime(session: TerminalSession): void {
    const now = new Date();
    const timeString = `Current time: ${now.toLocaleString()}\r\n\r\n`;

    this.sendResponse(session, {
      type: 'output',
      data: timeString,
      ansi: false,
      timestamp: Date.now(),
    });

    this.showPrompt(session);
  }

  private promptLogin(session: TerminalSession): void {
    if (session.user) {
      this.sendResponse(session, {
        type: 'output',
        data: `\x1b[1;33mYou are already logged in as ${session.user.username}\x1b[0m\r\n\r\n`,
        ansi: true,
        timestamp: Date.now(),
      });
      this.showPrompt(session);
      return;
    }

    this.sendResponse(session, {
      type: 'output',
      data: '\x1b[1;32mLogin to RENEGADE BBS\x1b[0m\r\nUsername: ',
      ansi: true,
      timestamp: Date.now(),
    });

    // TODO: Implement proper login flow
  }

  private disconnect(session: TerminalSession): void {
    this.sendResponse(session, {
      type: 'output',
      data: '\x1b[1;33mThanks for calling RENEGADE BBS!\x1b[0m\r\n',
      ansi: true,
      timestamp: Date.now(),
    });

    setTimeout(() => {
      session.socket.emit('terminal:disconnect', 'User requested disconnect');
      session.socket.disconnect(true);
    }, 1000);
  }

  private sendResponse(session: TerminalSession, response: TerminalResponse): void {
    session.socket.emit('terminal:output', response);
  }
} 
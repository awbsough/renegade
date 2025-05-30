// ============================================================================
// SHARED TYPES FOR RENEGADE BBS
// ============================================================================

// Terminal Communication Types
export interface TerminalMessage {
  type: 'data' | 'command' | 'ansi' | 'clear' | 'bell';
  payload: string;
  timestamp?: number;
}

export interface TerminalResponse {
  type: 'output' | 'error' | 'prompt' | 'clear' | 'disconnect' | 'ansi_screen';
  data: string;
  ansi?: boolean;
  timestamp: number;
}

// ANSI and Display Types
export interface AnsiScreen {
  id: string;
  name: string;
  content: string;
  width: number;
  height: number;
  accessLevel?: number;
}

export interface AnsiSequence {
  code: string;
  action: 'color' | 'cursor' | 'clear' | 'effect';
  params?: string[];
}

// User and Session Types
export interface BBSUser {
  id: string;
  username: string;
  role: 'USER' | 'MODERATOR' | 'SYSOP';
  accessLevel: number;
  lastLogin?: Date;
  totalLogins: number;
  createdAt: Date;
}

export interface UserProfile {
  id: string;
  userId: string;
  realName?: string;
  location?: string;
  phone?: string;
  bio?: string;
  signature?: string;
  ansiAvatar?: string;
}

export interface TerminalSessionInfo {
  id: string;
  userId?: string;
  sessionId: string;
  loginTime: Date;
  lastActivity: Date;
  ipAddress?: string;
  isActive: boolean;
}

// Terminal Commands
export interface TerminalCommand {
  command: string;
  args: string[];
  user?: BBSUser;
  sessionId: string;
}

export interface CommandResponse {
  success: boolean;
  output: string;
  ansi?: boolean;
  requiresInput?: boolean;
  inputPrompt?: string;
  nextScreen?: string;
}

// BBS Configuration
export interface BBSConfig {
  name: string;
  sysop: string;
  location: string;
  phone: string;
  maxUsers: number;
  timeLimit: number;
  welcomeScreen: string;
  loginScreen: string;
  mainMenuScreen: string;
}

// Socket Events
export interface ServerToClientEvents {
  'terminal:output': (response: TerminalResponse) => void;
  'terminal:clear': () => void;
  'terminal:disconnect': (reason: string) => void;
  'ansi:display': (screen: AnsiScreen) => void;
  'user:login': (user: BBSUser) => void;
  'user:logout': () => void;
  'system:message': (message: string) => void;
}

export interface ClientToServerEvents {
  'terminal:input': (message: TerminalMessage) => void;
  'terminal:command': (command: TerminalCommand) => void;
  'terminal:resize': (cols: number, rows: number) => void;
  'user:login': (username: string, password: string) => void;
  'user:logout': () => void;
}

// ANSI Color Codes (CP437/VGA compatible)
export const ANSI_COLORS = {
  BLACK: 30,
  RED: 31,
  GREEN: 32,
  YELLOW: 33,
  BLUE: 34,
  MAGENTA: 35,
  CYAN: 36,
  WHITE: 37,
  BRIGHT_BLACK: 90,
  BRIGHT_RED: 91,
  BRIGHT_GREEN: 92,
  BRIGHT_YELLOW: 93,
  BRIGHT_BLUE: 94,
  BRIGHT_MAGENTA: 95,
  BRIGHT_CYAN: 96,
  BRIGHT_WHITE: 97,
} as const;

export const ANSI_BG_COLORS = {
  BLACK: 40,
  RED: 41,
  GREEN: 42,
  YELLOW: 43,
  BLUE: 44,
  MAGENTA: 45,
  CYAN: 46,
  WHITE: 47,
  BRIGHT_BLACK: 100,
  BRIGHT_RED: 101,
  BRIGHT_GREEN: 102,
  BRIGHT_YELLOW: 103,
  BRIGHT_BLUE: 104,
  BRIGHT_MAGENTA: 105,
  BRIGHT_CYAN: 106,
  BRIGHT_WHITE: 107,
} as const;

// Terminal Dimensions (Classic BBS)
export const TERMINAL_DIMENSIONS = {
  STANDARD: { width: 80, height: 25 },
  EXTENDED: { width: 132, height: 43 },
} as const; 
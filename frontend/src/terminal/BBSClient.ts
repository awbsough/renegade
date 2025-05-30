import { io, Socket } from 'socket.io-client';
import type { TerminalManager } from './TerminalManager';
import type { AnsiRenderer } from '../ansi/AnsiRenderer';
import type { 
  ServerToClientEvents, 
  ClientToServerEvents, 
  TerminalMessage, 
  TerminalResponse 
} from '../../../shared/types';

export class BBSClient {
  private socket: Socket<ServerToClientEvents, ClientToServerEvents> | null = null;
  private terminalManager: TerminalManager | null = null;
  private ansiRenderer: AnsiRenderer | null = null;
  private connected = false;
  private connecting = false;

  constructor() {
    this.updateConnectionStatus(false);
  }

  setTerminal(terminalManager: TerminalManager): void {
    this.terminalManager = terminalManager;
    this.setupTerminalHandlers();
  }

  setAnsiRenderer(ansiRenderer: AnsiRenderer): void {
    this.ansiRenderer = ansiRenderer;
  }

  async connect(): Promise<void> {
    if (this.connecting || this.connected) {
      console.log('Connect called but already connecting/connected:', { connecting: this.connecting, connected: this.connected });
      return;
    }

    console.log('Starting connection to RENEGADE BBS server...');
    this.connecting = true;
    this.updateConnectionStatus(false, 'Connecting...');

    try {
      console.log('Creating Socket.io connection to http://localhost:8080');
      // Connect to backend server
      this.socket = io('http://localhost:8080', {
        transports: ['websocket', 'polling'],
        upgrade: true,
        rememberUpgrade: true,
        autoConnect: true,
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
        timeout: 20000,
      });

      console.log('Socket.io instance created, setting up handlers...');
      // Set up socket event handlers
      this.setupSocketHandlers();

      console.log('Waiting for connection to establish...');
      // Wait for connection
      await this.waitForConnection();

      this.connected = true;
      this.connecting = false;
      this.updateConnectionStatus(true);

      console.log('Connected to RENEGADE BBS server');

    } catch (error) {
      this.connecting = false;
      this.updateConnectionStatus(false, 'Connection failed');
      console.error('Failed to connect to BBS server:', error);
      throw error;
    }
  }

  private waitForConnection(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.socket) {
        reject(new Error('Socket not initialized'));
        return;
      }

      let connected = false;

      this.socket.on('connect', () => {
        if (!connected) {
          connected = true;
          console.log('Socket.io connection established');
          resolve();
        }
      });

      this.socket.on('connect_error', (error) => {
        if (!connected) {
          connected = true;
          console.error('Socket.io connection error:', error);
          reject(new Error(`Connection failed: ${error.message || error}`));
        }
      });

      // Timeout after 10 seconds
      setTimeout(() => {
        if (!connected) {
          connected = true;
          console.error('Socket.io connection timeout');
          reject(new Error('Connection timeout - server may be unreachable'));
        }
      }, 10000);
    });
  }

  private setupSocketHandlers(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Socket connected');
      this.connected = true;
      this.updateConnectionStatus(true);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      this.connected = false;
      this.updateConnectionStatus(false, 'Disconnected');
      
      if (this.terminalManager) {
        this.terminalManager.writeln('\r\n\x1b[1;31mConnection to BBS lost!\x1b[0m');
        this.terminalManager.writeln('\x1b[37mReconnecting...\x1b[0m');
      }
    });

    this.socket.on('terminal:output', (response: TerminalResponse) => {
      this.handleTerminalOutput(response);
    });

    this.socket.on('terminal:clear', () => {
      if (this.terminalManager) {
        this.terminalManager.clear();
      }
    });

    this.socket.on('terminal:disconnect', (reason: string) => {
      if (this.terminalManager) {
        this.terminalManager.writeln(`\r\n\x1b[1;31mDisconnected: ${reason}\x1b[0m`);
      }
      this.disconnect();
    });

    this.socket.on('ansi:display', (screen) => {
      if (this.ansiRenderer) {
        this.ansiRenderer.renderScreen(screen);
      }
    });

    this.socket.on('user:login', (user) => {
      console.log('User logged in:', user);
    });

    this.socket.on('user:logout', () => {
      console.log('User logged out');
    });

    this.socket.on('system:message', (message: string) => {
      if (this.terminalManager) {
        this.terminalManager.writeln(`\r\n\x1b[1;33m[SYSTEM] ${message}\x1b[0m`);
      }
    });
  }

  private setupTerminalHandlers(): void {
    if (!this.terminalManager) return;

    // Handle user input
    this.terminalManager.onData((data: string) => {
      this.sendTerminalInput(data);
    });

    // Handle special keys
    this.terminalManager.onKey(({ key, domEvent }) => {
      // Handle special key combinations
      if (domEvent.ctrlKey) {
        switch (domEvent.key) {
          case 'c':
            // Ctrl+C
            this.sendTerminalMessage('command', '\x03');
            domEvent.preventDefault();
            break;
          case 'd':
            // Ctrl+D
            this.sendTerminalMessage('command', '\x04');
            domEvent.preventDefault();
            break;
          case 'z':
            // Ctrl+Z
            this.sendTerminalMessage('command', '\x1a');
            domEvent.preventDefault();
            break;
        }
      }
    });
  }

  private handleTerminalOutput(response: TerminalResponse): void {
    if (!this.terminalManager) return;

    switch (response.type) {
      case 'output':
        if (response.ansi && this.ansiRenderer) {
          this.ansiRenderer.renderAnsi(response.data);
        } else {
          this.terminalManager.write(response.data);
        }
        break;

      case 'error':
        this.terminalManager.write(`\x1b[1;31m${response.data}\x1b[0m`);
        break;

      case 'prompt':
        this.terminalManager.write(response.data);
        break;

      case 'clear':
        this.terminalManager.clear();
        break;

      case 'disconnect':
        this.disconnect();
        break;
    }
  }

  private sendTerminalInput(data: string): void {
    this.sendTerminalMessage('data', data);
  }

  private sendTerminalMessage(type: TerminalMessage['type'], payload: string): void {
    if (!this.socket || !this.connected) {
      console.warn('Cannot send message: not connected to server');
      return;
    }

    const message: TerminalMessage = {
      type,
      payload,
      timestamp: Date.now(),
    };

    this.socket.emit('terminal:input', message);
  }

  private updateConnectionStatus(connected: boolean, message?: string): void {
    const statusElement = document.getElementById('connection-status');
    if (!statusElement) return;

    if (connected) {
      statusElement.textContent = 'Connected';
      statusElement.className = 'connected';
      statusElement.style.display = 'none'; // Hide when connected
    } else {
      statusElement.textContent = message || 'Disconnected';
      statusElement.className = '';
      statusElement.style.display = 'block';
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.connected = false;
    this.updateConnectionStatus(false);
  }

  isConnected(): boolean {
    return this.connected;
  }
} 
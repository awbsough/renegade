import { TerminalManager } from '@/terminal/TerminalManager';
import { BBSClient } from '@/terminal/BBSClient';
import { AnsiRenderer } from '@/ansi/AnsiRenderer';

class RenegadeBBS {
  private terminalManager: TerminalManager;
  private bbsClient: BBSClient;
  private ansiRenderer: AnsiRenderer;

  constructor() {
    this.ansiRenderer = new AnsiRenderer();
    this.terminalManager = new TerminalManager();
    this.bbsClient = new BBSClient();
  }

  async initialize(): Promise<void> {
    try {
      // Initialize terminal
      await this.terminalManager.initialize();
      
      // Multiple fits with increasing delays to ensure proper full-screen sizing
      setTimeout(() => {
        this.terminalManager.fit();
      }, 100);
      
      setTimeout(() => {
        this.terminalManager.fit();
      }, 300);
      
      setTimeout(() => {
        this.terminalManager.fit();
      }, 500);
      
      // Connect ANSI renderer to terminal
      this.ansiRenderer.setTerminal(this.terminalManager.getTerminal());
      
      // Connect BBS client to terminal
      this.bbsClient.setTerminal(this.terminalManager);
      this.bbsClient.setAnsiRenderer(this.ansiRenderer);
      
      // Connect to BBS server
      console.log('Attempting to connect to BBS server...');
      await this.bbsClient.connect();
      
      // Hide loading screen
      this.hideLoading();
      
      // Final fit after everything is loaded
      setTimeout(() => {
        this.terminalManager.fit();
        // Display welcome message after final fit
        this.displayWelcome();
      }, 700);
      
    } catch (error) {
      console.error('Failed to initialize RENEGADE BBS:', error);
      console.error('Error details:', error.message, error.stack);
      this.showError(`Failed to connect to BBS: ${error.message}. Please refresh and try again.`);
    }
  }

  private hideLoading(): void {
    const loading = document.getElementById('loading');
    if (loading) {
      loading.style.display = 'none';
    }
  }

  private showError(message: string): void {
    const loading = document.getElementById('loading');
    if (loading) {
      loading.textContent = message;
      loading.style.color = '#f00';
    }
  }

  private displayWelcome(): void {
    // Get terminal dimensions for responsive welcome screen
    const dims = this.terminalManager.getDimensions();
    const centerCol = Math.floor(dims.cols / 2);
    
    // Create responsive welcome screen based on terminal size
    const welcomeArt = this.createWelcomeScreen(dims.cols, dims.rows);
    
    this.terminalManager.write(welcomeArt);
  }

  private createWelcomeScreen(cols: number, rows: number): string {
    let welcome = '\x1b[2J\x1b[H'; // Clear screen and home cursor
    
    // Calculate positioning for centered content
    const logoStartRow = Math.max(3, Math.floor(rows * 0.15));
    const textStartRow = logoStartRow + 8;
    
    // Position cursor for logo
    welcome += `\x1b[${logoStartRow};1H`;
    
    // RENEGADE ASCII art - adjust for screen width
    const logo = `\x1b[1;33m
██████╗ ███████╗███╗   ██╗███████╗ ██████╗  █████╗ ██████╗ ███████╗
██╔══██╗██╔════╝████╗  ██║██╔════╝██╔════╝ ██╔══██╗██╔══██╗██╔════╝
██████╔╝█████╗  ██╔██╗ ██║█████╗  ██║  ███╗███████║██║  ██║█████╗  
██╔══██╗██╔══╝  ██║╚██╗██║██╔══╝  ██║   ██║██╔══██║██║  ██║██╔══╝  
██║  ██║███████╗██║ ╚████║███████╗╚██████╔╝██║  ██║██████╔╝███████╗
╚═╝  ╚═╝╚══════╝╚═╝  ╚═══╝╚══════╝ ╚═════╝ ╚═╝  ╚═╝╚═════╝ ╚══════╝\x1b[0m`;

    // Center the logo
    const logoLines = logo.split('\n');
    logoLines.forEach((line, index) => {
      if (line.trim()) {
        const cleanLine = line.replace(/\x1b\[[0-9;]*m/g, ''); // Remove ANSI codes for width calculation
        const padding = Math.max(0, Math.floor((cols - cleanLine.length) / 2));
        welcome += `\x1b[${logoStartRow + index};${padding + 1}H${line}`;
      }
    });
    
    // Subtitle and info
    welcome += `\x1b[${textStartRow};1H`;
    
    const subtitle = '\x1b[1;36mB U L L E T I N   B O A R D   S Y S T E M\x1b[0m';
    const subtitleClean = subtitle.replace(/\x1b\[[0-9;]*m/g, '');
    const subtitlePadding = Math.max(0, Math.floor((cols - subtitleClean.length) / 2));
    welcome += `\x1b[${textStartRow + 1};${subtitlePadding + 1}H${subtitle}`;
    
    const tagline = '\x1b[1;37mConnecting you to the golden age of BBSes\x1b[0m';
    const taglineClean = tagline.replace(/\x1b\[[0-9;]*m/g, '');
    const taglinePadding = Math.max(0, Math.floor((cols - taglineClean.length) / 2));
    welcome += `\x1b[${textStartRow + 2};${taglinePadding + 1}H${tagline}`;
    
    const tagline2 = '\x1b[37mWhere every connection was an adventure\x1b[0m';
    const tagline2Clean = tagline2.replace(/\x1b\[[0-9;]*m/g, '');
    const tagline2Padding = Math.max(0, Math.floor((cols - tagline2Clean.length) / 2));
    welcome += `\x1b[${textStartRow + 3};${tagline2Padding + 1}H${tagline2}`;
    
    // Connection info
    welcome += `\x1b[${textStartRow + 5};1H`;
    const sysopInfo = '\x1b[1;32mSysOp: System Operator';
    const locationInfo = 'Location: Cyberspace';
    const phoneInfo = 'Phone: 555-BBS-RETRO\x1b[0m';
    
    const infoLines = [sysopInfo, locationInfo, phoneInfo];
    infoLines.forEach((line, index) => {
      const cleanLine = line.replace(/\x1b\[[0-9;]*m/g, '');
      const padding = Math.max(0, Math.floor((cols - cleanLine.length) / 2));
      welcome += `\x1b[${textStartRow + 6 + index};${padding + 1}H${line}`;
    });
    
    // Running info with border
    const runningRow = textStartRow + 10;
    const borderWidth = Math.min(cols - 4, 60);
    const borderPadding = Math.max(0, Math.floor((cols - borderWidth) / 2));
    
    // Top border
    welcome += `\x1b[${runningRow};${borderPadding + 1}H\x1b[1;37m┌${'─'.repeat(borderWidth - 2)}┐\x1b[0m`;
    
    // Content
    const runningText = '\x1b[1;32mRunning RENEGADE BBS v1.0\x1b[0m';
    const runningClean = runningText.replace(/\x1b\[[0-9;]*m/g, '');
    const runningContentPadding = Math.max(0, Math.floor((borderWidth - 2 - runningClean.length) / 2));
    welcome += `\x1b[${runningRow + 1};${borderPadding + 1}H\x1b[1;37m│\x1b[0m${' '.repeat(runningContentPadding)}${runningText}${' '.repeat(borderWidth - 2 - runningContentPadding - runningClean.length)}\x1b[1;37m│\x1b[0m`;
    
    // Bottom border
    welcome += `\x1b[${runningRow + 2};${borderPadding + 1}H\x1b[1;37m└${'─'.repeat(borderWidth - 2)}┘\x1b[0m`;
    
    // Continue prompt
    const continueText = '\x1b[37mPress any key to continue...\x1b[0m';
    const continueClean = continueText.replace(/\x1b\[[0-9;]*m/g, '');
    const continuePadding = Math.max(0, Math.floor((cols - continueClean.length) / 2));
    welcome += `\x1b[${Math.min(rows - 3, runningRow + 5)};${continuePadding + 1}H${continueText}`;
    
    return welcome;
  }
}

// Initialize the BBS when the page loads
document.addEventListener('DOMContentLoaded', async () => {
  const bbs = new RenegadeBBS();
  await bbs.initialize();
});

// Additional fitting on window load and resize
window.addEventListener('load', () => {
  setTimeout(() => {
    // Force a resize event to ensure terminal fills screen
    window.dispatchEvent(new Event('resize'));
  }, 100);
});

// Prevent any scrolling behaviors
document.addEventListener('keydown', (e) => {
  // Prevent arrow keys, page up/down, home/end from scrolling the page
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
});

// Prevent touch scrolling
document.addEventListener('touchstart', (e) => {
  e.preventDefault();
}, { passive: false });

document.addEventListener('touchmove', (e) => {
  e.preventDefault();
}, { passive: false }); 
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { WebLinksAddon } from '@xterm/addon-web-links';

export class TerminalManager {
  private terminal: Terminal;
  private fitAddon: FitAddon;
  private webLinksAddon: WebLinksAddon;
  private element: HTMLElement | null = null;

  constructor() {
    // Calculate appropriate font size based on screen size
    const screenHeight = window.innerHeight;
    const baseFontSize = Math.max(12, Math.min(24, Math.floor(screenHeight / 30)));

    // Initialize terminal with BBS-appropriate settings optimized for full-screen
    this.terminal = new Terminal({
      fontSize: baseFontSize,
      fontFamily: '"Perfect DOS VGA 437", "IBM VGA", "Consolas", "Monaco", monospace',
      fontWeight: 'normal',
      fontWeightBold: 'bold',
      lineHeight: 1.0,
      letterSpacing: 0,
      cursorBlink: true,
      cursorStyle: 'block',
      cursorWidth: 1,
      bellStyle: 'sound',
      allowTransparency: false,
      theme: {
        background: '#000000',
        foreground: '#c0c0c0',
        cursor: '#ffffff',
        cursorAccent: '#000000',
        selectionBackground: '#ffffff',
        black: '#000000',
        red: '#aa0000',
        green: '#00aa00',
        yellow: '#aa5500',
        blue: '#0000aa',
        magenta: '#aa00aa',
        cyan: '#00aaaa',
        white: '#aaaaaa',
        brightBlack: '#555555',
        brightRed: '#ff5555',
        brightGreen: '#55ff55',
        brightYellow: '#ffff55',
        brightBlue: '#5555ff',
        brightMagenta: '#ff55ff',
        brightCyan: '#55ffff',
        brightWhite: '#ffffff',
      },
      scrollback: 1000,
      tabStopWidth: 8,
      convertEol: true,
      screenReaderMode: false,
      macOptionIsMeta: true,
      macOptionClickForcesSelection: false,
      minimumContrastRatio: 1,
      disableStdin: false,
      allowProposedApi: true,
    });

    // Initialize addons
    this.fitAddon = new FitAddon();
    this.webLinksAddon = new WebLinksAddon();
  }

  async initialize(): Promise<void> {
    this.element = document.getElementById('terminal');
    if (!this.element) {
      throw new Error('Terminal element not found');
    }

    console.log('Terminal container dimensions:', {
      width: this.element.offsetWidth,
      height: this.element.offsetHeight,
      clientWidth: this.element.clientWidth,
      clientHeight: this.element.clientHeight,
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight
    });

    // Load addons
    this.terminal.loadAddon(this.fitAddon);
    this.terminal.loadAddon(this.webLinksAddon);

    // Open terminal in DOM
    this.terminal.open(this.element);

    console.log('Terminal opened, initial dimensions:', {
      cols: this.terminal.cols,
      rows: this.terminal.rows
    });

    // Multiple fit attempts with increasing delays to ensure proper sizing
    await this.performMultipleFits();

    // Set up resize handling
    this.setupResizeHandling();

    // Set focus
    this.terminal.focus();

    console.log(`Terminal initialized successfully with dimensions: ${this.terminal.cols}x${this.terminal.rows}`);
    console.log(`Viewport size: ${window.innerWidth}x${window.innerHeight}`);
  }

  private async performMultipleFits(): Promise<void> {
    // Wait for DOM to be ready
    await new Promise(resolve => setTimeout(resolve, 50));
    
    // First fit
    this.fitAddon.fit();
    console.log('After first fit:', {
      cols: this.terminal.cols,
      rows: this.terminal.rows,
      containerWidth: this.element?.offsetWidth,
      containerHeight: this.element?.offsetHeight
    });
    
    // Second fit after short delay
    await new Promise(resolve => setTimeout(resolve, 100));
    this.fitAddon.fit();
    
    // Final fit with longer delay to ensure everything is settled
    await new Promise(resolve => setTimeout(resolve, 200));
    this.fitAddon.fit();
    
    console.log(`Terminal fitted with final dimensions: ${this.terminal.cols}x${this.terminal.rows}`);
    console.log('Container dimensions at final fit:', {
      width: this.element?.offsetWidth,
      height: this.element?.offsetHeight,
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight
    });
  }

  private setupResizeHandling(): void {
    let resizeTimeout: number;

    // Handle window resize with debouncing
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(() => {
        // Recalculate font size for new screen size
        const screenHeight = window.innerHeight;
        const newFontSize = Math.max(12, Math.min(24, Math.floor(screenHeight / 30)));
        
        // Update font size if it changed significantly
        if (Math.abs(newFontSize - this.terminal.options.fontSize!) > 2) {
          this.terminal.options.fontSize = newFontSize;
        }

        // Fit the terminal to new dimensions
        this.fitAddon.fit();
        console.log(`Terminal resized to ${this.terminal.cols}x${this.terminal.rows} (viewport: ${window.innerWidth}x${window.innerHeight})`);
      }, 100);
    });

    // Handle terminal resize events
    this.terminal.onResize(({ cols, rows }) => {
      console.log(`Terminal resized to ${cols}x${rows}`);
      // Notify server of resize if needed
    });

    // Handle orientation changes on mobile
    window.addEventListener('orientationchange', () => {
      setTimeout(() => {
        this.fitAddon.fit();
      }, 500);
    });
  }

  getTerminal(): Terminal {
    return this.terminal;
  }

  write(data: string): void {
    this.terminal.write(data);
  }

  writeln(data: string): void {
    this.terminal.writeln(data);
  }

  clear(): void {
    this.terminal.clear();
  }

  reset(): void {
    this.terminal.reset();
  }

  focus(): void {
    this.terminal.focus();
  }

  onData(callback: (data: string) => void): void {
    this.terminal.onData(callback);
  }

  onKey(callback: (key: { key: string; domEvent: KeyboardEvent }) => void): void {
    this.terminal.onKey(callback);
  }

  setOption<T extends keyof Terminal['options']>(key: T, value: Terminal['options'][T]): void {
    this.terminal.options[key] = value;
  }

  resize(cols: number, rows: number): void {
    this.terminal.resize(cols, rows);
  }

  getDimensions(): { cols: number; rows: number } {
    return {
      cols: this.terminal.cols,
      rows: this.terminal.rows,
    };
  }

  fit(): void {
    this.fitAddon.fit();
    console.log(`Terminal manually fitted to ${this.terminal.cols}x${this.terminal.rows}`);
  }

  dispose(): void {
    this.terminal.dispose();
  }
} 
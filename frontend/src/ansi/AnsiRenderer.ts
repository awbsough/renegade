import type { Terminal } from '@xterm/xterm';
import type { AnsiScreen, AnsiSequence } from '../../../shared/types';

export class AnsiRenderer {
  private terminal: Terminal | null = null;
  private ansiRegex = /\x1b\[([0-9;]*[mHJKhlp])/g;

  setTerminal(terminal: Terminal): void {
    this.terminal = terminal;
  }

  renderScreen(screen: AnsiScreen): void {
    if (!this.terminal) {
      console.warn('Terminal not set in AnsiRenderer');
      return;
    }

    // Clear screen first
    this.terminal.clear();
    
    // Render the ANSI content
    this.renderAnsi(screen.content);
  }

  renderAnsi(ansiString: string): void {
    if (!this.terminal) {
      console.warn('Terminal not set in AnsiRenderer');
      return;
    }

    // Process and render the ANSI string
    const processedAnsi = this.processAnsiSequences(ansiString);
    this.terminal.write(processedAnsi);
  }

  private processAnsiSequences(input: string): string {
    // For now, we'll pass through ANSI sequences as xterm.js handles most of them
    // In the future, we can add custom processing for BBS-specific sequences
    
    // Replace some common BBS-specific sequences
    let processed = input;
    
    // Handle some common ANSI art sequences
    processed = processed.replace(/\x1b\[2J/g, '\x1b[2J'); // Clear screen
    processed = processed.replace(/\x1b\[H/g, '\x1b[H');   // Home cursor
    processed = processed.replace(/\x1b\[0m/g, '\x1b[0m'); // Reset attributes
    
    // Handle CP437 character mappings if needed
    processed = this.mapCP437Characters(processed);
    
    return processed;
  }

  private mapCP437Characters(input: string): string {
    // Map some common CP437 characters that might not display correctly
    const cp437Map: { [key: string]: string } = {
      '█': '█', // Full block
      '▄': '▄', // Lower half block
      '▀': '▀', // Upper half block
      '▌': '▌', // Left half block
      '▐': '▐', // Right half block
      '░': '░', // Light shade
      '▒': '▒', // Medium shade
      '▓': '▓', // Dark shade
      '╔': '╔', // Box drawing
      '╗': '╗',
      '╚': '╚',
      '╝': '╝',
      '║': '║',
      '═': '═',
      '╬': '╬',
      '╠': '╠',
      '╣': '╣',
      '╦': '╦',
      '╩': '╩',
      '┌': '┌',
      '┐': '┐',
      '└': '└',
      '┘': '┘',
      '│': '│',
      '─': '─',
      '┼': '┼',
      '├': '├',
      '┤': '┤',
      '┬': '┬',
      '┴': '┴',
      '♠': '♠', // Spades
      '♣': '♣', // Clubs
      '♥': '♥', // Hearts
      '♦': '♦', // Diamonds
      '☺': '☺', // Smiley faces
      '☻': '☻',
      '♪': '♪', // Musical notes
      '♫': '♫',
      '☼': '☼', // Sun
      '►': '►', // Arrows
      '◄': '◄',
      '▲': '▲',
      '▼': '▼',
    };

    let result = input;
    for (const [cp437Char, replacement] of Object.entries(cp437Map)) {
      result = result.split(cp437Char).join(replacement);
    }

    return result;
  }

  parseAnsiSequence(sequence: string): AnsiSequence | null {
    const match = sequence.match(/\x1b\[([0-9;]*)([mHJKhlp])/);
    if (!match) return null;

    const params = match[1] ? match[1].split(';') : [];
    const command = match[2];

    switch (command) {
      case 'm': // SGR (Select Graphic Rendition) - colors and styles
        return {
          code: sequence,
          action: 'color',
          params,
        };
      case 'H': // CUP (Cursor Position)
      case 'f': // HVP (Horizontal and Vertical Position)
        return {
          code: sequence,
          action: 'cursor',
          params,
        };
      case 'J': // ED (Erase in Display)
      case 'K': // EL (Erase in Line)
        return {
          code: sequence,
          action: 'clear',
          params,
        };
      default:
        return {
          code: sequence,
          action: 'effect',
          params,
        };
    }
  }

  // Helper methods for creating ANSI sequences
  static clearScreen(): string {
    return '\x1b[2J\x1b[H';
  }

  static moveCursor(row: number, col: number): string {
    return `\x1b[${row};${col}H`;
  }

  static setColor(fg: number, bg?: number): string {
    if (bg !== undefined) {
      return `\x1b[${fg};${bg}m`;
    }
    return `\x1b[${fg}m`;
  }

  static resetAttributes(): string {
    return '\x1b[0m';
  }

  static setBold(): string {
    return '\x1b[1m';
  }

  static setDim(): string {
    return '\x1b[2m';
  }

  static setUnderline(): string {
    return '\x1b[4m';
  }

  static setBlink(): string {
    return '\x1b[5m';
  }

  static setReverse(): string {
    return '\x1b[7m';
  }

  // BBS-style helper methods
  static createBox(width: number, height: number, title?: string): string {
    let box = '\x1b[1;37m'; // Bright white
    
    // Top border
    box += '┌';
    if (title) {
      const titlePadding = Math.max(0, width - title.length - 4);
      const leftPad = Math.floor(titlePadding / 2);
      const rightPad = titlePadding - leftPad;
      box += '─'.repeat(leftPad) + `[ ${title} ]` + '─'.repeat(rightPad);
    } else {
      box += '─'.repeat(width - 2);
    }
    box += '┐\r\n';
    
    // Side borders
    for (let i = 0; i < height - 2; i++) {
      box += '│' + ' '.repeat(width - 2) + '│\r\n';
    }
    
    // Bottom border
    box += '└' + '─'.repeat(width - 2) + '┘';
    box += '\x1b[0m'; // Reset
    
    return box;
  }

  static centerText(text: string, width: number): string {
    const padding = Math.max(0, width - text.length);
    const leftPad = Math.floor(padding / 2);
    const rightPad = padding - leftPad;
    return ' '.repeat(leftPad) + text + ' '.repeat(rightPad);
  }
} 
import { promises as fs } from 'fs';
import { join } from 'path';
import type { AnsiScreen } from '../../../shared/types';

export class AnsiScreenManager {
  private screens: Map<string, AnsiScreen> = new Map();
  private screensDirectory: string;

  constructor() {
    this.screensDirectory = join(__dirname, '..', '..', 'ansi-art');
  }

  async loadDefaultScreens(): Promise<void> {
    try {
      // Create default screens if directory doesn't exist
      await this.ensureScreensDirectory();
      
      // Load any existing ANSI files
      await this.loadScreensFromDirectory();
      
      // Create default screens if none exist
      if (this.screens.size === 0) {
        await this.createDefaultScreens();
      }

      console.log(`Loaded ${this.screens.size} ANSI screens`);
    } catch (error) {
      console.error('Failed to load ANSI screens:', error);
      // Create fallback screens in memory
      this.createFallbackScreens();
    }
  }

  private async ensureScreensDirectory(): Promise<void> {
    try {
      await fs.mkdir(this.screensDirectory, { recursive: true });
    } catch (error) {
      console.warn('Could not create screens directory:', error);
    }
  }

  private async loadScreensFromDirectory(): Promise<void> {
    try {
      const files = await fs.readdir(this.screensDirectory);
      const ansiFiles = files.filter(file => 
        file.endsWith('.ans') || 
        file.endsWith('.ansi') || 
        file.endsWith('.txt')
      );

      for (const file of ansiFiles) {
        await this.loadScreenFromFile(file);
      }
    } catch (error) {
      console.warn('Could not read screens directory:', error);
    }
  }

  private async loadScreenFromFile(filename: string): Promise<void> {
    try {
      const filePath = join(this.screensDirectory, filename);
      const content = await fs.readFile(filePath, 'utf-8');
      const name = filename.replace(/\.(ans|ansi|txt)$/, '');
      
      const screen: AnsiScreen = {
        id: name,
        name: this.formatScreenName(name),
        content,
        width: 80,
        height: 25,
      };

      this.screens.set(name, screen);
      console.log(`Loaded ANSI screen: ${name}`);
    } catch (error) {
      console.warn(`Failed to load screen file ${filename}:`, error);
    }
  }

  private async createDefaultScreens(): Promise<void> {
    const defaultScreens = this.getDefaultScreenDefinitions();
    
    for (const [name, screen] of defaultScreens) {
      this.screens.set(name, screen);
      
      // Save to file for future use
      try {
        const filePath = join(this.screensDirectory, `${name}.ans`);
        await fs.writeFile(filePath, screen.content, 'utf-8');
        console.log(`Created default ANSI screen: ${name}`);
      } catch (error) {
        console.warn(`Could not save screen ${name}:`, error);
      }
    }
  }

  private createFallbackScreens(): void {
    const defaultScreens = this.getDefaultScreenDefinitions();
    
    for (const [name, screen] of defaultScreens) {
      this.screens.set(name, screen);
    }
    
    console.log(`Created ${this.screens.size} fallback ANSI screens in memory`);
  }

  private getDefaultScreenDefinitions(): Map<string, AnsiScreen> {
    const screens = new Map<string, AnsiScreen>();

    // Welcome Screen
    screens.set('welcome', {
      id: 'welcome',
      name: 'Welcome Screen',
      content: this.createWelcomeScreen(),
      width: 80,
      height: 25,
    });

    // Login Screen
    screens.set('login', {
      id: 'login',
      name: 'Login Screen',
      content: this.createLoginScreen(),
      width: 80,
      height: 25,
    });

    // Registration Screen
    screens.set('registration', {
      id: 'registration',
      name: 'User Registration',
      content: this.createRegistrationScreen(),
      width: 80,
      height: 25,
    });

    // Registration Success Screen
    screens.set('registration-success', {
      id: 'registration-success',
      name: 'Registration Success',
      content: this.createRegistrationSuccessScreen(),
      width: 80,
      height: 25,
    });

    // Main Menu Screen
    screens.set('mainmenu', {
      id: 'mainmenu',
      name: 'Main Menu',
      content: this.createMainMenuScreen(),
      width: 80,
      height: 25,
    });

    return screens;
  }

  private createWelcomeScreen(): string {
    return `\x1b[2J\x1b[H\x1b[1;33m
╔══════════════════════════════════════════════════════════════════════════════╗
║                                                                              ║
║\x1b[1;32m                            ██████╗ ███████╗ ██████╗ \x1b[1;33m                           ║
║\x1b[1;32m                            ██╔══██╗██╔════╝██╔════╝ \x1b[1;33m                           ║
║\x1b[1;32m                            ██████╔╝█████╗  ██║  ███╗\x1b[1;33m                           ║
║\x1b[1;32m                            ██╔══██╗██╔══╝  ██║   ██║\x1b[1;33m                           ║
║\x1b[1;32m                            ██║  ██║███████╗╚██████╔╝\x1b[1;33m                           ║
║\x1b[1;32m                            ╚═╝  ╚═╝╚══════╝ ╚═════╝ \x1b[1;33m                           ║
║\x1b[1;35m                            ███╗   ██╗███████╗ ██████╗  █████╗ ██████╗ ███████╗\x1b[1;33m  ║
║\x1b[1;35m                            ████╗  ██║██╔════╝██╔════╝ ██╔══██╗██╔══██╗██╔════╝\x1b[1;33m  ║
║\x1b[1;35m                            ██╔██╗ ██║█████╗  ██║  ███╗███████║██║  ██║█████╗  \x1b[1;33m  ║
║\x1b[1;35m                            ██║╚██╗██║██╔══╝  ██║   ██║██╔══██║██║  ██║██╔══╝  \x1b[1;33m  ║
║\x1b[1;35m                            ██║ ╚████║███████╗╚██████╔╝██║  ██║██████╔╝███████╗\x1b[1;33m  ║
║\x1b[1;35m                            ╚═╝  ╚═══╝╚══════╝ ╚═════╝ ╚═╝  ╚═╝╚═════╝ ╚══════╝\x1b[1;33m  ║
║                                                                              ║
║\x1b[1;32m                         Running RENEGADE BBS v1.0\x1b[1;33m                          ║
║\x1b[1;37m                            SysOp: ${(process.env.BBS_SYSOP || 'System Operator').padEnd(20)}\x1b[1;33m║
║\x1b[1;37m                          Location: ${(process.env.BBS_LOCATION || 'Cyberspace').padEnd(20)}\x1b[1;33m║
║\x1b[1;37m                             Phone: ${(process.env.BBS_PHONE || '555-BBS-RETRO').padEnd(20)}\x1b[1;33m║
║                                                                              ║
║\x1b[1;36m              ╔══════════════════════════════════════════════╗\x1b[1;33m              ║
║\x1b[1;36m              ║ \x1b[1;37mConnecting you to the golden age of BBSes\x1b[1;36m ║\x1b[1;33m              ║
║\x1b[1;36m              ║ \x1b[1;37mWhere every connection was an adventure\x1b[1;36m   ║\x1b[1;33m              ║
║\x1b[1;36m              ╚══════════════════════════════════════════════╝\x1b[1;33m              ║
║                                                                              ║
║\x1b[1;37m                        Press any key to continue...\x1b[1;33m                       ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
\x1b[0m`;
  }

  private createLoginScreen(): string {
    return `\x1b[2J\x1b[H\x1b[1;36m
╔══════════════════════════════════════════════════════════════════════════════╗
║                                                                              ║
║\x1b[1;33m                              LOGIN TO RENEGADE BBS\x1b[1;36m                           ║
║                                                                              ║
║\x1b[1;37m  ╔══════════════════════════════════════════════════════════════════════╗\x1b[1;36m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;36m  ║
║\x1b[1;37m  ║  \x1b[1;32mWelcome to the RENEGADE Bulletin Board System!\x1b[1;37m                ║\x1b[1;36m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;36m  ║
║\x1b[1;37m  ║  Please enter your login credentials to access the system.          ║\x1b[1;36m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;36m  ║
║\x1b[1;37m  ║  \x1b[1;33mNew users:\x1b[1;37m Type 'NEW' as your username to create an account    ║\x1b[1;36m  ║
║\x1b[1;37m  ║  \x1b[1;33mGuest access:\x1b[1;37m Type 'GUEST' to browse as a visitor             ║\x1b[1;36m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;36m  ║
║\x1b[1;37m  ╚══════════════════════════════════════════════════════════════════════╝\x1b[1;36m  ║
║                                                                              ║
║\x1b[1;37m                    ┌────────────────────────────────────┐\x1b[1;36m                    ║
║\x1b[1;37m                    │ \x1b[1;33mUsername:\x1b[1;37m                         │\x1b[1;36m                    ║
║\x1b[1;37m                    └────────────────────────────────────┘\x1b[1;36m                    ║
║                                                                              ║
║\x1b[1;37m                    ┌────────────────────────────────────┐\x1b[1;36m                    ║
║\x1b[1;37m                    │ \x1b[1;33mPassword:\x1b[1;37m                         │\x1b[1;36m                    ║
║\x1b[1;37m                    └────────────────────────────────────┘\x1b[1;36m                    ║
║                                                                              ║
║\x1b[1;35m                              Press ESC to quit\x1b[1;36m                               ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
\x1b[0m`;
  }

  private createMainMenuScreen(): string {
    return `\x1b[2J\x1b[H\x1b[1;33m
╔══════════════════════════════════════════════════════════════════════════════╗
║                            \x1b[1;37mREGENADE BBS - MAIN MENU\x1b[1;33m                           ║
╠══════════════════════════════════════════════════════════════════════════════╣
║                                                                              ║
║  \x1b[1;32m[M]\x1b[1;37m Messages         \x1b[1;36m│\x1b[1;37m  Read and post messages                      \x1b[1;33m║
║  \x1b[1;32m[F]\x1b[1;37m Files            \x1b[1;36m│\x1b[1;37m  Upload and download files                   \x1b[1;33m║
║  \x1b[1;32m[D]\x1b[1;37m Door Games       \x1b[1;36m│\x1b[1;37m  Play online games                           \x1b[1;33m║
║  \x1b[1;32m[U]\x1b[1;37m User Lists       \x1b[1;36m│\x1b[1;37m  View online users and statistics           \x1b[1;33m║
║  \x1b[1;32m[C]\x1b[1;37m Chat             \x1b[1;36m│\x1b[1;37m  Chat with other users                       \x1b[1;33m║
║  \x1b[1;32m[S]\x1b[1;37m System Info      \x1b[1;36m│\x1b[1;37m  BBS statistics and information              \x1b[1;33m║
║  \x1b[1;32m[E]\x1b[1;37m Email/Private    \x1b[1;36m│\x1b[1;37m  Check private messages                      \x1b[1;33m║
║  \x1b[1;32m[P]\x1b[1;37m Profile          \x1b[1;36m│\x1b[1;37m  Edit your user profile                      \x1b[1;33m║
║  \x1b[1;32m[L]\x1b[1;37m Logout           \x1b[1;36m│\x1b[1;37m  Log off the system                          \x1b[1;33m║
║  \x1b[1;32m[Q]\x1b[1;37m Quit             \x1b[1;36m│\x1b[1;37m  Disconnect from BBS                         \x1b[1;33m║
║                                                                              ║
╠══════════════════════════════════════════════════════════════════════════════╣
║\x1b[1;36m Last Callers:\x1b[1;37m SysOp, RetroHacker, CyberCowboy, NeonDreamer\x1b[1;33m              ║
║\x1b[1;36m Online Now:\x1b[1;37m   1 user\x1b[1;33m                                                    ║
║\x1b[1;36m System:\x1b[1;37m     ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}\x1b[1;33m                                  ║
╚══════════════════════════════════════════════════════════════════════════════╝

\x1b[1;37mChoose an option or press \x1b[1;33m?\x1b[1;37m for help: \x1b[0m`;
  }

  private formatScreenName(name: string): string {
    return name
      .split(/[-_]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  getScreen(name: string): AnsiScreen | undefined {
    return this.screens.get(name.toLowerCase());
  }

  getAllScreens(): AnsiScreen[] {
    return Array.from(this.screens.values());
  }

  addScreen(screen: AnsiScreen): void {
    this.screens.set(screen.id.toLowerCase(), screen);
  }

  removeScreen(name: string): boolean {
    return this.screens.delete(name.toLowerCase());
  }

  getScreenNames(): string[] {
    return Array.from(this.screens.keys());
  }

  async saveScreen(screen: AnsiScreen): Promise<void> {
    try {
      const filePath = join(this.screensDirectory, `${screen.id}.ans`);
      await fs.writeFile(filePath, screen.content, 'utf-8');
      this.screens.set(screen.id.toLowerCase(), screen);
      console.log(`Saved ANSI screen: ${screen.id}`);
    } catch (error) {
      console.error(`Failed to save screen ${screen.id}:`, error);
      throw error;
    }
  }

  private createRegistrationScreen(): string {
    return `\x1b[2J\x1b[H\x1b[1;36m
╔══════════════════════════════════════════════════════════════════════════════╗
║                                                                              ║
║\x1b[1;33m                          NEW USER REGISTRATION\x1b[1;36m                              ║
║                                                                              ║
║\x1b[1;37m  ╔══════════════════════════════════════════════════════════════════════╗\x1b[1;36m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;36m  ║
║\x1b[1;37m  ║  \x1b[1;32mWelcome to RENEGADE BBS!\x1b[1;37m                                       ║\x1b[1;36m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;36m  ║
║\x1b[1;37m  ║  You are about to create a new account on this BBS.                 ║\x1b[1;36m  ║
║\x1b[1;37m  ║  Please follow the prompts to set up your user profile.             ║\x1b[1;36m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;36m  ║
║\x1b[1;37m  ║  \x1b[1;33mUsername requirements:\x1b[1;37m                                          ║\x1b[1;36m  ║
║\x1b[1;37m  ║  • 3-20 characters long                                             ║\x1b[1;36m  ║
║\x1b[1;37m  ║  • Letters, numbers, underscore (_), and dash (-) only              ║\x1b[1;36m  ║
║\x1b[1;37m  ║  • Must be unique                                                   ║\x1b[1;36m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;36m  ║
║\x1b[1;37m  ║  \x1b[1;33mPassword requirements:\x1b[1;37m                                          ║\x1b[1;36m  ║
║\x1b[1;37m  ║  • At least 6 characters long                                       ║\x1b[1;36m  ║
║\x1b[1;37m  ║  • Choose something secure but memorable                            ║\x1b[1;36m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;36m  ║
║\x1b[1;37m  ╚══════════════════════════════════════════════════════════════════════╝\x1b[1;36m  ║
║                                                                              ║
║\x1b[1;35m                         Press any key to begin...\x1b[1;36m                          ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
\x1b[0m`;
  }

  private createRegistrationSuccessScreen(): string {
    return `\x1b[2J\x1b[H\x1b[1;32m
╔══════════════════════════════════════════════════════════════════════════════╗
║                                                                              ║
║\x1b[1;33m                          REGISTRATION SUCCESSFUL!\x1b[1;32m                           ║
║                                                                              ║
║\x1b[1;37m  ╔══════════════════════════════════════════════════════════════════════╗\x1b[1;32m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;32m  ║
║\x1b[1;37m  ║  \x1b[1;33m🎉 Welcome to the RENEGADE BBS community! 🎉\x1b[1;37m                   ║\x1b[1;32m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;32m  ║
║\x1b[1;37m  ║  Your account has been successfully created.                        ║\x1b[1;32m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;32m  ║
║\x1b[1;37m  ║  \x1b[1;36mYou now have access to:\x1b[1;37m                                        ║\x1b[1;32m  ║
║\x1b[1;37m  ║  • Message boards and forums                                        ║\x1b[1;32m  ║
║\x1b[1;37m  ║  • File areas for downloading                                       ║\x1b[1;32m  ║
║\x1b[1;37m  ║  • Door games and entertainment                                     ║\x1b[1;32m  ║
║\x1b[1;37m  ║  • Chat with other users                                            ║\x1b[1;32m  ║
║\x1b[1;37m  ║  • Customizable user profile                                       ║\x1b[1;32m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;32m  ║
║\x1b[1;37m  ║  \x1b[1;33mTip:\x1b[1;37m Visit the Profile editor to customize your                 ║\x1b[1;32m  ║
║\x1b[1;37m  ║  experience and add personal information!                           ║\x1b[1;32m  ║
║\x1b[1;37m  ║                                                                      ║\x1b[1;32m  ║
║\x1b[1;37m  ╚══════════════════════════════════════════════════════════════════════╝\x1b[1;32m  ║
║                                                                              ║
║\x1b[1;37m                    Press any key to continue to main menu...\x1b[1;32m               ║
║                                                                              ║
╚══════════════════════════════════════════════════════════════════════════════╝
\x1b[0m`;
  }
} 
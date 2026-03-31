# Rofodio Host App - Host Application

This is the host application for the Rofodio Host App project, built with modern web technologies and a micro-frontend architecture.

## Prerequisites

Before you begin, ensure you have [Bun](https://bun.sh) installed on your system. Bun is our preferred JavaScript runtime and package manager for its superior performance.

### Installing Bun

Choose the installation instructions for your operating system:

#### Windows

1. Download and run the official Bun installer:
   - Visit [Bun Releases](https://github.com/oven-sh/bun/releases)
   - Download the latest `bun-windows-x64.zip`
   - Extract the zip file
   - Move the `bun.exe` to a permanent location (e.g., `C:\Program Files\bun`)
   - Add the location to your system's PATH

   Or simply run in PowerShell (recommended):
   ```powershell
   powershell -c "irm bun.sh/install.ps1|iex"
   ```

   Note: You may need to restart your terminal after installation.

#### Ubuntu/Linux

1. Install required dependencies:
   ```bash
   sudo apt-get update
   sudo apt-get install -y curl unzip
   ```

2. Install Bun:
   ```bash
   curl -fsSL https://bun.sh/install | bash
   ```

3. Add Bun to your PATH (add to ~/.bashrc):
   ```bash
   echo 'export BUN_INSTALL="$HOME/.bun"' >> ~/.bashrc
   echo 'export PATH="$BUN_INSTALL/bin:$PATH"' >> ~/.bashrc
   source ~/.bashrc
   ```

#### macOS

1. Using curl:
   ```bash
   curl -fsSL https://bun.sh/install | bash
   ```
   
   Or using Homebrew:
   ```bash
   brew tap oven-sh/bun
   brew install bun
   ```

### Verify Installation

After installation, verify Bun is installed correctly:
```bash
bun --version
```

## Getting Started

Follow these steps to set up and run the host application:

1. **Install Dependencies**
   ```bash
   bun install
   ```

2. **Development Mode**
   ```bash
   bun run dev
   ```
   The application will be available at `http://localhost:9000` (or the port specified in your configuration).

3. **Production Mode**
   
   For production builds, use the following commands:

   Terminal 1 - Build with watch mode:
   ```bash
   bun run build -- --watch
   ```

   Terminal 2 - Preview production build:
   ```bash
   bun preview
   ```

   The production build will be available at `http://localhost:9000` (or the port specified in your configuration).

## Project Structure

```
host/
├── src/
│   ├── components/     # Shared components
│   ├── config/        # Configuration files
│   ├── styles/        # Global styles
│   └── types/         # TypeScript type definitions
├── public/           # Static assets
└── vite.config.ts    # Vite configuration
```

## Technologies

- [Vite](https://vitejs.dev/) - Next Generation Frontend Tooling
- [React](https://reactjs.org/) - A JavaScript library for building user interfaces
- [TypeScript](https://www.typescriptlang.org/) - JavaScript with syntax for types
- [Tailwind CSS](https://tailwindcss.com/) - A utility-first CSS framework
- [Bun](https://bun.sh/) - All-in-one JavaScript runtime & toolkit

## Development Guidelines

- Follow the established project structure
- Write clean, maintainable code
- Use TypeScript for type safety
- Follow the component-driven development approach

## Available Scripts

- `bun run dev` - Start development server
- `bun run build` - Build for production
- `bun run preview` - Preview production build
- `bun run lint` - Run ESLint
- `bun run type-check` - Run TypeScript type checking

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

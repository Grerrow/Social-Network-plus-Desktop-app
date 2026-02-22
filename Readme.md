# Social Network

> **⚠️ Note:** This project is currently under active development. Features and documentation are subject to change.

A full-stack social networking platform with real-time messaging, user profiles, posts, groups, and notifications. Available as both a web application and cross-platform desktop app.

## Features

- **User Authentication** - Secure registration and login system
- **User Profiles** - Customizable profiles with avatar upload and privacy settings
- **Posts & Media** - Create posts with image uploads, like and comment
- **Real-time Chat** - WebSocket-powered instant messaging
- **Follow System** - Follow/unfollow users and view their activity
- **Groups** - Create and join interest-based communities
- **Notifications** - Real-time notifications for interactions
- **Privacy Controls** - Public/private profile options

## Tech Stack

**Backend:**
- Go 1.23
- SQLite database
- WebSocket for real-time features
- Chi router

**Frontend:**
- Vue 3 with Composition API
- Vite build tool
- Pinia state management
- Vue Router

**Desktop:**
- Electron - Cross-platform desktop application

**Deployment:**
- Docker & Docker Compose
- Nginx web server

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

## Quick Start

### Web Application

1. **Clone the repository**

```bash
git clone https://github.com/christosmal/social-network.git
cd social-network
```

2. **Build and run with Docker**

```bash
# Build images
docker compose build

# Start the application
docker compose up -d
```

3. **Access the application**

Open your browser and navigate to:
- **Frontend:** http://localhost
- **Backend API:** http://localhost:8080

4. **Stop the application**

```bash
docker compose down
```

### Desktop Application (Electron)

**⚠️ Important:** The backend must be running before starting the desktop app!

1. **Install dependencies**

```bash
cd frontend
npm install
```

2. **Run the desktop app in development mode**

```bash
# First, start the backend (in one terminal)
docker compose up backend

# Then, start Electron (in a separate terminal)
cd frontend
npm run electron:start
```

3. **Build desktop installer**

Build for your current platform:
```bash
cd frontend
npm run electron:build
```

Or build for specific platforms:
```bash
# Windows (.exe installer)
npm run electron:build:win

# macOS (.dmg)
npm run electron:build:mac

# Linux (AppImage)
npm run electron:build:linux

# All platforms
npm run electron:build:all
```

The installers will be created in `frontend/electron-dist/`

**Note:** Users must run `docker compose up backend` before launching the installed app.

## Development

### View logs

```bash
# All services
docker compose logs -f

# Backend only
docker compose logs -f backend

# Frontend only
docker compose logs -f frontend
```

### Rebuild after changes
├── electron-main.js     # Electron main process
│   ├── electron-preload.cjs # Electron preload script
│   └── nginx.conf           # Nginx configuration
├── docker-compose.yml   # Docker orchestration
└── README.md
```

## Electron Desktop App Implementation

The desktop application was implemented by integrating Electron with the existing Vue frontend:

**Files Added:**
- `frontend/electron-main.js` - Main Electron process that creates the desktop window
- `frontend/electron-preload.cjs` - Security bridge between Electron and Vue app

**Files Modified:**
- `frontend/package.json` - Added Electron dependencies and scripts:
  - `electron`, `electron-builder`, `concurrently`, `cross-env`, `wait-on`
  - Scripts: `electron:dev`, `electron:start`, `electron:build`
- `frontend/vite.config.js` - Added `base: './'` for Electron compatibility
- `frontend/src/router/index.js` - Changed to hash-based routing for Electron
- `docker-compose.yml` - Updated `ALLOWED_ORIGIN` to support development mode

**How it works:**
- Electron wraps the Vue frontend in a native desktop window
- In development, it loads from Vite dev server (`http://localhost:5173`)
- In production, it loads from built static files
- The desktop app connects to the backend API at `localhost:8080`
- Both web and desktop versions share the same backend

### Rebuild after changes

```bash
docker compose build
docker compose up -d
```

### Clean restart (removes all data)

```bash
docker compose down -v
docker compose build
docker compose up -d
```

## Project Structure

```
social-network/
├── backend/              # Go backend
│   ├── db/              # Database and migrations
│   ├── handlers/        # HTTP handlers
│   ├── middleware/      # Custom middleware
│   ├── models/          # Data models
│   ├── server/          # Server setup and routes
│   └── public/          # Uploaded images
├── frontend/            # Vue frontend
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── views/       # Page views
│   │   ├── stores/      # Pinia stores
│   │   ├── router/      # Vue Router config
│   │   └── composables/ # Reusable composition functions
│   ├── electron-main.js     # Electron main process
│   ├── electron-preload.cjs # Electron preload script
│   └── nginx.conf           # Nginx configuration
├── docker-compose.yml   # Docker orchestration
└── README.md
```

## Environment Variables

The application uses Docker environment variables configured in `docker-compose.yml`. Default values:

**Backend:**
- `PORT`: `:8080`
- `ALLOWED_ORIGIN`: `http://localhost`

**Frontend:**
- `VITE_API_URL`: `http://localhost:8080`
- `VITE_WS_URL`: `ws://localhost:8080/ws`
- `VITE_WEB_URL`: `http://localhost:80`

## Troubleshooting

### Desktop App Issues

**"Cannot connect to server" error:**
- Make sure Docker is running: `docker compose up backend`
- Check that backend is accessible: `http://localhost:8080` in browser
- Verify no other service is using port 8080

**App icons not showing:**
- Icons are in `frontend/build/icons/`
- Generated automatically from `frontend/public/logo.png`
- Regenerate if needed: `npx electron-icon-builder --input=./public/logo.png --output=./build`

**Build fails on Windows/Mac/Linux:**
- Building Mac apps requires macOS
- Cross-platform builds may need additional tools (wine for Windows, etc.)
- Use platform-specific build scripts: `npm run electron:build:win/mac/linux`

### General Issues

**WebSocket connection failing:**
- Ensure backend is running on port 8080
- Check browser console for specific error codes
- Look for firewall blocking WebSocket connections

**Port already in use:**
- Change ports in `docker-compose.yml` if 80 or 8080 are occupied
- Update `.env` files accordingly

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Project Status

🚧 **Under Active Development** - This project is actively being developed as part of the Zone01 curriculum. New features and improvements are continuously being added.

## License

This project is licensed under the C&D License.

## Authors

- Dimitris Liolios
- Christos Maliaritsis

## Acknowledgments

- Built as part of Zone01 Social-Network Project
- Thanks to all contributors who helped with this project

---

## Docker Installation (Linux)

For deployment on Linux servers:

```bash
# Install Docker on the host system
sudo dnf install docker docker-compose

# Start Docker
sudo systemctl start docker
sudo systemctl enable docker
```
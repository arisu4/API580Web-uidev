# UI Angular RBI - Risk-Based Inspection Management System

A modern Angular web application for managing Risk-Based Inspection (RBI) assets and inspections. The application features a collapsible sidebar navigation with detailed views for asset management and inspection scheduling.

## 🚀 Features

### 📋 **Main Navigation**
- **Asset Management**
  - 🏭 **Facility** - Manage facility information and status
  - ⚙️ **Process Unit** - Track process units and their specifications
  - 🔄 **Corrosion Loop** - Monitor corrosion loops and risk assessments

- **Inspection Management**
  - 📅 **Inspection** - Schedule and track inspection activities

### 🎨 **User Interface**
- **Responsive Design** - Works on desktop, tablet, and mobile devices
- **Collapsible Sidebar** - Space-efficient navigation with icons and labels
- **Breadcrumb Navigation** - Clear indication of current location
- **Search Functionality** - Quick search across all data tables
- **Data Tables** - Sortable and filterable data displays
- **Action Buttons** - View, Edit, and Delete operations
- **User Menu** - Account management with logout functionality

### 💡 **Technical Features**
- Built with **Angular 17** and **Angular Material**
- **Standalone Components** architecture
- **TypeScript** for type safety
- **SCSS** for advanced styling
- **Responsive Material Design** components

## 📋 Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (version 18.0 or higher)
- **npm** (comes with Node.js)
- **Angular CLI** (optional, but recommended)

### Check your versions:
```bash
node --version
npm --version
ng --version  # if Angular CLI is installed
```

## 🛠 Installation

Install scp from Amazon

scp -i "<Path to pem file>\demoserver-kp.pem" API580Web.zip ec2-user@3.26.241.63:/home/ec2-user/Releases/

unzip API580Web.zip


###Installation in nginx
sudo mkdir -p /var/www/API580Web

sudo cp -r /home/ec2-user/Releases/API580Web-v1/* /var/www/API580Web/
sudo cp -r /home/ec2-user/Releases/* /var/www/API580Web/


sudo chown -R nginx:nginx /var/www/API580Web
sudo chmod -R 755 /var/www/API580Web

Create conf file:

sudo vi /etc/nginx/conf.d/angular-app.conf

server {
    listen 80;
    server_name 3.26.241.63; # Or your domain name if you have one

    root /var/www/API580Web/dist/ui-angular-rbi/; # Path to your Angular app's built files
    index index.html index.htm;

    location / {
        try_files $uri $uri/ /index.html; # Essential for Angular routing (deep links)
    }

    # Optional: Add error pages
    error_page 404 /index.html; # Or a custom 404.html if you have one
}

###Test and restart 
sudo nginx -t
sudo systemctl restart nginx



### 2. Install dependencies
```bash
npm install
```

This will install all required packages including:
- Angular 19+ framework
- Angular Material UI components
- Angular CDK (Component Dev Kit)
- RxJS for reactive programming
- TypeScript compiler
- Development tools and testing frameworks

### 3. Install Angular CLI globally (optional)
```bash
npm install -g @angular/cli
```

## 🚀 Running the Application

### API Integration

The Angular application is integrated with the REST RBI API service for dynamic data fetching.

### API Configuration

The base API URL is configurable through environment files:

- **Development**: `src/environments/environment.ts`
- **Production**: `src/environments/environment.prod.ts`

Default configuration:
```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:30060'
};
```

### Available API Endpoints

The application connects to the following REST RBI API endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/facility` | GET | Get all facilities |
| `/api/facility/{id}` | GET | Get facility by ID |
| `/api/facility` | POST | Create new facility |
| `/api/facility/{id}` | PUT | Update facility |
| `/api/facility/{id}` | DELETE | Delete facility |

### Service Architecture

The application uses Angular services for API communication:

- **FacilityService** (`src/app/services/facility.service.ts`) - Handles all facility-related API calls
- **ApiInterceptor** (`src/app/interceptors/api.interceptor.ts`) - Handles CORS and error management

### Error Handling

The application includes graceful error handling:

- **Network Errors**: Falls back to sample data with user notification
- **API Errors**: Displays error messages via Material Snackbar
- **Loading States**: Shows spinner during API calls
- **CORS Support**: Automatic headers for cross-origin requests

### Testing API Integration

1. **Start the REST RBI service** (should be running on port 30060):
   ```bash
   # The REST API should be accessible at:
   curl http://localhost:30060/api/facility
   ```

2. **Start the Angular development server**:
   ```bash
   npm start
   ```

3. **View the application** at http://localhost:4200
   - The Facility page will automatically fetch data from the API
   - If the API is unavailable, sample data will be displayed with an error notification

### Customizing API URL

To change the API base URL, update the environment files:

```typescript
// For development
export const environment = {
  production: false,
  apiBaseUrl: 'http://your-api-server:port'
};
```

### CORS Configuration

The application uses a proxy configuration to avoid CORS issues during development:

#### **Proxy Setup (Recommended)**
The `proxy.conf.json` file routes `/api/*` requests to the backend server:

```json
{
  "/api/*": {
    "target": "http://localhost:30060",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

#### **Start with Proxy**
```bash
npm start
# This automatically uses: ng serve --proxy-config proxy.conf.json
```

#### **Alternative: Direct API Calls**
If you prefer direct API calls (requires backend CORS configuration):

1. Update environment to use full URL:
   ```typescript
   apiBaseUrl: 'http://localhost:30060'
   ```

2. Configure CORS on the REST RBI API server (see `CORS-BACKEND-CONFIG.md` for details)

3. Use the no-proxy start command:
   ```bash
   npm run start-no-proxy
   ```

## Development Server
To start the development server:

```bash
npm start
# or
ng serve
```

**Note for Windows users**: If you encounter issues with PowerShell, try using Command Prompt instead:
```cmd
cmd /c "cd /d c:\projects\gitbox\API580Server\ui-angular-rbi && npm start"
```

The application will be available at: **http://localhost:4200**

The dev server includes:
- **Hot Module Replacement** - Automatic page refresh on code changes
- **Live Reload** - Instant updates during development
- **Source Maps** - Easy debugging in browser dev tools
- **TypeScript Compilation** - Real-time error checking

### Alternative Development Server
To run the server accessible from other devices on the network:

```bash
npm run serve
# This runs: ng serve --host 0.0.0.0 --port 4200
```

### Production Build
To build the application for production:

```bash
npm run build
# or
ng build --configuration production
```

The build artifacts will be stored in the `dist/` directory.

### Watch Mode (Development)
To build in watch mode (rebuilds on file changes):

```bash
npm run watch
# or
ng build --watch --configuration development
```

## 🏗 Project Structure

```
ui-angular-rbi/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── facility/                    # Facility management component
│   │   │   │   ├── facility.component.ts
│   │   │   │   ├── facility.component.html
│   │   │   │   └── facility.component.scss
│   │   │   ├── process-unit/                # Process unit management
│   │   │   │   ├── process-unit.component.ts
│   │   │   │   ├── process-unit.component.html
│   │   │   │   └── process-unit.component.scss
│   │   │   ├── corrosion-loop/              # Corrosion loop management
│   │   │   │   ├── corrosion-loop.component.ts
│   │   │   │   ├── corrosion-loop.component.html
│   │   │   │   └── corrosion-loop.component.scss
│   │   │   └── inspection/                  # Inspection management
│   │   │       ├── inspection.component.ts
│   │   │       ├── inspection.component.html
│   │   │       └── inspection.component.scss
│   │   ├── app.component.ts                 # Main application component
│   │   ├── app.component.html              # Main layout template
│   │   ├── app.component.scss              # Main layout styles
│   │   ├── app.config.ts                   # Application configuration
│   │   └── app.routes.ts                   # Routing configuration
│   ├── assets/                             # Static assets
│   ├── index.html                          # Main HTML file
│   ├── main.ts                             # Application bootstrap
│   ├── styles.scss                         # Global styles
│   └── favicon.ico                         # Application icon
├── angular.json                            # Angular workspace configuration
├── package.json                            # Dependencies and scripts
├── tsconfig.json                           # TypeScript configuration
├── tsconfig.app.json                       # App-specific TypeScript config
├── tsconfig.spec.json                      # Test TypeScript configuration
├── karma.conf.js                           # Test runner configuration
└── README.md                              # This file
```

## 🎛 Application Layout

### Sidebar Navigation
- **Collapsible Design** - Toggle between full and icon-only views
- **Hierarchical Menu** - Main categories with expandable sub-items
- **Active State Indication** - Visual feedback for current selection
- **Material Icons** - Intuitive iconography for all menu items

### Main Content Area
- **Header Bar** - Contains menu toggle and user actions
- **Breadcrumb** - Shows current navigation path (e.g., "Asset / Facility")
- **Search Section** - Input field with search button for each module
- **Data Table** - Responsive table with action buttons
- **No Data State** - User-friendly message when no results found

### Data Management
Each module includes:
- **Search Functionality** - Filter by ID, name, and other relevant fields
- **Action Buttons** - View, Edit, and Delete operations
- **Status Indicators** - Color-coded badges for status and priority levels
- **Responsive Tables** - Adapt to different screen sizes

## 🧪 Testing

### Run unit tests
```bash
npm test
# or
ng test
```

### Run tests in headless mode
```bash
ng test --browsers=ChromeHeadless --watch=false
```

## 🔧 Development Commands

| Command | Description |
|---------|-------------|
| `npm start` | Start development server |
| `npm run build` | Build for production |
| `npm run watch` | Build in watch mode |
| `npm test` | Run unit tests |
| `npm run serve` | Serve on all network interfaces |
| `ng generate component <name>` | Generate new component |
| `ng generate service <name>` | Generate new service |
| `ng build --stats-json` | Build with bundle analysis |

## 🎨 Styling and Theming

The application uses **Angular Material** with a custom theme:

### Color Scheme
- **Primary**: Indigo (`#1976d2`)
- **Accent**: Pink (`#e91e63`)
- **Warn**: Red (`#f44336`)

### Responsive Breakpoints
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

### Custom SCSS Variables
```scss
// Status Colors
$status-active: #2e7d32;
$status-maintenance: #f57c00;
$risk-high: #d32f2f;
$risk-medium: #f57c00;
$risk-low: #2e7d32;
```

## 🌐 Browser Support

The application supports all modern browsers:
- **Chrome** (latest)
- **Firefox** (latest)
- **Safari** (latest)
- **Edge** (latest)

## 📱 Mobile Responsiveness

- **Responsive Navigation** - Sidebar collapses on mobile devices
- **Touch-friendly** - All buttons and controls are touch-optimized
- **Adaptive Tables** - Tables scroll horizontally on smaller screens
- **Mobile-first** - CSS designed with mobile-first approach

## 🚨 Troubleshooting

### Common Issues

1. **CORS Errors**:
   ```
   Access to XMLHttpRequest blocked by CORS policy
   ```
   **Solution**: Use the proxy configuration (default) or configure CORS on the backend:
   ```bash
   # Make sure you're using the proxy
   npm start
   
   # Check proxy.conf.json is properly configured
   # See CORS-BACKEND-CONFIG.md for backend setup
   ```

2. **API Connection Failed**:
   ```bash
   # Verify the REST RBI service is running
   curl http://localhost:30060/api/facility
   
   # Check proxy logs in terminal for debugging
   ```

3. **Port 4200 already in use**:
   ```bash
   # Kill the process using port 4200
   npx kill-port 4200
   
   # Or run on a different port
   ng serve --port 4201
   ```

2. **Node modules issues**:
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Angular CLI not found**:
   ```bash
   # Install Angular CLI globally
   npm install -g @angular/cli
   ```

4. **TypeScript compilation errors**:
   ```bash
   # Clear Angular cache
   ng cache clean
   
   # Rebuild the project
   ng build --configuration development
   ```

### Performance Tips

- **Development**: Use `ng serve` for hot reloading
- **Production**: Use `ng build --configuration production` for optimized builds
- **Bundle Analysis**: Use `ng build --stats-json` then analyze with webpack-bundle-analyzer

## 🔗 API Integration

The application is prepared for backend integration. To connect to an API:

1. **Update the base URL** in a service file
2. **Replace mock data** with HTTP calls
3. **Add error handling** and loading states
4. **Implement authentication** if required

Example service structure:
```typescript
@Injectable({
  providedIn: 'root'
})
export class FacilityService {
  private apiUrl = 'http://your-api-url/api';
  
  constructor(private http: HttpClient) { }
  
  getFacilities(): Observable<FacilityData[]> {
    return this.http.get<FacilityData[]>(`${this.apiUrl}/facilities`);
  }
}
```

## 🐳 Containerization & Deployment

### Docker

The application includes a multi-stage Dockerfile for containerized deployments:

#### **Build Docker Image**
```bash
# Build the Docker image
docker build -t ui-angular-rbi:latest .

# Tag for registry (optional)
docker tag ui-angular-rbi:latest your-registry/ui-angular-rbi:latest
```

#### **Run with Docker**
```bash
# Run the container locally
docker run -d \
  --name ui-angular-rbi \
  -p 8080:80 \
  ui-angular-rbi:latest

# Access the application at http://localhost:8080
```

#### **Docker Compose**
For local development with Docker Compose:

```bash
# Start the application
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the application
docker-compose down
```

### Kubernetes Deployment

#### **Using Helm Chart**

The project includes a complete Helm chart for Kubernetes deployments:

```bash
# Install the Helm chart
helm install ui-angular-rbi ./helm

# Install with custom values
helm install ui-angular-rbi ./helm -f ./helm/values.yaml

# Upgrade the deployment
helm upgrade ui-angular-rbi ./helm

# Uninstall
helm uninstall ui-angular-rbi
```

#### **Helm Configuration**

Key configuration options in `helm/values.yaml`:

- **Replicas**: Configure number of pod replicas
- **Resources**: Set CPU and memory limits/requests
- **Ingress**: Enable external access with domain configuration
- **Autoscaling**: Configure HPA for automatic scaling
- **Health Checks**: Built-in readiness and liveness probes

#### **Custom Values Example**
```yaml
# values-production.yaml
replicaCount: 3

image:
  repository: your-registry/ui-angular-rbi
  tag: "v1.0.0"

ingress:
  enabled: true
  className: "nginx"
  hosts:
    - host: rbi.yourcompany.com
      paths:
        - path: /
          pathType: Prefix

resources:
  limits:
    cpu: 1000m
    memory: 1Gi
  requests:
    cpu: 500m
    memory: 512Mi

autoscaling:
  enabled: true
  minReplicas: 3
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70
```

#### **Deploy to Production**
```bash
# Deploy with production values
helm install ui-angular-rbi ./helm -f values-production.yaml

# Check deployment status
kubectl get pods -l app.kubernetes.io/name=ui-angular-rbi

# View application logs
kubectl logs -l app.kubernetes.io/name=ui-angular-rbi -f
```

### Container Features

- **Multi-stage Build**: Optimized for production with minimal image size
- **Nginx Server**: High-performance static file serving
- **Security**: Non-root user, read-only filesystem, security headers
- **Health Checks**: Built-in health endpoint at `/health`
- **Caching**: Optimized cache headers for static assets
- **Gzip Compression**: Enabled for better performance

### Registry & CI/CD

#### **Push to Registry**
```bash
# Login to your registry
docker login your-registry.com

# Push the image
docker push your-registry/ui-angular-rbi:latest

# Push specific version
docker push your-registry/ui-angular-rbi:v1.0.0
```

#### **GitOps Integration**
The Helm chart is designed to work with GitOps workflows:

- **ArgoCD**: Use the helm directory as application source
- **Flux**: Configure HelmRelease pointing to the chart
- **Jenkins/GitHub Actions**: Automate builds and deployments

## 📄 License

This project is proprietary and confidential.

## 👥 Support

For technical support or questions about the RBI Management System, please contact the development team.

---

**Built with ❤️ using Angular 17 and Angular Material**

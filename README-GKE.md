# API580Web - GKE Deployment Guide

## 🎯 Objective
Deploy the Angular frontend application (API580Web) to Google Kubernetes Engine (GKE) in the same cluster as the REST API backend.

**Key Features:**
- Angular 19 SPA with Angular Material UI
- Nginx web server for static file serving
- **Consolidated GCE Ingress** - Creates single ingress for both API and UI
- Context path routing (`/rbi-ui/` for UI, `/rbi-api` for API)
- Environment-specific configuration
- HTTPS with Google-managed SSL certificates
- Shared load balancer reduces infrastructure costs

---

## 📋 Prerequisites

### Required Infrastructure (from app-rbi deployment)

Before deploying API580Web, you must have:

1. **GKE Autopilot Cluster** running (see [app-rbi/README-GKE.md](../API580Server/app-rbi/README-GKE.md))
2. **PostgreSQL Database** deployed via app-rbi
3. **kubectl configured** to access the GKE cluster
4. **Helm 3** installed
5. **Docker** installed and configured

### Required Environment Variables

```bash
export PROJECT_ID="dev-rbi"
export CLUSTER_NAME="rbi-cluster"
export REGION="us-central1"
export NAMESPACE="rbi"
```

### Verify Cluster Access

```bash
# Verify kubectl is connected to your GKE cluster
kubectl cluster-info

# Check current namespace
kubectl config get-contexts

# Verify app-rbi is deployed
kubectl get pods -n $NAMESPACE
```

You should see `app-rbi-postgresql-0` running.

---

## 📋 Step 1: Configure Angular Environment

### 1.1 Review Environment Configuration

The Angular app uses environment-specific configuration files:

```bash
cd /mnt/c/projects/gitbox/API580Web

# View dev-gke environment
cat src/environments/environment.dev-gke.ts
```

**Expected Content:**
```typescript
export const environment = {
  production: true,
  apiBaseUrl: '/rbi-api',
  environmentName: 'dev-gke'
};
```

**Key Points:**
- `production: true` - Enables production optimizations
- `apiBaseUrl: '/rbi-api'` - Relative URL to REST API (same domain)
- Uses HTTPS automatically (inherits from page protocol)

### 1.2 Angular Configuration

The build configuration is defined in [angular.json](angular.json):

```json
{
  "configurations": {
    "dev-gke": {
      "baseHref": "/rbi-ui/",
      "outputHashing": "all",
      "fileReplacements": [
        {
          "replace": "src/environments/environment.ts",
          "with": "src/environments/environment.dev-gke.ts"
        }
      ]
    }
  }
}
```

---

## 📋 Step 2: Build Angular Application

### 2.1 Install Dependencies

```bash
cd /mnt/c/projects/gitbox/API580Web

# Install npm packages
npm install
```

### 2.2 Build for GKE

```bash
# Build with dev-gke configuration
npm run build -- --configuration=dev-gke
```

**What happens:**
- Angular CLI replaces `environment.ts` with `environment.dev-gke.ts`
- Sets base href to `/rbi-ui/`
- Enables production optimizations
- Generates hashed filenames for cache busting
- Output goes to `dist/ui-angular-rbi/`

### 2.3 Verify Build

```bash
# Check build output
ls -lh dist/ui-angular-rbi/

# Verify environment configuration
grep -r "dev-gke" dist/ui-angular-rbi/*.js

# Should see "dev-gke" in the output if correct environment was used
```

---

## 📋 Step 3: Build and Push Docker Image

### 3.1 Review Dockerfile

```bash
cat Dockerfile
```

The Dockerfile:
- Uses nginx:alpine base image
- Copies pre-built Angular app from `dist/ui-angular-rbi/`
- Copies custom nginx configuration
- Exposes port 80

### 3.2 Review Nginx Configuration

```bash
cat nginx.conf
```

**Key Configuration:**
- Serves static files from `/usr/share/nginx/html/`
- Context path: `/rbi-ui/`
- Redirects `/rbi-ui` → `/rbi-ui/` with trailing slash
- Angular routing fallback to `/index.html`
- Security headers configured
- Health check endpoint at `/health`

### 3.3 Configure Docker for GCR

```bash
# Configure Docker to authenticate with GCR
gcloud auth configure-docker gcr.io

# Verify authentication
gcloud auth list
```

### 3.4 Build Docker Image

```bash
cd /mnt/c/projects/gitbox/API580Web

# Build image with tag for GCR
docker build -t gcr.io/$PROJECT_ID/api580web:latest .

# Verify image was created
docker images | grep api580web
```

### 3.5 Push to Google Container Registry

```bash
# Push image to GCR
docker push gcr.io/$PROJECT_ID/api580web:latest

# Verify image in GCR
gcloud container images list --repository=gcr.io/$PROJECT_ID

# View image details
gcloud container images describe gcr.io/$PROJECT_ID/api580web:latest
```

---

## 📋 Step 4: Configure Helm Values for GKE

### 4.1 Review GKE Values

```bash
cat helm/values-gke.yaml
```

**Key Configurations:**

**Image:**
```yaml
image:
  repository: gcr.io/dev-rbi/api580web
  tag: latest
  pullPolicy: Always
```

**Resources:**
```yaml
resources:
  requests:
    cpu: 100m
    memory: 128Mi
  limits:
    cpu: 200m
    memory: 256Mi
```

**Ingress:**
```yaml
ingress:
  enabled: true
  includeRestApi: true  # Creates paths for both services
  className: "gce"
  annotations:
    kubernetes.io/ingress.global-static-ip-name: "rest-rbi-ip"
    networking.gke.io/managed-certificates: "rbi-ssl-cert-v2"
  hosts:
    - host: dev.gke.rbi.phoresoft.com
      paths:
        - path: /rbi-api      # Routes to rest-rbi service
          backend:
            service:
              name: rest-rbi
              port:
                number: 80
        - path: /rbi-ui       # Routes to ui-angular-rbi service
          pathType: Prefix
```

**Important Notes:**
- **Consolidated Ingress Strategy**: This chart creates a single ingress for both services
- `includeRestApi: true` - Adds `/rbi-api` path routing to rest-rbi service
- `includeRestApi: false` - Only creates `/rbi-ui` path (if deploying UI standalone)
- Creates BackendConfigs for both services
- Creates shared ManagedCertificate: `rbi-ssl-cert-v2`
- Uses same static IP as REST API (`rest-rbi-ip`)
- rest-rbi must be deployed with `ingress.enabled: false`

### 4.2 Verify Static IP Exists

```bash
# Check if static IP exists (created during rest-rbi deployment)
gcloud compute addresses list --global

# Should show "rest-rbi-ip" in RESERVED status
```

---

## 📋 Step 5: Deploy Using Helm

### 5.1 Verify rest-rbi is Deployed

**Important:** rest-rbi must be deployed first with `ingress.enabled: false`.

```bash
# Check rest-rbi service exists
kubectl get svc rest-rbi -n $NAMESPACE

# Should show ClusterIP service
```

### 5.2 Navigate to Helm Chart

```bash
cd /mnt/c/projects/gitbox/API580Web
```

### 5.3 Install Helm Chart

```bash
# Install ui-angular-rbi with GKE values
# This creates ingress for BOTH services (/rbi-api and /rbi-ui)
helm install ui-angular-rbi ./helm \
    -f helm/values-gke.yaml \
    --namespace $NAMESPACE

# Wait for deployment (takes 1-2 minutes)
```

**What gets created:**
- ✅ Deployment (ui-angular-rbi pods)
- ✅ Service (ui-angular-rbi ClusterIP)
- ✅ Ingress (with both `/rbi-api` and `/rbi-ui` paths)
- ✅ BackendConfig for ui-angular-rbi
- ✅ BackendConfig for rest-rbi
- ✅ ManagedCertificate (rbi-ssl-cert-v2)

### 5.3 Monitor Deployment

```bash
# Watch pods being created
kubectl get pods -n $NAMESPACE -l app.kubernetes.io/name=ui-angular-rbi --watch

# Check deployment status
kubectl get deployment ui-angular-rbi -n $NAMESPACE

# Check pod details
kubectl describe pod -l app.kubernetes.io/name=ui-angular-rbi -n $NAMESPACE

# View pod logs
kubectl logs -l app.kubernetes.io/name=ui-angular-rbi -n $NAMESPACE
```

**Expected Output:**
```
NAME                              READY   STATUS    RESTARTS   AGE
ui-angular-rbi-xxxxxxxxxx-xxxxx   1/1     Running   0          2m
```

---

## 📋 Step 6: Verify Ingress Configuration

### 6.1 Check Ingress Resource

```bash
# List ingress resources
kubectl get ingress -n $NAMESPACE

# Should see only ui-angular-rbi ingress (handles both services)
```

**Expected Output:**
```
NAME             CLASS   HOSTS                         ADDRESS          PORTS     AGE
ui-angular-rbi   gce     dev.gke.rbi.phoresoft.com    34.54.235.21     80, 443   2m
```

**Note:** Only one ingress resource exists (ui-angular-rbi) which routes to both services.

### 6.2 Verify Ingress Paths

```bash
# Check both paths are configured
kubectl get ingress ui-angular-rbi -n $NAMESPACE -o jsonpath='{range .spec.rules[*].http.paths[*]}{.path}{" -> "}{.backend.service.name}:{.backend.service.port.number}{"\n"}{end}'
```

**Expected Output:**
```
/rbi-api -> rest-rbi:80
/rbi-ui -> ui-angular-rbi:80
```

### 6.3 Check BackendConfigs

```bash
# List backend configurations
kubectl get backendconfig -n $NAMESPACE
```

**Expected Output:**
```
NAME                            AGE
rest-rbi-backend-config         2m
ui-angular-rbi-backend-config   2m
```

### 6.4 Check Managed Certificate

```bash
# Check certificate status
kubectl get managedcertificate -n $NAMESPACE

# View certificate details
kubectl describe managedcertificate rbi-ssl-cert-v2 -n $NAMESPACE
```

**Certificate Status:**
- `Provisioning` - Wait 10-60 minutes for Google to provision
- `Active` - Certificate ready, HTTPS working

**Key Verification Points:**
- ✅ Single ingress resource (ui-angular-rbi)
- ✅ Two paths configured: `/rbi-api` and `/rbi-ui`
- ✅ Two backend configs exist
- ✅ Shared managed certificate
- ✅ Same static IP used

### 6.5 Wait for Ingress to Be Ready

```bash
# Watch Ingress until ADDRESS is assigned (takes 5-10 minutes)
kubectl get ingress ui-angular-rbi -n $NAMESPACE --watch

# Monitor ingress events
kubectl describe ingress ui-angular-rbi -n $NAMESPACE | tail -20
```

The GCE Load Balancer will:
1. Create URL map with both paths
2. Configure path-based routing to both services
3. Provision SSL certificate (10-60 minutes)
4. Health check both backend services
5. Assign the static IP address

---

## 📋 Step 7: Access the Application

### 7.1 Get Application URL

```bash
# Get the Ingress IP
kubectl get ingress rest-rbi -n $NAMESPACE -o jsonpath='{.status.loadBalancer.ingress[0].ip}'
```

**Application URLs:**
- **Frontend (UI)**: https://dev.gke.rbi.phoresoft.com/rbi-ui/
- **Backend (API)**: https://dev.gke.rbi.phoresoft.com/rbi-api/

### 7.2 Test in Browser

1. **Open Browser**: Navigate to `https://dev.gke.rbi.phoresoft.com/rbi-ui/`

2. **Verify Loading**:
   - Page loads without errors
   - No mixed content warnings (all resources load via HTTPS)
   - Angular app initializes

3. **Check Browser Console** (F12):
   - Look for `Environment: dev-gke` log (if you added console.log)
   - No 404 errors for static assets
   - No CORS errors

4. **Test API Connectivity**:
   - Try logging in or accessing features that call the backend
   - API calls should go to `/rbi-api` (same domain, relative URL)

### 7.3 Test from Command Line

```bash
# Test frontend is accessible
curl -I https://dev.gke.rbi.phoresoft.com/rbi-ui/

# Should return 200 OK or 301/302 redirect

# Test backend is accessible
curl -I https://dev.gke.rbi.phoresoft.com/rbi-api/health

# Should return 200 OK
```

---

## 📋 Step 8: Verify Deployment

### 8.1 Check All Resources

```bash
# Check all UI resources
kubectl get all -n $NAMESPACE -l app.kubernetes.io/name=ui-angular-rbi

# Check service
kubectl get service ui-angular-rbi -n $NAMESPACE

# Check pod logs for errors
kubectl logs -l app.kubernetes.io/name=ui-angular-rbi -n $NAMESPACE --tail=50
```

### 8.2 Verify Nginx Configuration

```bash
# Get pod name
POD_NAME=$(kubectl get pods -n $NAMESPACE -l app.kubernetes.io/name=ui-angular-rbi -o jsonpath='{.items[0].metadata.name}')

# Check nginx config
kubectl exec -n $NAMESPACE $POD_NAME -- cat /etc/nginx/nginx.conf

# Test nginx configuration syntax
kubectl exec -n $NAMESPACE $POD_NAME -- nginx -t
```

### 8.3 Test Health Check

```bash
# Port forward to test locally
kubectl port-forward -n $NAMESPACE deployment/ui-angular-rbi 8080:80

# In another terminal, test health endpoint
curl http://localhost:8080/health
# Should return "healthy"

# Test UI
curl http://localhost:8080/rbi-ui/
# Should return HTML content
```

---

## 📋 Step 9: Update Deployment (When Needed)

### 9.1 Rebuild and Push New Image

```bash
cd /mnt/c/projects/gitbox/API580Web

# Make code changes...

# Rebuild Angular app
npm run build -- --configuration=dev-gke

# Rebuild Docker image
docker build -t gcr.io/$PROJECT_ID/api580web:latest .

# Push to GCR
docker push gcr.io/$PROJECT_ID/api580web:latest
```

### 9.2 Restart Deployment

```bash
# Option 1: Rolling restart (recommended)
kubectl rollout restart deployment/ui-angular-rbi -n $NAMESPACE

# Option 2: Delete pod (Kubernetes will recreate)
kubectl delete pod -l app.kubernetes.io/name=ui-angular-rbi -n $NAMESPACE

# Watch rollout status
kubectl rollout status deployment/ui-angular-rbi -n $NAMESPACE
```

### 9.3 Upgrade Helm Release

```bash
# If you changed Helm values
helm upgrade ui-angular-rbi ./helm \
    -f helm/values-gke.yaml \
    --namespace $NAMESPACE

# Check upgrade status
helm status ui-angular-rbi -n $NAMESPACE
```

---

## 📋 Step 10: Monitoring and Troubleshooting

### 10.1 View Logs

```bash
# Real-time logs
kubectl logs -l app.kubernetes.io/name=ui-angular-rbi -n $NAMESPACE --follow

# Last 100 lines
kubectl logs -l app.kubernetes.io/name=ui-angular-rbi -n $NAMESPACE --tail=100

# Previous pod (if crashed)
kubectl logs -l app.kubernetes.io/name=ui-angular-rbi -n $NAMESPACE --previous
```

### 10.2 Check Resource Usage

```bash
# Check pod resource usage
kubectl top pod -l app.kubernetes.io/name=ui-angular-rbi -n $NAMESPACE

# Check node usage
kubectl top nodes
```

### 10.3 Common Issues

#### **Issue 1: Pod Not Starting**

```bash
# Check pod events
kubectl describe pod -l app.kubernetes.io/name=ui-angular-rbi -n $NAMESPACE

# Common causes:
# - Image pull error: Check GCR permissions
# - Insufficient resources: Increase cluster capacity
# - Config error: Check values-gke.yaml
```

#### **Issue 2: 404 Errors for Static Files**

```bash
# Check if build output is correct
ls -la dist/ui-angular-rbi/

# Verify files are in Docker image
kubectl exec -n $NAMESPACE $POD_NAME -- ls -la /usr/share/nginx/html/

# Check nginx config
kubectl exec -n $NAMESPACE $POD_NAME -- cat /etc/nginx/nginx.conf
```

#### **Issue 3: Mixed Content Errors (HTTP resources on HTTPS page)**

```bash
# Check nginx logs for errors
kubectl logs -l app.kubernetes.io/name=ui-angular-rbi -n $NAMESPACE | grep -i error

# Verify nginx config has correct try_files
kubectl exec -n $NAMESPACE $POD_NAME -- grep -A 5 "location /rbi-ui" /etc/nginx/nginx.conf
```

**Solution:** Ensure nginx.conf uses:
```nginx
location /rbi-ui/ {
    alias /usr/share/nginx/html/;
    try_files $uri /index.html;
}
```

#### **Issue 4: API Calls Failing (CORS or 404)**

```bash
# Check if backend is running
kubectl get pods -n $NAMESPACE -l app.kubernetes.io/name=rest-rbi

# Test API endpoint
curl https://dev.gke.rbi.phoresoft.com/rbi-api/health

# Check Ingress routing
kubectl describe ingress rest-rbi -n $NAMESPACE
```

**Solution:** Verify:
- Backend is deployed and running
- Ingress paths are correct (`/rbi-api` and `/rbi-ui`)
- Environment variable uses relative path: `apiBaseUrl: '/rbi-api'`

#### **Issue 5: Ingress Shows <pending>**

```bash
# Wait 5-10 minutes for GCE provisioning
kubectl get ingress ui-angular-rbi -n $NAMESPACE --watch

# Check Ingress events
kubectl describe ingress ui-angular-rbi -n $NAMESPACE

# Verify static IP exists
gcloud compute addresses describe rest-rbi-ip --global
```

### 10.4 Debug Inside Pod

```bash
# Get shell in pod
kubectl exec -it -n $NAMESPACE $POD_NAME -- /bin/sh

# Inside pod:
ls -la /usr/share/nginx/html/
cat /etc/nginx/nginx.conf
nginx -t
curl localhost:80/health
exit
```

---

## 📋 Step 11: Scaling and Performance

### 11.1 Scale Replicas

```bash
# Scale to 3 replicas
kubectl scale deployment ui-angular-rbi -n $NAMESPACE --replicas=3

# Verify scaling
kubectl get pods -n $NAMESPACE -l app.kubernetes.io/name=ui-angular-rbi
```

### 11.2 Configure Autoscaling

Update `helm/values-gke.yaml`:
```yaml
autoscaling:
  enabled: true
  minReplicas: 2
  maxReplicas: 5
  targetCPUUtilizationPercentage: 80
```

Then upgrade:
```bash
helm upgrade ui-angular-rbi ./helm \
    -f helm/values-gke.yaml \
    --namespace $NAMESPACE
```

### 11.3 Monitor Performance

```bash
# Check HPA status
kubectl get hpa -n $NAMESPACE

# View detailed metrics
kubectl describe hpa ui-angular-rbi -n $NAMESPACE
```

---

## 📋 Step 12: Clean Up

### 12.1 Uninstall Helm Release

```bash
# Uninstall the Helm chart
helm uninstall ui-angular-rbi -n $NAMESPACE

# Verify removal
kubectl get all -n $NAMESPACE -l app.kubernetes.io/name=ui-angular-rbi
```

### 12.2 Delete Ingress (if needed)

```bash
# Delete Ingress resource
kubectl delete ingress ui-angular-rbi -n $NAMESPACE

# Note: This won't affect the rest-rbi Ingress
```

### 12.3 Delete Docker Image from GCR

```bash
# List images
gcloud container images list --repository=gcr.io/$PROJECT_ID

# Delete specific image
gcloud container images delete gcr.io/$PROJECT_ID/api580web:latest --quiet

# Or delete all versions
gcloud container images delete gcr.io/$PROJECT_ID/api580web --quiet
```

---

## 📚 Useful Commands Reference

```bash
# View all frontend resources
kubectl get all -n $NAMESPACE -l app.kubernetes.io/name=ui-angular-rbi

# Check deployment status
kubectl rollout status deployment/ui-angular-rbi -n $NAMESPACE

# View logs
kubectl logs -l app.kubernetes.io/name=ui-angular-rbi -n $NAMESPACE --tail=50

# Restart deployment
kubectl rollout restart deployment/ui-angular-rbi -n $NAMESPACE

# Check Helm release
helm list -n $NAMESPACE
helm status ui-angular-rbi -n $NAMESPACE

# Check Ingress
kubectl get ingress -n $NAMESPACE
kubectl describe ingress ui-angular-rbi -n $NAMESPACE

# Port forward for testing
kubectl port-forward -n $NAMESPACE deployment/ui-angular-rbi 8080:80

# Scale deployment
kubectl scale deployment ui-angular-rbi -n $NAMESPACE --replicas=2

# Update image
kubectl set image deployment/ui-angular-rbi -n $NAMESPACE \
  ui-angular-rbi=gcr.io/$PROJECT_ID/api580web:v2

# Get shell in pod
kubectl exec -it -n $NAMESPACE deployment/ui-angular-rbi -- /bin/sh
```

---

## 🎉 Success Criteria

You've successfully deployed API580Web when:

✅ Pod is in "Running" status  
✅ Service is created and accessible  
✅ Ingress shows same IP as rest-rbi  
✅ Can access UI at https://dev.gke.rbi.phoresoft.com/rbi-ui/  
✅ No mixed content errors in browser console  
✅ Angular app loads and initializes properly  
✅ API calls work (relative URLs to /rbi-api)  
✅ Static assets load correctly (JS, CSS, images)  
✅ Angular routing works (refresh on any route doesn't 404)  
✅ Health check endpoint responds at /health  

---

## 📞 Related Documentation

- **GKE Setup**: [app-rbi/README-GKE.md](../API580Server/app-rbi/README-GKE.md) - Initial cluster setup
- **Backend API**: [rest-rbi/README-GKE.md](../API580Server/rest-rbi/README-GKE.md) - REST API deployment
- **Angular Configuration**: [angular.json](angular.json) - Build configurations
- **Nginx Configuration**: [nginx.conf](nginx.conf) - Web server settings
- **Helm Chart**: [helm/](helm/) - Kubernetes deployment manifests

### Troubleshooting Resources
- [GKE Documentation](https://cloud.google.com/kubernetes-engine/docs)
- [Ingress Documentation](https://cloud.google.com/kubernetes-engine/docs/concepts/ingress)
- [kubectl Cheat Sheet](https://kubernetes.io/docs/reference/kubectl/cheatsheet/)

---

## 🔐 Important Notes

⚠️ **Image Tag**: Using `:latest` is convenient for development but not recommended for production. Use semantic versioning (e.g., `:v1.0.0`)  
⚠️ **Resource Limits**: Adjust CPU/memory based on actual usage patterns  
⚠️ **Autoscaling**: Monitor costs when enabling HPA  
⚠️ **Environment Variables**: Keep sensitive data in Kubernetes Secrets, not ConfigMaps  
⚠️ **CORS**: Backend must allow requests from the frontend domain  

---

## 💰 Cost Optimization

**Estimated Monthly Cost** (GKE Autopilot):
- **UI Pod (1 replica)**: ~$1-2/month
  - 100m CPU × $0.04/vCPU/hour × 730 hours
  - 128MB RAM × $0.004/GB/hour × 730 hours
- **Ingress (shared)**: No additional cost (shared with rest-rbi)
- **GCR Storage**: ~$0.02/GB/month for Docker images

**Total for UI**: ~$1-2/month (minimal additional cost)

**Savings Tips:**
- Share Ingress with backend (already configured)
- Use `:latest` tag to avoid storing multiple image versions
- Scale to 0 replicas when not in use (dev/test environments)
- Delete unused images from GCR regularly

---

**Deployment Time**: ~15 minutes  
**Prerequisites Time**: ~5 minutes (if cluster already exists)  
**Total Time**: ~20 minutes

**Good luck with your deployment! 🚀**

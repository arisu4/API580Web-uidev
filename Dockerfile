# Simplified Dockerfile for Angular application
# Build the Angular app locally first: npm run build
# This will create the dist/ui-angular-rbi folder

FROM nginx:alpine

# Copy the pre-built Angular application
COPY dist/ui-angular-rbi /usr/share/nginx/html

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]

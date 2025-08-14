#!/bin/bash

# FitConnect App Deployment Script

echo "Building the app..."
npm run build

if [ $? -eq 0 ]; then
    echo "Build successful!"
    echo ""
    echo "Deployment Options:"
    echo "==================="
    echo ""
    echo "1. Vercel:"
    echo "   - Install Vercel CLI: npm install -g vercel"
    echo "   - Login to Vercel: vercel login"
    echo "   - Deploy the app: npm run deploy"
    echo ""
    echo "2. Netlify:"
    echo "   - Install Netlify CLI: npm install -g netlify-cli"
    echo "   - Login to Netlify: netlify login"
    echo "   - Deploy the app: netlify deploy --prod"
    echo ""
    echo "3. GitHub Pages:"
    echo "   - The project includes a GitHub Actions workflow"
    echo "   - Push to main branch and enable GitHub Pages in repo settings"
    echo ""
    echo "4. Manual Deployment:"
    echo "   - Upload the contents of the 'dist' folder to any static hosting service"
else
    echo "Build failed. Please check the errors above."
    exit 1
fi
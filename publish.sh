#!/bin/bash
# Gridify — one-command publish to GitHub Pages
# Usage: bash publish.sh YOUR_GITHUB_USERNAME

set -e

USERNAME=$1
REPO="gridify"

if [ -z "$USERNAME" ]; then
  echo "Usage: bash publish.sh YOUR_GITHUB_USERNAME"
  exit 1
fi

echo "📦 Installing dependencies..."
npm install

echo "🔧 Adding gh-pages..."
npm install --save-dev gh-pages

echo "📝 Updating package.json with homepage + deploy scripts..."
node -e "
const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.homepage = 'https://${USERNAME}.github.io/${REPO}';
pkg.scripts.predeploy = 'npm run build';
pkg.scripts.deploy = 'gh-pages -d dist';
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
console.log('package.json updated');
"

echo "🚀 Building and deploying to GitHub Pages..."
npm run deploy

echo ""
echo "✅ Done! Your app is live at:"
echo "   https://${USERNAME}.github.io/${REPO}"
echo ""
echo "⚠️  Make sure your GitHub repo is already created at:"
echo "   https://github.com/${USERNAME}/${REPO}"

# Deploy Memory Card Game to Vercel

## Prerequisites
- A GitHub account
- A Vercel account (free at vercel.com)

## Method 1: Deploy via Vercel Dashboard (Recommended)

### Step 1: Push to GitHub
1. Create a new repository on GitHub
2. Initialize git in your project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Memory card game"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/memory-card-game.git
   git push -u origin main
   ```

### Step 2: Deploy on Vercel
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "New Project"
3. Import your GitHub repository
4. Vercel will automatically detect it's a static site
5. Click "Deploy"
6. Your app will be live at `https://your-project-name.vercel.app`

## Method 2: Deploy via Vercel CLI

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Deploy
```bash
# In your project directory
vercel

# Follow the prompts:
# - Set up and deploy? Y
# - Which scope? (your account)
# - Link to existing project? N
# - Project name? memory-card-game
# - Directory? ./
# - Override settings? N
```

### Step 3: Production Deploy
```bash
vercel --prod
```

## File Structure
Your project should have:
```
Memory_card_game/
├── index.html
├── script.js
├── styles.css
├── package.json
├── vercel.json
└── README.md
```

## Custom Domain (Optional)
1. In Vercel dashboard, go to your project
2. Click "Settings" → "Domains"
3. Add your custom domain
4. Update DNS records as instructed

## Environment Variables
No environment variables needed for this static site.

## Build Settings
- Framework Preset: Other
- Build Command: (leave empty)
- Output Directory: ./
- Install Command: (leave empty)

## Troubleshooting
- If deployment fails, check that all files are committed to git
- Ensure index.html is in the root directory
- Check Vercel logs for any errors

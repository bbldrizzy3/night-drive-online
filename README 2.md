# Night Drive Online

Original multiplayer night-driving survival game. Stay on the road, call the turns,
crank the shutter when something's at your window, and outrun the monster for 7 miles.
Players who enter the same lobby code share the same road and see each other live.

## Run locally
    npm install
    npm start        # http://localhost:3000

## Put it on GitHub
    git init
    git add .
    git commit -m "Night Drive Online"
    git branch -M main
    git remote add origin https://github.com/YOUR-USER/night-drive-online.git
    git push -u origin main

## Deploy on Render
1. Go to https://render.com -> New -> **Web Service** -> connect your GitHub repo.
   (Or New -> Blueprint, which reads `render.yaml` automatically.)
2. Settings: Runtime **Node**, Build `npm install`, Start `npm start`.
3. Deploy. Share your `https://<name>.onrender.com` link; friends enter the same lobby code.

Notes: Render's free plan sleeps after ~15 min idle (first load takes ~30s to wake) and
loses room state on restart. WebSockets work over the same URL (`/ws`). Max 8 players per lobby.

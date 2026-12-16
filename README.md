# Pulse

Pulse is a personal fitness and everyday health tracker. It gives you one calm place to log movement, hydration, sleep, steps, and weight, then see how your habits are adding up.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`; preview it with `npm run preview`.

## Deploy to Vercel

1. Push this project to a Git repository and import it in Vercel.
2. Keep the framework preset as **Vite**. Vercel detects the build command (`npm run build`) and output directory (`dist`) from the project.
3. Deploy. No environment variables are required.

The included `vercel.json` sends app routes to the Vite entry point. Tracker entries are saved in the current browser using local storage; they are not synced between devices.

## Product roadmap

1. **Everyday essentials (current):** A daily overview, activity logging, hydration and wellness check-ins, goals, and an at-a-glance weekly trend. Save data in the browser so tracking works immediately.
2. **Personal routines:** Let people customize targets, build reusable workout templates, and review longer-term trends.
3. **Accounts and privacy:** Add opt-in sign-in, encrypted cloud sync, data export, and account deletion before storing data on a server.
4. **Connected health:** Explore Apple Health / Google Health Connect imports and wearable integrations, with clear source labels and user-controlled permissions.
5. **Coaching, thoughtfully:** Offer optional, non-medical insights and accessible plans. Keep health advice transparent, avoid diagnosis, and let people control notifications.

Pulse is a wellness journaling tool, not a medical device or a substitute for professional care.

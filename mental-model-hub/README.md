# Mental Model Hub

Think clearly. Decide better. — powered by **GPT-OSS 120B via NVIDIA**.

## Setup

```bash
npm install
# Set your key:
echo "NVIDIA_API_KEY=your_key" > .env.local
npm run dev
```

Open http://localhost:3000

## Deploy to Vercel

1. Push to GitHub  
2. Import at vercel.com/new  
3. Add `NVIDIA_API_KEY` in Environment Variables  
4. Deploy

## Project structure

```
app/
  page.tsx                  # Homepage
  model/[id]/page.tsx       # Model detail
  progress/page.tsx         # Progress tracker
  saved/page.tsx            # Favorites
  ai-explain/page.tsx       # AI explain page
  api/ai-explain/route.ts   # NVIDIA API — streaming endpoint
components/
  AIExplainBox.tsx          # Streaming AI UI
  ModelCard.tsx
  ModelDiagram.tsx
  Navbar.tsx
  ProgressBanner.tsx
lib/
  models.ts                 # All 12 models + types
  useProgress.ts            # localStorage hook
```

## Adding models

Add entries to `lib/models.ts` — everything picks them up automatically.

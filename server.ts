import express from "express";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import path from "path";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  // Mock data for dashboard
  app.get("/api/dashboard", (req, res) => {
    res.json({
      gciProtected: 2847392,
      revenueLeakage: 127450,
      aiRescued: 1924501,
      conversionRate: 34.2,
      leads: [
        { id: 1, name: "Sebastian Vasseur", asset: "Penthouse", sentiment: "HOT", score: 92, time: "2m ago", location: "Yorkville" },
        { id: 2, name: "Elena Rodriguez", asset: "Detached", sentiment: "WARM", score: 88, time: "14m ago", location: "Forest Hill" },
        { id: 3, name: "Marcus Tan", asset: "Commercial", sentiment: "NEUTRAL", score: 65, time: "45m ago", location: "The Annex" },
        { id: 4, name: "Sarah Jenkins", asset: "Condo", sentiment: "COLD", score: 42, time: "1h ago", location: "Rosedale" },
      ]
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ARGUS Server running on http://localhost:${PORT}`);
  });
}

startServer();

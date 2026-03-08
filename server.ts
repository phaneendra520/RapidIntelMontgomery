import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { dataService } from "./src/services/dataService.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Mock data for Montgomery Open Data (simplified for demo)
  app.get("/api/mock/vacant-properties", (req, res) => {
    res.json([
      { id: 1, address: "231 Oak Street", status: "Vacant", crime_proximity: "High", online_mentions: 2, lat: 32.3668, lng: -86.3000 },
      { id: 2, address: "455 Pine Ave", status: "Abandoned", crime_proximity: "Medium", online_mentions: 0, lat: 32.3700, lng: -86.3100 },
      { id: 3, address: "120 Madison Ave", status: "Vacant", crime_proximity: "Low", online_mentions: 5, lat: 32.3750, lng: -86.2950 },
    ]);
  });

  // Real data endpoints using data service
  app.get("/api/data/911-calls", async (req, res) => {
    try {
      const data = await dataService.get911Calls();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch 911 calls" });
    }
  });

  app.get("/api/data/311-requests", async (req, res) => {
    try {
      const data = await dataService.get311ServiceRequests();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch 311 requests" });
    }
  });

  app.get("/api/data/flood-hazards", async (req, res) => {
    try {
      const data = await dataService.getFloodHazardAreas();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch flood hazards" });
    }
  });

  app.get("/api/data/visitor-origin", async (req, res) => {
    try {
      const data = await dataService.getVisitorOrigin();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch visitor origin" });
    }
  });

  app.get("/api/data/fema-flood", async (req, res) => {
    try {
      const data = await dataService.getFEMAFloodHazard();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch FEMA flood data" });
    }
  });

  app.get("/api/data/vacant-properties", async (req, res) => {
    try {
      const data = await dataService.getVacantProperties();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vacant properties" });
    }
  });

  app.get("/api/data/crime-mapping", async (req, res) => {
    try {
      const data = await dataService.getCrimeData();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch crime data" });
    }
  });

  app.get("/api/data/weather-alerts", async (req, res) => {
    try {
      const data = await dataService.getWeatherAlerts();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch weather alerts" });
    }
  });

  app.get("/api/data/flood-zones", async (req, res) => {
    try {
      const data = await dataService.getFloodZones();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch flood zones" });
    }
  });

  app.get("/api/data/police-facilities-domains", async (req, res) => {
    try {
      const data = await dataService.getPoliceFacilitiesDomains();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch police facilities domains" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();

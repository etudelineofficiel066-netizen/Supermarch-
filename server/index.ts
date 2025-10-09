import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { storage } from "./storage";
import { logDatabaseStats, databaseMonitor } from "./database-monitor";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  // Initialize default admin account and delivery system
  // Use setTimeout to retry initialization after database wakes up
  const initializeData = async () => {
    try {
      await storage.initializeDefaultAdmin();
      const { DeliveryService } = await import("./delivery");
      await DeliveryService.initializeDeliveryZones();
      await DeliveryService.initializeCarriers();
      console.log('✓ Initialization completed successfully');
    } catch (error: any) {
      if (error.code === 'XX000' && error.message?.includes('endpoint has been disabled')) {
        console.log('⏳ Database endpoint is waking up, will retry initialization in 5 seconds...');
        setTimeout(initializeData, 5000);
      } else {
        console.error('⚠️  Initialization error (non-critical, app will continue):', error.message);
      }
    }
  };
  
  // Start initialization without blocking app startup
  initializeData();
  
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, async () => {
    log(`serving on port ${port}`);
    
    // Afficher les statistiques de la base de données au démarrage
    try {
      await logDatabaseStats();
    } catch (error: any) {
      if (error.code === 'XX000' && error.message?.includes('endpoint has been disabled')) {
        console.log('⏳ Database stats will be available once endpoint wakes up');
      } else {
        console.error('Erreur lors du chargement des stats:', error.message);
      }
    }
    
    // Optimiser la base de données périodiquement (toutes les heures)
    setInterval(async () => {
      try {
        await databaseMonitor.optimizeDatabase();
        await logDatabaseStats();
      } catch (error) {
        console.error('Erreur lors de l\'optimisation périodique:', error);
      }
    }, 60 * 60 * 1000); // 1 heure
  });
})();

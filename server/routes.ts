import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAssessmentSchema, insertAssessmentResultSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Assessment routes
  app.get("/api/assessments", async (_req, res) => {
    const assessments = await storage.getAssessments();
    res.json(assessments);
  });

  app.get("/api/assessments/:id", async (req, res) => {
    const assessment = await storage.getAssessment(Number(req.params.id));
    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found" });
    }
    res.json(assessment);
  });

  app.post("/api/assessments", async (req, res) => {
    try {
      const data = insertAssessmentSchema.parse(req.body);
      const assessment = await storage.createAssessment(data);
      res.status(201).json(assessment);
    } catch (error) {
      res.status(400).json({ message: "Invalid assessment data" });
    }
  });

  // Assessment Results routes
  app.get("/api/assessments/:id/results", async (req, res) => {
    const results = await storage.getAssessmentResults(Number(req.params.id));
    res.json(results);
  });

  app.post("/api/assessments/:id/results", async (req, res) => {
    try {
      const data = insertAssessmentResultSchema.parse({
        ...req.body,
        assessmentId: Number(req.params.id)
      });
      const result = await storage.createAssessmentResult(data);
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ message: "Invalid result data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
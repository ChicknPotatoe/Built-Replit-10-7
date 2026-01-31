import { Router, type Request, type Response, type NextFunction } from "express";
import { AdminAuthService } from "../adminAuth";
import { storage } from "../storage";
import { ErrorHandler } from "../errorHandler";
import { RegressionTestService } from "../regressionTestService";

const adminRouter = Router();

// Dedicated Admin Middleware Chain
const requireAdminAuth = async (req: Request, res: Response, next: NextFunction) => {
  const sessionId = req.cookies.adminSession;
  if (!sessionId) {
    return res.status(401).json({ error: "Admin authentication required" });
  }

  try {
    const admin = await AdminAuthService.validateSession(sessionId);
    if (!admin) {
      res.clearCookie('adminSession');
      return res.status(401).json({ error: "Invalid or expired session" });
    }
    req.adminUser = admin;
    req.adminSession = sessionId;
    next();
  } catch (error) {
    ErrorHandler.handle(res, error, "Admin authentication");
  }
};

const requireSuperAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.adminUser?.role !== 'super_admin') {
    return res.status(403).json({ error: "Super admin access required" });
  }
  next();
};

// Admin Routes
adminRouter.use(requireAdminAuth);

adminRouter.get("/dashboard", async (req, res) => {
  try {
    const stats = await storage.getAdminStats();
    res.json(stats);
  } catch (error) {
    ErrorHandler.handle(res, error, "Fetch admin stats");
  }
});

adminRouter.post("/regression-test", async (req, res) => {
  try {
    const { testId } = req.body;
    const result = await RegressionTestService.runTest(testId);
    res.json(result);
  } catch (error) {
    ErrorHandler.handle(res, error, "Admin regression test");
  }
});

adminRouter.get("/users", requireSuperAdmin, async (req, res) => {
  try {
    const users = await storage.getUsers();
    res.json(users);
  } catch (error) {
    ErrorHandler.handle(res, error, "Fetch users");
  }
});

export default adminRouter;

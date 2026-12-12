import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  getAdminDashboard,
  deleteAnyNote,
  deleteUser
} from "../controllers/adminController.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getAdminDashboard);
router.delete('/notes/:id', deleteAnyNote);
router.delete('/users/:id', protect, adminOnly, deleteUser)

export default router;
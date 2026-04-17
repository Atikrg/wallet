import express from "express";
const router = express.Router();

import { getBalance } from "../controllers/wallet.controller";

// 💰 Get wallet balance
router.get("/balance", getBalance);

export default router;
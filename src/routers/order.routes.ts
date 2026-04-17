import express from "express";
const router = express.Router();

import {
  createOrder,
  getOrder,
} from "../controllers/order.controller";

router.post("/", createOrder);

// 📄 Get order details
router.get("/:order_id", getOrder);

export default router;
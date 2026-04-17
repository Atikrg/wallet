import type { Request, Response } from "express";
import pool from "../../configs/database.config";
import axios from "axios";

export const createOrder = async (req: Request, res: Response) => {
    const client_id = req.headers["client-id"];
    const { amount } = req.body;

    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        // Lock client row
        const [rows]: any = await conn.query(
            "SELECT balance FROM clients WHERE id = ? FOR UPDATE",
            [client_id]
        );

        if (rows.length === 0) throw new Error("Client not found");

        if (rows[0].balance < amount) {
            throw new Error("Insufficient balance");
        }

        // Deduct balance
        await conn.query(
            "UPDATE clients SET balance = balance - ? WHERE id = ?",
            [amount, client_id]
        );

        // Ledger entry
        await conn.query(
            "INSERT INTO ledger (client_id, amount) VALUES (?, ?)",
            [client_id, -amount]
        );

        // Create order (pending first)
        const [orderResult]: any = await conn.query(
            "INSERT INTO orders (client_id, amount) VALUES (?, ?)",
            [client_id, amount]
        );

        const orderId = orderResult.insertId;

        // Call external API
        const response = await axios.post(
            "https://jsonplaceholder.typicode.com/posts",
            {
                userId: client_id,
                title: orderId,
            }
        );

        const fulfillment_id = response.data.id;

        // Update order
        await conn.query(
            "UPDATE orders SET status = 'fulfilled', fulfillment_id = ? WHERE id = ?",
            [fulfillment_id, orderId]
        );

        await conn.commit();

        res.json({
            success: true,
            order_id: orderId,
            fulfillment_id,
        });
    } catch (err: any) {
        await conn.rollback();

        res.status(400).json({
            success: false,
            message: err.message,
        });
    } finally {
        conn.release();
    }
};

export const getOrder = async (req: Request, res: Response) => {
  const client_id = req.headers["client-id"] as string;
  const { order_id } = req.params;

  try {
    // basic validation
    if (!client_id) {
      return res.status(400).json({ error: "client-id header missing" });
    }

    const [rows]: any = await pool.query(
      `SELECT id, client_id, amount, status, fulfillment_id, created_at
       FROM orders
       WHERE id = ? AND client_id = ?`,
      [order_id, client_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        error: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order: rows[0],
    });
  } catch (err: any) {
    console.error("Get Order Error:", err);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
};
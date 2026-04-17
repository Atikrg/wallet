import type {Request, Response} from "express";
import pool from "../../configs/database.config";
export const getBalance = async (req: Request, res: Response) => {
  const client_id = req.headers["client-id"];

  try {
    const [rows]: any = await pool.query(
      "SELECT balance FROM clients WHERE id = ?",
      [client_id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Client not found" });
    }

    res.json({ balance: rows[0].balance });
  } catch (err:any) {
    res.status(500).json({ message: err.message });
  }
};
import type { Request, Response } from "express";
import { ensureClientExists, updateBalance } from "../services/admin.services";
import pool from "../../configs/database.config";



// admin credits the amount to the client's wallet
export const adminCreditController = async (request: Request, response: Response) => {
    try {
        const { client_id, amount } = request.body;

        if (!client_id || !amount) {
            return response.status(400).json({ success: "fail", message: "client_id and amount are required" });
        }
        await ensureClientExists(client_id);
        await updateBalance(client_id, amount);


        return response.status(200).json({
            success: "success",
            message: `Amount ${amount} credited to client ${client_id}'s wallet`
        });

    } catch (error) {
        return response.status(500).json({ success: "fail", message: "Internal Server Error" });
    }

}

export const adminDebitController = async (request: Request, res: Response) => {
    const { client_id, amount } = request.body;

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        // Lock row
        const [rows]: any = await conn.query(
            "SELECT balance FROM clients WHERE id = ? FOR UPDATE",
            [client_id]
        );

        if (rows.length === 0) {
            throw new Error("Client not found");
        }

        const balance = rows[0].balance;

        if (balance < amount) {
            throw new Error("Insufficient balance");
        }

        // Deduct balance
        await conn.query(
            "UPDATE clients SET balance = balance - ? WHERE id = ?",
            [amount, client_id]
        );

        // Ledger entry (negative = debit)
        await conn.query(
            "INSERT INTO ledger (client_id, amount) VALUES (?, ?)",
            [client_id, -amount]
        );

        await conn.commit();

        res.json({ success: true, message: "Wallet debited" });
    } catch (error: any) {
        await conn.rollback();
        res.status(400).json({ success: false, message: error.message });
    } finally {
        conn.release();
    }
};
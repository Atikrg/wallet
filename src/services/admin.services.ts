import pool from "../../configs/database.config";

export const getBalance = async (client_id: number): Promise<number> => {
    try {
        const [rows] = await pool.query("SELECT balance FROM clients WHERE id = ?", [client_id]);
        if (Array.isArray(rows) && rows.length > 0) {
            const balance = (rows[0] as { balance: number }).balance;
            return balance;
        }
        throw new Error("Client not found");
    } catch (error) {
        console.error("Error fetching balance:", error);
        throw error;
    }

}

export const ensureClientExists = async (client_id: number): Promise<void> => {
    try {
        const [rows] = await pool.query("SELECT id FROM clients WHERE id = ?", [client_id]);
        if (Array.isArray(rows) && rows.length === 0) {
            throw new Error("Client not found");
        }
    } catch (error) {
        throw error;
    }
}



export const updateBalance = async (client_id: number, amount: number): Promise<void> => {
    try {
        await pool.query("UPDATE clients SET balance = balance + ? WHERE id = ?", [amount, client_id]);
    } catch (error) {
        console.error("Error updating balance:", error);
        throw error;
    }
}


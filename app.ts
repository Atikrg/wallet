import express from "express";
import adminRoutes from "./src/routers/admin.routes";
import walletRoutes from "./src/routers/wallet.routes";
import orderRoutes from "./src/routers/order.routes";

const app = express();

app.use(express.json());

// route prefixes
app.use("/admin", adminRoutes);
app.use("/wallet", walletRoutes);
app.use("/orders", orderRoutes);

export default app;

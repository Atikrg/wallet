import express from 'express';
import app from './app';
import type { Request, Response } from 'express';
import "./configs/database.config";

app.get('/', (request: Request, res: Response) => {
    res.send('Hello, World!');
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

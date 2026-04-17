import express from 'express';

const router = express.Router();
import { adminCreditController, adminDebitController } from '../controllers/admin.controller';

// admin wallet credit
router.post('/wallet/credit',adminCreditController);


// admin wallet debit
router.post('/wallet/debit',adminDebitController );

export default router;
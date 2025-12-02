import express from 'express';

import messageController from '../controllers/messageController.js';

const router = express.Router();

router.post('/schedule',messageController.scheduleMessageHandler);

export default router;
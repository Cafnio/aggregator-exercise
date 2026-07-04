import { Router, Request, Response } from 'express';
import { CampaignsController } from '../controllers/campaignsController.js';
import { GoogleProvider } from '../services/googleProvider.js';
import { MetaProvider } from '../services/metaProvider.js';

const router = Router();
const campaignsController = new CampaignsController(
  new GoogleProvider(),
  new MetaProvider()
);

router.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'up',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

router.get('/campaigns', campaignsController.getCampaigns);
router.get('/campaigns/summary', campaignsController.getSummary);

export default router;

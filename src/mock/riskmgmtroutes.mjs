// inspectionroutes.mjs

import { Router } from 'express';

const router = Router();

import { DEMO_RISK_HISTORY } from './data/riskhistorydata.mjs';
import { MOCK_ASSET_RISK_RANKS } from './data/assetdata.mjs';
import { DEMO_RISK_REPORT } from './data/riskreportdata.mjs';

router.get('/history/:assetId', (req, res) => {
	const assetId = req.params.assetId;
	
	console.log("Getting history data for assetId:" + assetId);
	res.json(DEMO_RISK_HISTORY);
});

router.get('/ranking', (req, res) => {
	console.log("Getting risk ranking data ...");
	res.json(MOCK_ASSET_RISK_RANKS);
});

router.get('/report', (req, res) => {
	console.log("Getting risk report data ...");
	res.json(DEMO_RISK_REPORT);
});


export default router;
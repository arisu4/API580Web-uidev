// Asset management routes

import { Router } from 'express';

const router = Router();

import { MOCK_FACILITIES } from './data/facilitydata.mjs';
import { MOCK_PROCESS_UNITS } from './data/processunitdata.mjs';
import { MOCK_PARTS } from './data/partsdata.mjs';

router.get('/facility', (req, res) => {
	res.json(MOCK_FACILITIES);
});

router.get('/process-unit', (req, res) => {
	res.json(MOCK_PROCESS_UNITS);
});

router.get('/asset', (req, res) => {
	res.json([]);
});


router.get('/part', (req, res) => {
	res.json(MOCK_PARTS);
});

export default router;
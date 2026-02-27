// facilityRoutes.mjs

import { Router } from 'express';

const router = Router();

//TODO
router.get('/industry-sectors', (req, res) => {
	res.json([
		{
			'id' : '',
			'name' : ''
		}
	]);
});

router.get('/installation-types', (req, res) => {
	res.json([]);
});

router.get('/part-types', (req, res) => {
	res.json([]);
});

router.get('/process-fluid-types', (req, res) => {
	res.json([]);
});

router.get('/insulation-types', (req, res) => {
	res.json([]);
});

export default router;
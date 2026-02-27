// inspectionroutes.mjs

import { Router } from 'express';

const router = Router();

import { MOCK_INSPECTION_DATA } from './data/inspectiondata.mjs';

router.get('/plan', (req, res) => {
	res.json(MOCK_INSPECTION_DATA);
});

router.get('/pending-tasks', (req, res) => {
	let filteredData = [];
	MOCK_INSPECTION_DATA.forEach(record => {
		if(record.status == 'Scheduled' || record.status == 'In Progress') {
			filteredData.push(record);
		}
	});
	res.json(filteredData);
});

router.get('/completed-tasks', (req, res) => {
	let filteredData = [];
	MOCK_INSPECTION_DATA.forEach(record => {
		if(record.status == 'Completed') {
			filteredData.push(record);
		}
	});
	res.json(filteredData);
});

//Get details of one inspection tasks
router.get('/:id', (req, res) => {
	let id = req.params.id;
	
	console.log("Looking for inspection item:" + id);

	let result = null;
	MOCK_INSPECTION_DATA.forEach(record => {
		if(record.id == id) {
			result = record;
		}
	});
	
	if(result) {
		res.json(result);		
	} else {
		return res.status(404).json({ error: 'Item not found.' });
	}
});

export default router;
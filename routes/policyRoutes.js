import express from 'express';

import policyController from '../controllers/policyController.js';

const router = express.Router();

// Search by username
router.get('/search', policyController.searchPolicyByUsername);

// Get aggregated policies
router.get('/aggregated', policyController.getAggregatedPolicies);

// Get all policies with pagination
router.get('/', policyController.getAllPolicies);


export default router;
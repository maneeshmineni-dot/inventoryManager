const express = require('express');
const router = express.Router();
const dbAdapter = require('../database/dbAdapter');
const { authenticateToken } = require('../middleware/auth');
const { generateScenarioAnalysis } = require('../services/geminiService');

// Simulate Scenario
router.post('/simulate', authenticateToken, async (req, res, next) => {
  try {
    const { product_id, scenario_type, parameters } = req.body;

    if (!product_id || !scenario_type) {
      return res.status(400).json({ error: 'product_id and scenario_type are required.' });
    }

    const product = await dbAdapter.products.findById(product_id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const aiAnalysis = await generateScenarioAnalysis({
      product,
      scenarioType: scenario_type,
      parameters: parameters || {}
    });

    const scenarioRecord = await dbAdapter.scenarios.create({
      title: aiAnalysis.scenario_title || `${scenario_type} Simulation`,
      product_id,
      scenario_type,
      parameters_json: parameters || {},
      ai_analysis_json: aiAnalysis
    });

    await dbAdapter.audit.create({
      user_id: req.user.id,
      user_name: req.user.name,
      action: 'SCENARIO_SIMULATED',
      entity_type: 'SCENARIO',
      entity_id: scenarioRecord.id,
      details_json: { scenario_type, product_sku: product.sku }
    });

    res.status(201).json({
      message: 'Scenario simulation completed successfully via Gemini API',
      scenario: scenarioRecord,
      analysis: aiAnalysis
    });
  } catch (err) {
    next(err);
  }
});

// List all scenarios
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const scenarios = await dbAdapter.scenarios.findAll();
    res.json({ scenarios });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

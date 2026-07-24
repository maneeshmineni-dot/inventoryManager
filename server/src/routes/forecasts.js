const express = require('express');
const router = express.Router();
const dbAdapter = require('../database/dbAdapter');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { generateDemandForecast } = require('../services/geminiService');

// Generate AI Demand Forecast
router.post('/generate', authenticateToken, async (req, res, next) => {
  try {
    const { product_id, warehouse, time_period_days = 30 } = req.body;

    if (!product_id) {
      return res.status(400).json({ error: 'product_id is required for demand forecast.' });
    }

    const product = await dbAdapter.products.findById(product_id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const movements = await dbAdapter.movements.findByProductId(product_id);

    // Call Gemini Service
    const aiResult = await generateDemandForecast({
      product,
      movements,
      timePeriodDays: parseInt(time_period_days),
      warehouse: warehouse || product.warehouse
    });

    // Save forecast to DB
    const forecastRecord = await dbAdapter.forecasts.create({
      product_id,
      warehouse: warehouse || product.warehouse,
      time_period_days: parseInt(time_period_days),
      forecasted_demand: aiResult.forecasted_demand,
      predicted_stockout_date: aiResult.predicted_stockout_date,
      risk_level: aiResult.risk_level,
      confidence_score: aiResult.confidence_score || 90.0,
      assumptions: aiResult.assumptions,
      recommendations: aiResult.recommendations,
      planner_questions: aiResult.planner_questions,
      status: 'generated'
    });

    // Save corresponding replenishment proposal
    let proposalRecord = null;
    if (aiResult.recommendations && aiResult.recommendations.suggested_quantity > 0) {
      proposalRecord = await dbAdapter.proposals.create({
        forecast_id: forecastRecord.id,
        product_id,
        suggested_quantity: aiResult.recommendations.suggested_quantity,
        recommended_order_date: aiResult.recommendations.recommended_order_date,
        status: 'pending',
        approver_notes: `AI Generated Proposal (${aiResult.recommendations.action})`
      });
    }

    // Log decision audit
    await dbAdapter.audit.create({
      user_id: req.user.id,
      user_name: req.user.name,
      action: 'AI_FORECAST_GENERATED',
      entity_type: 'FORECAST',
      entity_id: forecastRecord.id,
      details_json: {
        product_sku: product.sku,
        forecasted_demand: aiResult.forecasted_demand,
        risk_level: aiResult.risk_level
      }
    });

    res.status(201).json({
      message: 'Demand forecast & replenishment proposal generated successfully via Gemini API',
      forecast: forecastRecord,
      proposal: proposalRecord,
      ai_insights: aiResult
    });
  } catch (err) {
    next(err);
  }
});

// List all forecasts
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const forecasts = await dbAdapter.forecasts.findAll();
    res.json({ forecasts });
  } catch (err) {
    next(err);
  }
});

// Get single forecast
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const forecast = await dbAdapter.forecasts.findById(req.params.id);
    if (!forecast) {
      return res.status(404).json({ error: 'Forecast not found.' });
    }
    res.json({ forecast });
  } catch (err) {
    next(err);
  }
});

// Delete forecast
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    await dbAdapter.forecasts.delete(req.params.id);

    await dbAdapter.audit.create({
      user_id: req.user.id,
      user_name: req.user.name,
      action: 'FORECAST_DELETED',
      entity_type: 'FORECAST',
      entity_id: req.params.id
    });

    res.json({ message: 'Forecast deleted successfully' });
  } catch (err) {
    next(err);
  }
});

// Get proposals
router.get('/proposals/all', authenticateToken, async (req, res, next) => {
  try {
    const proposals = await dbAdapter.proposals.findAll();
    res.json({ proposals });
  } catch (err) {
    next(err);
  }
});

// Approve, edit, or reject replenishment proposal
router.post('/proposals/:id/decision', authenticateToken, async (req, res, next) => {
  try {
    const { status, notes, edited_quantity } = req.body;
    const proposalId = req.params.id;

    if (!['approved', 'edited', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status must be approved, edited, or rejected.' });
    }

    const updated = await dbAdapter.proposals.updateStatus(proposalId, status, notes || '');

    if (edited_quantity && status === 'edited') {
      await dbAdapter.proposals.updateStatus(proposalId, status, `Edited quantity to ${edited_quantity}. ${notes || ''}`);
    }

    await dbAdapter.audit.create({
      user_id: req.user.id,
      user_name: req.user.name,
      action: `PROPOSAL_${status.toUpperCase()}`,
      entity_type: 'REPLENISHMENT_PROPOSAL',
      entity_id: proposalId,
      details_json: { status, notes, approver: req.user.name }
    });

    res.json({ message: `Replenishment proposal ${status}`, proposal: updated });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

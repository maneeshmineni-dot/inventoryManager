const express = require('express');
const router = express.Router();
const dbAdapter = require('../database/dbAdapter');
const { authenticateToken } = require('../middleware/auth');
const { generateInventoryPositionSummary } = require('../services/geminiService');

router.get('/stats', authenticateToken, async (req, res, next) => {
  try {
    const products = await dbAdapter.products.findAll();
    const recentMovements = await dbAdapter.movements.findRecent(15);
    const proposals = await dbAdapter.proposals.findAll();

    const lowStock = products.filter(p => p.current_stock <= p.min_stock);
    const reorderNeeded = products.filter(p => p.current_stock <= p.reorder_point);
    const overstocked = products.filter(p => p.current_stock >= p.target_stock * 1.25);
    const healthy = products.filter(p => p.current_stock > p.reorder_point && p.current_stock < p.target_stock * 1.25);

    const totalValuation = products.reduce((acc, p) => acc + (p.current_stock * p.unit_cost), 0);
    const pendingProposals = proposals.filter(pr => pr.status === 'pending');

    const aiExecutiveSummary = await generateInventoryPositionSummary(products);

    res.json({
      summary: {
        total_skus: products.length,
        low_stock_count: lowStock.length,
        reorder_needed_count: reorderNeeded.length,
        overstocked_count: overstocked.length,
        healthy_count: healthy.length,
        total_valuation: Math.round(totalValuation * 100) / 100,
        pending_proposals_count: pendingProposals.length
      },
      low_stock_items: lowStock,
      recent_movements: recentMovements,
      pending_proposals: pendingProposals,
      ai_executive_summary: aiExecutiveSummary
    });
  } catch (err) {
    next(err);
  }
});

router.get('/audit', authenticateToken, async (req, res, next) => {
  try {
    const logs = await dbAdapter.audit.findAll(50);
    res.json({ audit_logs: logs });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

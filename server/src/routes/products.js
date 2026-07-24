const express = require('express');
const router = express.Router();
const dbAdapter = require('../database/dbAdapter');
const { authenticateToken } = require('../middleware/auth');

// Get all products
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    const { category, warehouse, search } = req.query;
    const products = await dbAdapter.products.findAll({ category, warehouse, search });

    // Enriched products with calculated indicators
    const enriched = products.map(p => {
      let status_badge = 'Healthy';
      if (p.current_stock <= p.min_stock) status_badge = 'Critical Low Stock';
      else if (p.current_stock <= p.reorder_point) status_badge = 'Reorder Triggered';
      else if (p.current_stock >= p.target_stock * 1.25) status_badge = 'Overstocked Risk';

      return {
        ...p,
        status_badge,
        total_valuation: Math.round(p.current_stock * p.unit_cost * 100) / 100
      };
    });

    res.json({ products: enriched });
  } catch (err) {
    next(err);
  }
});

// Get single product details
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const product = await dbAdapter.products.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    const movements = await dbAdapter.movements.findByProductId(product.id);
    res.json({ product, movements });
  } catch (err) {
    next(err);
  }
});

// Create product
router.post('/', authenticateToken, async (req, res, next) => {
  try {
    const {
      sku, name, category, supplier, unit_cost, unit_price,
      lead_time_days, warehouse, min_stock, reorder_point,
      target_stock, safety_stock, current_stock
    } = req.body;

    if (!sku || !name || !category || !supplier) {
      return res.status(400).json({ error: 'SKU, name, category, and supplier are required.' });
    }

    const newProduct = await dbAdapter.products.create({
      sku, name, category, supplier, unit_cost, unit_price,
      lead_time_days, warehouse, min_stock, reorder_point,
      target_stock, safety_stock, current_stock
    });

    await dbAdapter.audit.create({
      user_id: req.user.id,
      user_name: req.user.name,
      action: 'PRODUCT_CREATED',
      entity_type: 'PRODUCT',
      entity_id: newProduct.id,
      details_json: { sku: newProduct.sku, name: newProduct.name }
    });

    res.status(201).json({ message: 'Product created successfully', product: newProduct });
  } catch (err) {
    next(err);
  }
});

// Update product
router.put('/:id', authenticateToken, async (req, res, next) => {
  try {
    const updated = await dbAdapter.products.update(req.params.id, req.body);

    await dbAdapter.audit.create({
      user_id: req.user.id,
      user_name: req.user.name,
      action: 'PRODUCT_UPDATED',
      entity_type: 'PRODUCT',
      entity_id: req.params.id,
      details_json: req.body
    });

    res.json({ message: 'Product updated successfully', product: updated });
  } catch (err) {
    next(err);
  }
});

// Delete product
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    await dbAdapter.products.delete(req.params.id);

    await dbAdapter.audit.create({
      user_id: req.user.id,
      user_name: req.user.name,
      action: 'PRODUCT_DELETED',
      entity_type: 'PRODUCT',
      entity_id: req.params.id,
      details_json: { id: req.params.id }
    });

    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    next(err);
  }
});

// Get product movements
router.get('/:id/movements', authenticateToken, async (req, res, next) => {
  try {
    const movements = await dbAdapter.movements.findByProductId(req.params.id);
    res.json({ movements });
  } catch (err) {
    next(err);
  }
});

// Record new stock movement
router.post('/:id/movements', authenticateToken, async (req, res, next) => {
  try {
    const { type, quantity, date, promotion_active, seasonal_event, location } = req.body;
    const productId = req.params.id;

    const product = await dbAdapter.products.findById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found.' });

    const newMov = await dbAdapter.movements.create({
      product_id: productId,
      type,
      quantity,
      date,
      promotion_active,
      seasonal_event,
      location: location || product.warehouse
    });

    // Update stock level based on movement type
    let newStock = product.current_stock;
    if (type === 'sale') newStock = Math.max(0, newStock - parseInt(quantity));
    if (type === 'return' || type === 'restock') newStock += parseInt(quantity);

    await dbAdapter.products.update(productId, { current_stock: newStock });

    res.status(201).json({ message: 'Stock movement recorded', movement: newMov, updated_stock: newStock });
  } catch (err) {
    next(err);
  }
});

module.exports = router;

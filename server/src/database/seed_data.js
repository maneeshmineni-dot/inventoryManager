const dbAdapter = require('./dbAdapter');
const bcrypt = require('bcryptjs');

async function seedData() {
  console.log('🌱 Checking and seeding initial inventory data...');

  try {
    // Create default users if not present
    const existingPlanner = await dbAdapter.users.findByEmail('planner@inventory.com');
    if (!existingPlanner) {
      const salt = await bcrypt.genSalt(10);
      const password_hash = await bcrypt.hash('password123', salt);

      await dbAdapter.users.create({
        id: 'usr_planner_1',
        name: 'Sarah Connor (Inventory Manager)',
        email: 'planner@inventory.com',
        password_hash,
        role: 'planner',
        location: 'Central Fulfillment Center'
      });

      await dbAdapter.users.create({
        id: 'usr_approver_1',
        name: 'Marcus Vance (Supply Chain Director)',
        email: 'approver@inventory.com',
        password_hash,
        role: 'approver',
        location: 'Global Ops'
      });

      console.log('✅ Demo Users created (planner@inventory.com & approver@inventory.com / password123)');
    }

    // Check if products already exist
    const existingProducts = await dbAdapter.products.findAll();
    if (existingProducts.length > 0) {
      console.log(`ℹ️ Database already contains ${existingProducts.length} products. Skipping product seed.`);
      return;
    }

    // Demo Products
    const demoProducts = [
      {
        id: 'prod_xm5',
        sku: 'AUDIO-XM5-01',
        name: 'Sony WH-1000XM5 Wireless Headphones',
        category: 'Audio & Electronics',
        supplier: 'Sony Consumer Tech Ltd',
        unit_cost: 210.00,
        unit_price: 399.99,
        lead_time_days: 7,
        warehouse: 'Central Fulfillment Center',
        min_stock: 30,
        reorder_point: 50,
        target_stock: 180,
        safety_stock: 25,
        current_stock: 18, // LOW STOCK TRIGGER!
        status: 'active'
      },
      {
        id: 'prod_dell27',
        sku: 'DISP-DEL-27',
        name: 'Dell UltraSharp 27 4K USB-C Hub Monitor',
        category: 'Monitors & Displays',
        supplier: 'Dell Technologies',
        unit_cost: 380.00,
        unit_price: 599.99,
        lead_time_days: 12,
        warehouse: 'Central Fulfillment Center',
        min_stock: 15,
        reorder_point: 30,
        target_stock: 100,
        safety_stock: 10,
        current_stock: 28, // Near reorder point
        status: 'active'
      },
      {
        id: 'prod_mx3s',
        sku: 'PERIPH-MX3S',
        name: 'Logitech MX Master 3S Wireless Mouse',
        category: 'Computer Peripherals',
        supplier: 'Logitech Global',
        unit_cost: 55.00,
        unit_price: 99.99,
        lead_time_days: 5,
        warehouse: 'West Coast Logistics',
        min_stock: 40,
        reorder_point: 75,
        target_stock: 250,
        safety_stock: 30,
        current_stock: 195, // Healthy stock
        status: 'active'
      },
      {
        id: 'prod_mbp16',
        sku: 'LAPTOP-MBP16',
        name: 'Apple MacBook Pro 16 M3 Max (64GB)',
        category: 'Laptops & Computers',
        supplier: 'Apple Inc.',
        unit_cost: 2800.00,
        unit_price: 3499.00,
        lead_time_days: 14,
        warehouse: 'Central Fulfillment Center',
        min_stock: 5,
        reorder_point: 10,
        target_stock: 35,
        safety_stock: 5,
        current_stock: 42, // OVERSTOCKED RISK!
        status: 'active'
      },
      {
        id: 'prod_anker24k',
        sku: 'ACC-ANK-24K',
        name: 'Anker PowerBank 24,000mAh 140W Fast Charger',
        category: 'Mobile Accessories',
        supplier: 'Anker Innovations',
        unit_cost: 65.00,
        unit_price: 129.99,
        lead_time_days: 6,
        warehouse: 'East Coast Distribution',
        min_stock: 50,
        reorder_point: 90,
        target_stock: 300,
        safety_stock: 40,
        current_stock: 45, // BELOW MIN STOCK!
        status: 'active'
      },
      {
        id: 'prod_hmchair',
        sku: 'FURN-HM-09',
        name: 'Herman Miller Ergonomic Task Chair',
        category: 'Office Furniture',
        supplier: 'Herman Miller Direct',
        unit_cost: 750.00,
        unit_price: 1395.00,
        lead_time_days: 21,
        warehouse: 'Central Fulfillment Center',
        min_stock: 10,
        reorder_point: 20,
        target_stock: 60,
        safety_stock: 8,
        current_stock: 14,
        status: 'active'
      }
    ];

    for (const p of demoProducts) {
      await dbAdapter.products.create(p);
    }
    console.log(`✅ ${demoProducts.length} Demo Products seeded successfully.`);

    // Seed 30-day stock movements & sales history for each product
    const today = new Date();
    for (const prod of demoProducts) {
      // Create daily sales history over last 30 days
      for (let i = 30; i >= 1; i--) {
        const dateObj = new Date(today);
        dateObj.setDate(today.getDate() - i);
        const dateStr = dateObj.toISOString().split('T')[0];

        // Random daily sales volume based on product type
        let baseSale = Math.floor(Math.random() * 8) + 2;
        if (prod.id === 'prod_xm5') baseSale = Math.floor(Math.random() * 14) + 6; // fast moving
        if (prod.id === 'prod_mbp16') baseSale = Math.floor(Math.random() * 2) + 1; // high value slow
        if (prod.id === 'prod_anker24k') baseSale = Math.floor(Math.random() * 18) + 8; // high velocity surge

        const isPromo = i >= 10 && i <= 14 && (prod.id === 'prod_xm5' || prod.id === 'prod_anker24k');
        const quantity = isPromo ? baseSale * 2 : baseSale;

        await dbAdapter.movements.create({
          product_id: prod.id,
          type: 'sale',
          quantity: quantity,
          date: dateStr,
          promotion_active: isPromo,
          seasonal_event: isPromo ? 'Flash Mid-Month Sale' : 'None',
          location: prod.warehouse
        });
      }

      // Restock movement
      const restockDate = new Date(today);
      restockDate.setDate(today.getDate() - 25);
      await dbAdapter.movements.create({
        product_id: prod.id,
        type: 'restock',
        quantity: 100,
        date: restockDate.toISOString().split('T')[0],
        promotion_active: false,
        seasonal_event: 'Regular Replenishment',
        location: prod.warehouse
      });
    }

    console.log('✅ 30-Day Historical Sales & Movements seeded successfully.');

    // Seed initial decision audit log
    await dbAdapter.audit.create({
      user_id: 'usr_planner_1',
      user_name: 'Sarah Connor',
      action: 'SYSTEM_INITIALIZATION',
      entity_type: 'SYSTEM',
      entity_id: 'SYS-001',
      details_json: { message: 'Inventory Forecasting System Initialized with Supabase & Gemini API integration.' }
    });

    console.log('🎉 Full dataset seeding completed.');
  } catch (err) {
    console.error('❌ Error during data seeding:', err);
  }
}

if (require.main === module) {
  seedData();
}

module.exports = seedData;

const { supabase, isSupabaseConfigured, localStore, saveLocalStore } = require('../config/db');

function generateId(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
}

const dbAdapter = {
  isSupabase: () => isSupabaseConfigured,

  // Users
  users: {
    async findByEmail(email) {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('users').select('*').eq('email', email).maybeSingle();
        if (error) throw error;
        return data;
      } else {
        return localStore.users.find(u => u.email === email) || null;
      }
    },
    async findById(id) {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('users').select('*').eq('id', id).maybeSingle();
        if (error) throw error;
        return data;
      } else {
        return localStore.users.find(u => u.id === id) || null;
      }
    },
    async create(userData) {
      const user = {
        id: userData.id || generateId('usr'),
        name: userData.name,
        email: userData.email,
        password_hash: userData.password_hash,
        role: userData.role || 'planner',
        location: userData.location || 'Main Warehouse',
        created_at: new Date().toISOString()
      };
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('users').insert([user]).select().single();
        if (error) throw error;
        return data;
      } else {
        localStore.users.push(user);
        saveLocalStore();
        return user;
      }
    }
  },

  // Products
  products: {
    async findAll(filters = {}) {
      if (isSupabaseConfigured) {
        let query = supabase.from('products').select('*');
        if (filters.category) query = query.eq('category', filters.category);
        if (filters.warehouse) query = query.eq('warehouse', filters.warehouse);
        if (filters.search) query = query.or(`name.ilike.%${filters.search}%,sku.ilike.%${filters.search}%`);
        const { data, error } = await query.order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
      } else {
        let list = [...localStore.products];
        if (filters.category) list = list.filter(p => p.category === filters.category);
        if (filters.warehouse) list = list.filter(p => p.warehouse === filters.warehouse);
        if (filters.search) {
          const q = filters.search.toLowerCase();
          list = list.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
        }
        return list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      }
    },

    async findById(id) {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
        if (error) throw error;
        return data;
      } else {
        return localStore.products.find(p => p.id === id) || null;
      }
    },

    async create(prodData) {
      const product = {
        id: prodData.id || generateId('prod'),
        sku: prodData.sku,
        name: prodData.name,
        category: prodData.category,
        supplier: prodData.supplier,
        unit_cost: parseFloat(prodData.unit_cost) || 0,
        unit_price: parseFloat(prodData.unit_price) || 0,
        lead_time_days: parseInt(prodData.lead_time_days) || 7,
        warehouse: prodData.warehouse || 'Main Warehouse',
        min_stock: parseInt(prodData.min_stock) || 20,
        reorder_point: parseInt(prodData.reorder_point) || 40,
        target_stock: parseInt(prodData.target_stock) || 150,
        safety_stock: parseInt(prodData.safety_stock) || 15,
        current_stock: parseInt(prodData.current_stock) || 50,
        status: prodData.status || 'active',
        created_at: new Date().toISOString()
      };
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('products').insert([product]).select().single();
        if (error) throw error;
        return data;
      } else {
        localStore.products.push(product);
        saveLocalStore();
        return product;
      }
    },

    async update(id, updates) {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('products').update(updates).eq('id', id).select().single();
        if (error) throw error;
        return data;
      } else {
        const idx = localStore.products.findIndex(p => p.id === id);
        if (idx !== -1) {
          localStore.products[idx] = { ...localStore.products[idx], ...updates };
          saveLocalStore();
          return localStore.products[idx];
        }
        return null;
      }
    },

    async delete(id) {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) throw error;
        return true;
      } else {
        localStore.products = localStore.products.filter(p => p.id !== id);
        saveLocalStore();
        return true;
      }
    }
  },

  // Stock Movements
  movements: {
    async findByProductId(productId) {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('stock_movements').select('*').eq('product_id', productId).order('date', { ascending: false });
        if (error) throw error;
        return data || [];
      } else {
        return localStore.stock_movements
          .filter(m => m.product_id === productId)
          .sort((a, b) => new Date(b.date) - new Date(a.date));
      }
    },

    async create(movData) {
      const mov = {
        id: movData.id || generateId('mov'),
        product_id: movData.product_id,
        type: movData.type,
        quantity: parseInt(movData.quantity),
        date: movData.date || new Date().toISOString().split('T')[0],
        promotion_active: Boolean(movData.promotion_active),
        seasonal_event: movData.seasonal_event || 'None',
        location: movData.location || 'Main Warehouse',
        created_at: new Date().toISOString()
      };
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('stock_movements').insert([mov]).select().single();
        if (error) throw error;
        return data;
      } else {
        localStore.stock_movements.push(mov);
        saveLocalStore();
        return mov;
      }
    },

    async findRecent(limit = 20) {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('stock_movements')
          .select('*, products(name, sku)')
          .order('created_at', { ascending: false })
          .limit(limit);
        if (error) throw error;
        return data || [];
      } else {
        const sorted = [...localStore.stock_movements].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, limit);
        return sorted.map(m => {
          const prod = localStore.products.find(p => p.id === m.product_id);
          return {
            ...m,
            product_name: prod ? prod.name : 'Unknown Product',
            product_sku: prod ? prod.sku : 'N/A'
          };
        });
      }
    }
  },

  // Forecasts
  forecasts: {
    async create(forecastData) {
      const forecast = {
        id: forecastData.id || generateId('fc'),
        product_id: forecastData.product_id,
        warehouse: forecastData.warehouse || 'Main Warehouse',
        time_period_days: parseInt(forecastData.time_period_days) || 30,
        forecasted_demand: parseInt(forecastData.forecasted_demand),
        predicted_stockout_date: forecastData.predicted_stockout_date || null,
        risk_level: forecastData.risk_level || 'medium',
        confidence_score: parseFloat(forecastData.confidence_score) || 88.5,
        assumptions: forecastData.assumptions || [],
        recommendations: forecastData.recommendations || {},
        planner_questions: forecastData.planner_questions || [],
        status: forecastData.status || 'generated',
        created_at: new Date().toISOString()
      };

      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('forecasts').insert([forecast]).select().single();
        if (error) throw error;
        return data;
      } else {
        localStore.forecasts.push(forecast);
        saveLocalStore();
        return forecast;
      }
    },

    async findAll() {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('forecasts')
          .select('*, products(name, sku, current_stock, min_stock, unit_cost)')
          .order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
      } else {
        const sorted = [...localStore.forecasts].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        return sorted.map(f => {
          const p = localStore.products.find(prod => prod.id === f.product_id);
          return {
            ...f,
            product_name: p ? p.name : 'Unknown Product',
            product_sku: p ? p.sku : 'N/A',
            current_stock: p ? p.current_stock : 0,
            min_stock: p ? p.min_stock : 0,
            unit_cost: p ? p.unit_cost : 0
          };
        });
      }
    },

    async findById(id) {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('forecasts').select('*, products(*)').eq('id', id).maybeSingle();
        if (error) throw error;
        return data;
      } else {
        const f = localStore.forecasts.find(item => item.id === id);
        if (!f) return null;
        const p = localStore.products.find(prod => prod.id === f.product_id);
        return {
          ...f,
          product_name: p ? p.name : 'Unknown Product',
          product_sku: p ? p.sku : 'N/A',
          products: p || null
        };
      }
    },

    async delete(id) {
      if (isSupabaseConfigured) {
        const { error } = await supabase.from('forecasts').delete().eq('id', id);
        if (error) throw error;
        return true;
      } else {
        localStore.forecasts = localStore.forecasts.filter(f => f.id !== id);
        saveLocalStore();
        return true;
      }
    }
  },

  // Proposals
  proposals: {
    async create(propData) {
      const prop = {
        id: propData.id || generateId('prop'),
        forecast_id: propData.forecast_id,
        product_id: propData.product_id,
        suggested_quantity: parseInt(propData.suggested_quantity),
        recommended_order_date: propData.recommended_order_date || new Date().toISOString().split('T')[0],
        status: propData.status || 'pending',
        approver_notes: propData.approver_notes || '',
        purchase_order_no: propData.purchase_order_no || `PO-${Math.floor(100000 + Math.random() * 900000)}`,
        updated_at: new Date().toISOString()
      };
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('replenishment_proposals').insert([prop]).select().single();
        if (error) throw error;
        return data;
      } else {
        localStore.replenishment_proposals.push(prop);
        saveLocalStore();
        return prop;
      }
    },

    async findAll() {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('replenishment_proposals')
          .select('*, products(name, sku, unit_cost, supplier)')
          .order('updated_at', { ascending: false });
        if (error) throw error;
        return data || [];
      } else {
        const sorted = [...localStore.replenishment_proposals].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
        return sorted.map(pr => {
          const p = localStore.products.find(prod => prod.id === pr.product_id);
          return {
            ...pr,
            product_name: p ? p.name : 'Unknown Product',
            product_sku: p ? p.sku : 'N/A',
            unit_cost: p ? p.unit_cost : 0,
            supplier: p ? p.supplier : 'Unknown Supplier'
          };
        });
      }
    },

    async updateStatus(id, status, notes = '') {
      const updatedAt = new Date().toISOString();
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('replenishment_proposals').update({ status, approver_notes: notes, updated_at: updatedAt }).eq('id', id).select().single();
        if (error) throw error;
        return data;
      } else {
        const idx = localStore.replenishment_proposals.findIndex(pr => pr.id === id);
        if (idx !== -1) {
          localStore.replenishment_proposals[idx] = {
            ...localStore.replenishment_proposals[idx],
            status,
            approver_notes: notes,
            updated_at: updatedAt
          };
          saveLocalStore();
          return localStore.replenishment_proposals[idx];
        }
        return null;
      }
    }
  },

  // Scenarios
  scenarios: {
    async create(scenData) {
      const scen = {
        id: scenData.id || generateId('scen'),
        title: scenData.title,
        product_id: scenData.product_id,
        scenario_type: scenData.scenario_type,
        parameters_json: scenData.parameters_json || {},
        ai_analysis_json: scenData.ai_analysis_json || {},
        created_at: new Date().toISOString()
      };
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('scenarios').insert([scen]).select().single();
        if (error) throw error;
        return data;
      } else {
        localStore.scenarios.push(scen);
        saveLocalStore();
        return scen;
      }
    },

    async findAll() {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('scenarios')
          .select('*, products(name, sku)')
          .order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
      } else {
        const sorted = [...localStore.scenarios].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        return sorted.map(s => {
          const p = localStore.products.find(prod => prod.id === s.product_id);
          return {
            ...s,
            product_name: p ? p.name : 'Unknown Product',
            product_sku: p ? p.sku : 'N/A'
          };
        });
      }
    }
  },

  // Audit Logs
  audit: {
    async create(logData) {
      const log = {
        id: logData.id || generateId('log'),
        user_id: logData.user_id || null,
        user_name: logData.user_name || 'System',
        action: logData.action,
        entity_type: logData.entity_type,
        entity_id: logData.entity_id,
        details_json: logData.details_json || {},
        created_at: new Date().toISOString()
      };
      if (isSupabaseConfigured) {
        await supabase.from('decision_audit_logs').insert([log]);
      } else {
        localStore.decision_audit_logs.push(log);
        saveLocalStore();
      }
      return log;
    },

    async findAll(limit = 50) {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('decision_audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(limit);
        if (error) throw error;
        return data || [];
      } else {
        return [...localStore.decision_audit_logs]
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, limit);
      }
    }
  }
};

module.exports = dbAdapter;

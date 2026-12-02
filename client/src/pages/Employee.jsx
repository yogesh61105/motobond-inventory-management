import React, { useEffect, useMemo, useState } from 'react';
import {
  Package,
  Search,
  Plus,
  Scissors,
  History,
  Boxes,
  Ruler,
  ArrowDownToLine,
  ArrowUpFromLine,
  X,
  Factory,
  Menu,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  SlidersHorizontal
} from 'lucide-react';
import API from '../services/api';
import './Employee.css';

function Employee() {
  const [activeTab, setActiveTab] = useState('Inventory');
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingVendors, setLoadingVendors] = useState(false);

  const [search, setSearch] = useState('');
  const [showAddStock, setShowAddStock] = useState(false);
  const [showCutStock, setShowCutStock] = useState(false);
  const [showManageStock, setShowManageStock] = useState(false);
  const [manageMode, setManageMode] = useState('damage');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState('');

  const [addForm, setAddForm] = useState({
    productId: '',
    rollCount: '1',
    length: '25',
    vendor: '',
    reference: ''
  });

  const [cutForm, setCutForm] = useState({
    productId: '',
    rollId: '',
    cutLength: ''
  });

  const [manageForm, setManageForm] = useState({
    productId: '',
    rollId: '',
    adjustmentType: 'Decrease',
    quantity: '',
    reason: ''
  });

  const notify = (message) => {
    setNotice(message);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setNotice(''), 3500);
  };

  const formatProducts = (data) => {
    if (!Array.isArray(data)) {
      throw new Error('Invalid product data received from server.');
    }

    return data
      .filter(product => product.active !== false)
      .map(product => ({
        id: product._id,
        name: product.name || '',
        sku: product.sku || '',
        category: product.category || '',
        rolls: (Array.isArray(product.rolls) ? product.rolls : []).map(roll => ({
          id: roll.rollId,
          remaining: Number(roll.remainingLength) || 0,
          originalLength: Number(roll.originalLength) || 0,
          status: roll.status || 'Available'
        }))
      }));
  };

  const formatMovements = (data) => {
    if (!Array.isArray(data)) return [];

    return data.map(item => ({
      id: item._id,
      type: (item.movementType || '').toLowerCase(),
      product: item.productName || '',
      sku: item.sku || '',
      roll: item.rollId || '',
      detail: item.movementType === 'Received'
        ? `${item.quantity} metres received from ${item.vendor || 'Unknown vendor'}`
        : item.movementType === 'Consumed'
          ? `${item.quantity} metres consumed`
          : `${item.movementType || 'Movement'}: ${item.quantity || 0} metres${item.notes ? ` — ${item.notes}` : ''}`,
      remainingLength: item.remainingLength,
      reference: item.reference,
      date: item.createdAt
    }));
  };

  const loadProducts = async () => {
    setLoading(true);

    try {
      const response = await API.get('/products');
      setProducts(formatProducts(response.data));
    } catch (error) {
      console.error('Product loading error:', error);
      setProducts([]);
      notify(
        error.response?.data?.message ||
        error.message ||
        'Unable to load products. Check the backend server.'
      );
    } finally {
      setLoading(false);
    }
  };

  const loadMovements = async () => {
    setLoadingHistory(true);

    try {
      const response = await API.get('/inventory/movements');
      setMovements(formatMovements(response.data));
    } catch (error) {
      console.error('Movement loading error:', error);
      notify('Unable to load stock history.');
    } finally {
      setLoadingHistory(false);
    }
  };

  const loadVendors = async () => {
    setLoadingVendors(true);

    try {
      const response = await API.get('/vendors');
      const vendorData = Array.isArray(response.data) ? response.data : [];
      setVendors(vendorData.filter(vendor => vendor.active !== false));
    } catch (error) {
      console.error('Vendor loading error:', error);
      setVendors([]);
      notify('Unable to load vendors. Check the backend server.');
    } finally {
      setLoadingVendors(false);
    }
  };

  useEffect(() => {
    loadProducts();
    loadMovements();
    loadVendors();
  }, []);

  const totals = useMemo(() => {
    const allRolls = products.flatMap(product => product.rolls);
    const availableRolls = allRolls.filter(
      roll => roll.status === 'Available' && roll.remaining > 0
    );

    return {
      products: products.length,
      rolls: availableRolls.length,
      metres: availableRolls.reduce((total, roll) => total + roll.remaining, 0)
    };
  }, [products]);

  const normalizedSearch = search.trim().toLowerCase();

  const filteredProducts = products.filter(product => {
    const searchableText = [
      product.name,
      product.sku,
      product.category
    ].join(' ').toLowerCase();

    return searchableText.includes(normalizedSearch);
  });

  const selectedCutProduct = products.find(
    product => product.id === cutForm.productId
  );

  const selectedCutRoll = selectedCutProduct?.rolls.find(
    roll => roll.id === cutForm.rollId
  );

  const availableLength = selectedCutRoll?.remaining || 0;

  const selectedManageProduct = products.find(
    product => product.id === manageForm.productId
  );

  const selectedManageRoll = selectedManageProduct?.rolls.find(
    roll => roll.id === manageForm.rollId
  );

  const openManageForm = (product, roll, mode) => {
    setManageMode(mode);
    setManageForm({
      productId: product.id,
      rollId: roll.id,
      adjustmentType: 'Decrease',
      quantity: '',
      reason: ''
    });
    setShowManageStock(true);
  };

  const saveStock = async (event) => {
    event.preventDefault();

    const rollCount = Number(addForm.rollCount);
    const length = Number(addForm.length);

    if (!addForm.productId) {
      notify('Please select an existing product.');
      return;
    }

    if (!addForm.vendor) {
      notify('Please select a vendor.');
      return;
    }

    if (
      !Number.isInteger(rollCount) ||
      rollCount < 1 ||
      !Number.isFinite(length) ||
      length <= 0
    ) {
      notify('Enter a valid roll count and length.');
      return;
    }

    try {
      await API.post(`/inventory/${addForm.productId}/receive`, {
        rollCount,
        lengthPerRoll: length,
        vendor: addForm.vendor,
        reference: addForm.reference.trim()
      });

      await loadProducts();
      await loadMovements();

      setAddForm({
        productId: '',
        rollCount: '1',
        length: '25',
        vendor: '',
        reference: ''
      });

      setShowAddStock(false);
      notify(`${rollCount} roll(s) successfully saved to inventory.`);
    } catch (error) {
      console.error('Stock receiving error:', error);
      notify(
        error.response?.data?.message ||
        'Unable to receive stock. Check the backend server.'
      );
    }
  };

  const saveCut = async (event) => {
    event.preventDefault();

    const cutLength = Number(cutForm.cutLength);

    if (!selectedCutProduct || !selectedCutRoll) {
      notify('Please select a product and roll.');
      return;
    }

    if (!Number.isFinite(cutLength) || cutLength <= 0) {
      notify('Enter a valid cutting length.');
      return;
    }

    if (cutLength > availableLength) {
      notify(`Only ${availableLength} metres are available.`);
      return;
    }

    try {
      const response = await API.post(
        `/inventory/${cutForm.productId}/cut`,
        {
          rollId: cutForm.rollId,
          cutLength
        }
      );

      await loadProducts();
      await loadMovements();

      setCutForm({
        productId: '',
        rollId: '',
        cutLength: ''
      });

      setShowCutStock(false);
      notify(
        `${cutLength} metres cut successfully. Remaining: ${response.data.updatedRoll.remainingLength} m`
      );
    } catch (error) {
      console.error('Stock cutting error:', error);
      notify(
        error.response?.data?.message ||
        'Unable to cut stock. Please try again.'
      );
    }
  };

  const saveManageStock = async (event) => {
    event.preventDefault();

    if (!selectedManageProduct || !selectedManageRoll) {
      notify('Please select a valid roll.');
      return;
    }

    if (!manageForm.reason.trim()) {
      notify('Please enter a reason.');
      return;
    }

    try {
      if (manageMode === 'damage') {
        await API.post(
          `/inventory/${manageForm.productId}/damage`,
          {
            rollId: manageForm.rollId,
            reason: manageForm.reason.trim()
          }
        );

        notify('Roll successfully marked as damaged.');
      } else {
        const quantity = Number(manageForm.quantity);

        if (!Number.isFinite(quantity) || quantity <= 0) {
          notify('Enter a valid adjustment quantity.');
          return;
        }

        if (
          manageForm.adjustmentType === 'Decrease' &&
          quantity > selectedManageRoll.remaining
        ) {
          notify(`Only ${selectedManageRoll.remaining} metres are available.`);
          return;
        }

        await API.post(
          `/inventory/${manageForm.productId}/adjust`,
          {
            rollId: manageForm.rollId,
            adjustmentType: manageForm.adjustmentType,
            quantity,
            reason: manageForm.reason.trim()
          }
        );

        notify('Stock adjustment successfully saved.');
      }

      await loadProducts();
      await loadMovements();

      setShowManageStock(false);
      setManageForm({
        productId: '',
        rollId: '',
        adjustmentType: 'Decrease',
        quantity: '',
        reason: ''
      });
    } catch (error) {
      console.error('Stock management error:', error);
      notify(
        error.response?.data?.message ||
        'Unable to update stock. Please try again.'
      );
    }
  };

  const navItems = [
    { label: 'Inventory', icon: Boxes },
    { label: 'Stock History', icon: History }
  ];

  const openCutForm = (product) => {
    setCutForm({
      productId: product.id,
      rollId: '',
      cutLength: ''
    });
    setShowCutStock(true);
  };

  const money = value =>
    new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 2
    }).format(value);

  const displayDate = value => {
    if (!value) return 'Date unavailable';

    return new Date(value).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const movementTitle = type => {
    const titles = {
      received: 'Stock received',
      consumed: 'Material consumed',
      damaged: 'Stock damaged',
      adjustment: 'Stock adjusted'
    };
    return titles[type] || type;
  };

  return (
    <div className="employee-shell">

      <aside className={`employee-sidebar ${mobileMenu ? 'employee-sidebar-open' : ''}`}>
        <div className="employee-brand">
          <div className="employee-brand-mark">
            <Factory size={23} />
          </div>
          <div>
            <strong>MOTOBOND</strong>
            <span>INDUSTRIES</span>
          </div>
          <button
            className="employee-close-menu"
            onClick={() => setMobileMenu(false)}
          >
            <X />
          </button>
        </div>

        <div className="employee-sidebar-label">WORKSPACE</div>

        <nav className="employee-nav">
          {navItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={
                  activeTab === item.label
                    ? 'employee-nav-item active'
                    : 'employee-nav-item'
                }
                onClick={() => {
                  setActiveTab(item.label);
                  setMobileMenu(false);

                  if (item.label === 'Stock History') {
                    loadMovements();
                  }
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="employee-sidebar-bottom">
          <div className="employee-status-dot" />
          <div>
            <strong>System operational</strong>
            <span>Employee workspace</span>
          </div>
        </div>
      </aside>

      <main className="employee-main">
        <header className="employee-topbar">
          <button
            className="employee-menu-button"
            onClick={() => setMobileMenu(true)}
          >
            <Menu />
          </button>

          <div className="employee-breadcrumb">
            Motobond Industries
            <ChevronRight size={14} />
            <strong>{activeTab}</strong>
          </div>

          <a className="employee-view-site" href="/">
            View website
          </a>
        </header>

        <div className="employee-content">
          <div className="employee-page-heading">
            <div>
              <span className="employee-eyebrow">
                INVENTORY OPERATIONS / 01
              </span>
              <h1>
                {activeTab === 'Inventory' ? 'Stock workspace' : 'Stock history'}
              </h1>
              <p>
                Search inventory, receive material, record consumption and manage stock conditions.
              </p>
            </div>

            {activeTab === 'Inventory' && (
              <div className="employee-heading-actions">
                <button
                  className="employee-secondary-button"
                  onClick={() => {
                    setCutForm({
                      productId: '',
                      rollId: '',
                      cutLength: ''
                    });
                    setShowCutStock(true);
                  }}
                >
                  <Scissors size={17} />
                  Cut stock
                </button>

                <button
                  className="employee-primary-button"
                  onClick={() => setShowAddStock(true)}
                >
                  <Plus size={17} />
                  Add stock
                </button>
              </div>
            )}
          </div>

          {notice && (
            <div className="employee-notice">
              <CheckCircle2 size={18} />
              {notice}
            </div>
          )}

          <section className="employee-stat-grid">
            <div className="employee-stat-card">
              <div className="employee-stat-top">
                <span>PRODUCT TYPES</span>
                <Package />
              </div>
              <strong>{totals.products}</strong>
              <small>Registered products</small>
            </div>

            <div className="employee-stat-card">
              <div className="employee-stat-top">
                <span>AVAILABLE ROLLS</span>
                <Boxes />
              </div>
              <strong>{totals.rolls}</strong>
              <small>Individual stock units</small>
            </div>

            <div className="employee-stat-card employee-stat-highlight">
              <div className="employee-stat-top">
                <span>AVAILABLE LENGTH</span>
                <Ruler />
              </div>
              <strong>{money(totals.metres)} <i>m</i></strong>
              <small>Total remaining material</small>
            </div>
          </section>

          {activeTab === 'Inventory' && (
            <section className="employee-panel">
              <div className="employee-panel-heading">
                <div>
                  <span>STOCK DIRECTORY</span>
                  <h2>Product inventory</h2>
                </div>

                <div className="employee-search">
                  <Search size={17} />
                  <input
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Search product, SKU or category..."
                  />
                </div>
              </div>

              <div className="employee-product-list">
                {loading ? (
                  <p className="employee-empty">Loading inventory...</p>
                ) : filteredProducts.length === 0 ? (
                  <p className="employee-empty">
                    {search.trim()
                      ? 'No matching products found. Try another name, SKU or category.'
                      : 'No active products found. Add products through Admin Portal.'}
                  </p>
                ) : (
                  filteredProducts.map(product => {
                    const availableRolls = product.rolls.filter(
                      roll => roll.status === 'Available' && roll.remaining > 0
                    );

                    const productMetres = availableRolls.reduce(
                      (sum, roll) => sum + roll.remaining,
                      0
                    );

                    return (
                      <article className="employee-product-card" key={product.id}>
                        <div className="employee-product-main">
                          <div className="employee-product-icon">
                            <Package size={22} />
                          </div>
                          <div>
                            <h3>{product.name}</h3>
                            <span>{product.sku} · {product.category}</span>
                          </div>
                        </div>

                        <div className="employee-product-stats">
                          <div>
                            <strong>{availableRolls.length}</strong>
                            <span>Available rolls</span>
                          </div>
                          <div>
                            <strong>{money(productMetres)} m</strong>
                            <span>Available</span>
                          </div>
                        </div>

                        <button
                          className="employee-cut-button"
                          onClick={() => openCutForm(product)}
                          disabled={availableRolls.length === 0}
                        >
                          <Scissors size={16} />
                          Cut roll
                        </button>

                        <div className="employee-roll-list">
                          <div className="employee-roll-heading">
                            <span>INDIVIDUAL ROLL DETAILS</span>
                            <span>{product.rolls.length} units</span>
                          </div>

                          {product.rolls.length === 0 ? (
                            <p className="employee-empty">No rolls received yet.</p>
                          ) : (
                            product.rolls.map(roll => (
                              <div className="employee-roll-row" key={roll.id}>
                                <span className="employee-roll-id">{roll.id}</span>

                                <div className="employee-roll-bar">
                                  <div
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        (roll.remaining / (roll.originalLength || 50)) * 100
                                      )}%`
                                    }}
                                  />
                                </div>

                                <strong>{money(roll.remaining)} m</strong>

                                <span
                                  style={{
                                    fontSize: '11px',
                                    fontWeight: 700,
                                    color: roll.status === 'Available'
                                      ? '#287a53'
                                      : roll.status === 'Damaged'
                                        ? '#b54747'
                                        : '#777'
                                  }}
                                >
                                  {roll.status}
                                </span>

                                {roll.status === 'Available' && roll.remaining > 0 && (
                                  <div style={{
                                    display: 'flex',
                                    gap: '6px',
                                    flexWrap: 'wrap'
                                  }}>
                                    <button
                                      type="button"
                                      className="employee-cut-button"
                                      onClick={() => openManageForm(product, roll, 'adjust')}
                                    >
                                      <SlidersHorizontal size={14} />
                                      Adjust
                                    </button>

                                    <button
                                      type="button"
                                      className="employee-cut-button"
                                      onClick={() => openManageForm(product, roll, 'damage')}
                                    >
                                      <AlertTriangle size={14} />
                                      Damage
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          )}

          {activeTab === 'Stock History' && (
            <section className="employee-panel">
              <div className="employee-panel-heading">
                <div>
                  <span>INVENTORY AUDIT / 01</span>
                  <h2>Stock movement history</h2>
                </div>
              </div>

              {loadingHistory ? (
                <p className="employee-empty">Loading stock history...</p>
              ) : movements.length === 0 ? (
                <p className="employee-empty">
                  No stock movements found in the database.
                </p>
              ) : (
                <div className="employee-history-list">
                  {movements.map(movement => (
                    <div className="employee-history-row" key={movement.id}>
                      <div
                        className={
                          movement.type === 'received'
                            ? 'employee-history-icon received'
                            : movement.type === 'damaged'
                              ? 'employee-history-icon damaged'
                              : movement.type === 'adjustment'
                                ? 'employee-history-icon adjustment'
                                : 'employee-history-icon consumed'
                        }
                      >
                        {movement.type === 'received'
                          ? <ArrowDownToLine size={19} />
                          : movement.type === 'damaged'
                            ? <AlertTriangle size={19} />
                            : movement.type === 'adjustment'
                              ? <SlidersHorizontal size={19} />
                              : <ArrowUpFromLine size={19} />}
                      </div>

                      <div className="employee-history-info">
                        <strong>{movementTitle(movement.type)}</strong>
                        <span>{movement.product} · {movement.sku}</span>
                        <small>Roll: {movement.roll} · {movement.detail}</small>
                        {movement.reference && (
                          <small>Reference: {movement.reference}</small>
                        )}
                      </div>

                      <time>{displayDate(movement.date)}</time>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {showAddStock && (
        <div
          className="employee-modal-backdrop"
          onClick={() => setShowAddStock(false)}
        >
          <form
            className="employee-modal"
            onClick={event => event.stopPropagation()}
            onSubmit={saveStock}
          >
            <div className="employee-modal-heading">
              <div>
                <span>INVENTORY RECEIPT</span>
                <h2>Add stock</h2>
              </div>
              <button type="button" onClick={() => setShowAddStock(false)}>
                <X />
              </button>
            </div>

            <div className="employee-form-grid">
              <label>
                Select existing product
                <select
                  required
                  value={addForm.productId}
                  onChange={event => setAddForm({
                    ...addForm,
                    productId: event.target.value
                  })}
                >
                  <option value="">Choose product</option>
                  {products.map(product => (
                    <option value={product.id} key={product.id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Number of rolls
                <input
                  required
                  type="number"
                  min="1"
                  step="1"
                  value={addForm.rollCount}
                  onChange={event => setAddForm({
                    ...addForm,
                    rollCount: event.target.value
                  })}
                />
              </label>

              <label>
                Length per roll (metres)
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={addForm.length}
                  onChange={event => setAddForm({
                    ...addForm,
                    length: event.target.value
                  })}
                />
              </label>

              <label>
                Select vendor
                <select
                  required
                  value={addForm.vendor}
                  onChange={event => setAddForm({
                    ...addForm,
                    vendor: event.target.value
                  })}
                  disabled={loadingVendors || vendors.length === 0}
                >
                  <option value="">
                    {loadingVendors
                      ? 'Loading vendors...'
                      : vendors.length === 0
                        ? 'No active vendors available'
                        : 'Choose vendor'}
                  </option>
                  {vendors.map(vendor => (
                    <option value={vendor.name} key={vendor._id}>
                      {vendor.name}
                    </option>
                  ))}
                </select>
                {vendors.length === 0 && !loadingVendors && (
                  <small>
                    Add an active vendor in Admin Portal before receiving stock.
                  </small>
                )}
              </label>

              <label>
                Purchase reference
                <input
                  value={addForm.reference}
                  onChange={event => setAddForm({
                    ...addForm,
                    reference: event.target.value
                  })}
                  placeholder="Invoice / purchase number"
                />
              </label>
            </div>

            <div className="employee-modal-actions">
              <button
                type="button"
                className="employee-secondary-button"
                onClick={() => setShowAddStock(false)}
              >
                Cancel
              </button>
              <button type="submit" className="employee-primary-button">
                <Plus size={17} />
                Receive stock
              </button>
            </div>
          </form>
        </div>
      )}

      {showCutStock && (
        <div
          className="employee-modal-backdrop"
          onClick={() => setShowCutStock(false)}
        >
          <form
            className="employee-modal"
            onClick={event => event.stopPropagation()}
            onSubmit={saveCut}
          >
            <div className="employee-modal-heading">
              <div>
                <span>MATERIAL CONSUMPTION</span>
                <h2>Cut stock</h2>
              </div>
              <button type="button" onClick={() => setShowCutStock(false)}>
                <X />
              </button>
            </div>

            <div className="employee-form-grid">
              <label>
                Select product
                <select
                  required
                  value={cutForm.productId}
                  onChange={event => setCutForm({
                    productId: event.target.value,
                    rollId: '',
                    cutLength: ''
                  })}
                >
                  <option value="">Choose product</option>
                  {products.map(product => (
                    <option value={product.id} key={product.id}>
                      {product.name} ({product.sku})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Select individual roll
                <select
                  required
                  value={cutForm.rollId}
                  onChange={event => setCutForm({
                    ...cutForm,
                    rollId: event.target.value,
                    cutLength: ''
                  })}
                  disabled={!selectedCutProduct}
                >
                  <option value="">Choose roll</option>
                  {selectedCutProduct?.rolls
                    .filter(roll => roll.status === 'Available' && roll.remaining > 0)
                    .map(roll => (
                      <option value={roll.id} key={roll.id}>
                        {roll.id} — {roll.remaining} m remaining
                      </option>
                    ))}
                </select>
              </label>

              <label>
                Cutting length (metres)
                <input
                  required
                  type="number"
                  min="0.01"
                  max={availableLength || undefined}
                  step="0.01"
                  value={cutForm.cutLength}
                  onChange={event => setCutForm({
                    ...cutForm,
                    cutLength: event.target.value
                  })}
                  placeholder="Enter cut length"
                />
              </label>

              <div className="employee-available-box">
                <span>AVAILABLE LENGTH IN SELECTED ROLL</span>
                <strong>{availableLength} m</strong>
                {cutForm.cutLength && Number(cutForm.cutLength) > 0 && (
                  <small>
                    Remaining after cut:{' '}
                    {Math.max(
                      0,
                      availableLength - Number(cutForm.cutLength)
                    ).toFixed(2)} m
                  </small>
                )}
              </div>
            </div>

            <div className="employee-modal-actions">
              <button
                type="button"
                className="employee-secondary-button"
                onClick={() => setShowCutStock(false)}
              >
                Cancel
              </button>
              <button type="submit" className="employee-primary-button">
                <Scissors size={17} />
                Confirm cut
              </button>
            </div>
          </form>
        </div>
      )}

      {showManageStock && (
        <div
          className="employee-modal-backdrop"
          onClick={() => setShowManageStock(false)}
        >
          <form
            className="employee-modal"
            onClick={event => event.stopPropagation()}
            onSubmit={saveManageStock}
          >
            <div className="employee-modal-heading">
              <div>
                <span>INVENTORY CONTROL</span>
                <h2>{manageMode === 'damage' ? 'Mark roll as damaged' : 'Adjust stock length'}</h2>
              </div>
              <button type="button" onClick={() => setShowManageStock(false)}>
                <X />
              </button>
            </div>

            <div className="employee-form-grid">
              <div className="employee-available-box">
                <span>SELECTED ROLL</span>
                <strong>{selectedManageRoll?.id || 'Roll unavailable'}</strong>
                <small>
                  Current remaining length: {selectedManageRoll?.remaining ?? 0} m
                </small>
              </div>

              {manageMode === 'adjust' && (
                <>
                  <label>
                    Adjustment type
                    <select
                      value={manageForm.adjustmentType}
                      onChange={event => setManageForm({
                        ...manageForm,
                        adjustmentType: event.target.value
                      })}
                    >
                      <option value="Increase">Increase length</option>
                      <option value="Decrease">Decrease length</option>
                    </select>
                  </label>

                  <label>
                    Adjustment quantity (metres)
                    <input
                      required
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={manageForm.quantity}
                      onChange={event => setManageForm({
                        ...manageForm,
                        quantity: event.target.value
                      })}
                      placeholder="Enter metres"
                    />
                  </label>
                </>
              )}

              <label>
                Reason
                <input
                  required
                  value={manageForm.reason}
                  onChange={event => setManageForm({
                    ...manageForm,
                    reason: event.target.value
                  })}
                  placeholder={
                    manageMode === 'damage'
                      ? 'Why is this roll damaged?'
                      : 'Reason for stock adjustment'
                  }
                />
              </label>

              {manageMode === 'damage' && (
                <div className="employee-available-box">
                  <span>DAMAGE CONFIRMATION</span>
                  <strong>This will remove the entire roll from available stock.</strong>
                  <small>The action will be recorded in stock history.</small>
                </div>
              )}
            </div>

            <div className="employee-modal-actions">
              <button
                type="button"
                className="employee-secondary-button"
                onClick={() => setShowManageStock(false)}
              >
                Cancel
              </button>
              <button type="submit" className="employee-primary-button">
                {manageMode === 'damage'
                  ? <AlertTriangle size={17} />
                  : <SlidersHorizontal size={17} />}
                {manageMode === 'damage' ? 'Confirm damage' : 'Save adjustment'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}

export default Employee;

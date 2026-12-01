import React, { useEffect, useMemo, useState } from 'react';
import API from '../services/api';

import {
  LayoutDashboard,
  Package,
  Truck,
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Search,
  Plus,
  Pencil,
  Power,
  Trash2,
  Menu,
  X,
  Boxes,
  IndianRupee,
  Ruler,
  Activity,
  ChevronRight,
  Factory
} from 'lucide-react';

import './Admin.css';

const categories = [
  'Bonding Solutions',
  'Surface Protection',
  'Packaging',
  'Speciality Tapes',
  'Industrial Tapes'
];

function Admin() {
  const [activeTab, setActiveTab] = useState('Dashboard');

  const [products, setProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [movements, setMovements] = useState([]);

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingMovements, setLoadingMovements] = useState(true);
  const [loadingVendors, setLoadingVendors] = useState(true);

  const [search, setSearch] = useState('');

  const [showProductForm, setShowProductForm] = useState(false);
  const [showVendorForm, setShowVendorForm] = useState(false);

  const [editingProduct, setEditingProduct] = useState(null);
  const [editingVendor, setEditingVendor] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [notice, setNotice] = useState('');
  const [noticeType, setNoticeType] = useState('success');

  const emptyProduct = {
    name: '',
    sku: '',
    category: 'Bonding Solutions',
    type: '',
    width: '',
    thickness: '',
    brand: '',
    manufacturer: '',
    standardRollLength: '',
    purchasePrice: '',
    sellingPrice: '',
    minimumStock: '100'
  };

  const [productForm, setProductForm] = useState(emptyProduct);

  const [vendorForm, setVendorForm] = useState({
    name: '',
    contact: '',
    email: ''
  });

  const notify = (message, type = 'success') => {
    setNotice(message);
    setNoticeType(type);

    window.clearTimeout(notify.timer);

    notify.timer = window.setTimeout(() => {
      setNotice('');
    }, 3500);
  };

  const loadProducts = async () => {
    try {
      setLoadingProducts(true);

      const response = await API.get('/products');

      setProducts(response.data);
    } catch (error) {
      notify(
        error.response?.data?.message ||
        'Unable to load products. Check backend connection.',
        'error'
      );
    } finally {
      setLoadingProducts(false);
    }
  };

  const loadMovements = async () => {
    try {
      setLoadingMovements(true);

      const response = await API.get('/inventory/movements');

      setMovements(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (error) {
      notify(
        error.response?.data?.message ||
        'Unable to load stock movement history.',
        'error'
      );
    } finally {
      setLoadingMovements(false);
    }
  };

  const loadVendors = async () => {
    try {
      setLoadingVendors(true);

      const response = await API.get('/vendors');

      setVendors(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (error) {
      notify(
        error.response?.data?.message ||
        'Unable to load vendors.',
        'error'
      );
    } finally {
      setLoadingVendors(false);
    }
  };

  useEffect(() => {
    loadProducts();
    loadMovements();
    loadVendors();
  }, []);

  const getAvailableRolls = (product) => {
    return (product.rolls || []).filter(
      roll => roll.status === 'Available' && roll.remainingLength > 0
    );
  };

  const getRollCount = (product) => {
    return getAvailableRolls(product).length;
  };

  const getAvailableMetres = (product) => {
    return getAvailableRolls(product).reduce(
      (total, roll) => total + Number(roll.remainingLength || 0),
      0
    );
  };

  const getProductStatus = (product) => {
    return product.active ? 'Active' : 'Inactive';
  };

  const money = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(Number(amount || 0));
  };

  const getAvailableValue = (product) => {
    return getAvailableMetres(product) * Number(product.purchasePrice || 0);
  };

  const totals = useMemo(() => {
    const activeProducts = products.filter(product => product.active);

    const rolls = activeProducts.reduce(
      (total, product) =>
        total + (product.rolls || []).filter(
          roll => roll.status === 'Available' && roll.remainingLength > 0
        ).length,
      0
    );

    const metres = activeProducts.reduce(
      (total, product) =>
        total + (product.rolls || []).reduce(
          (sum, roll) =>
            sum + (
              roll.status === 'Available'
                ? Number(roll.remainingLength || 0)
                : 0
            ),
          0
        ),
      0
    );

    const value = activeProducts.reduce(
      (total, product) =>
        total + getAvailableValue(product),
      0
    );

    return {
      products: activeProducts.length,
      rolls,
      metres,
      value
    };
  }, [products]);

  const lowStock = products.filter(product =>
    product.active &&
    getAvailableMetres(product) < Number(product.minimumStock || 0)
  );

  const filteredProducts = products.filter(product =>
    `${product.name} ${product.sku} ${product.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const openNewProduct = () => {
    setEditingProduct(null);
    setProductForm({ ...emptyProduct });
    setShowProductForm(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);

    setProductForm({
      name: product.name || '',
      sku: product.sku || '',
      category: product.category || 'Bonding Solutions',
      type: product.type || '',
      width: String(product.width || ''),
      thickness: String(product.thickness || ''),
      brand: product.brand || '',
      manufacturer: product.manufacturer || '',
      standardRollLength: String(product.standardRollLength || ''),
      purchasePrice: String(product.purchasePrice || ''),
      sellingPrice: String(product.sellingPrice || ''),
      minimumStock: String(product.minimumStock || 0)
    });

    setShowProductForm(true);
  };

  const saveProduct = async (event) => {
    event.preventDefault();

    if (!productForm.name.trim() || !productForm.sku.trim()) {
      notify('Enter product name and SKU.', 'error');
      return;
    }

    const payload = {
      name: productForm.name.trim(),
      sku: productForm.sku.trim().toUpperCase(),
      category: productForm.category,
      type: productForm.type.trim(),
      width: Number(productForm.width) || 0,
      thickness: Number(productForm.thickness) || 0,
      brand: productForm.brand.trim(),
      manufacturer: productForm.manufacturer.trim(),
      standardRollLength: Number(productForm.standardRollLength) || 0,
      purchasePrice: Number(productForm.purchasePrice) || 0,
      sellingPrice: Number(productForm.sellingPrice) || 0,
      minimumStock: Number(productForm.minimumStock) || 0
    };

    try {
      if (editingProduct) {
        await API.put(`/products/${editingProduct._id}`, payload);

        notify('Product updated successfully.');
      } else {
        await API.post('/products', payload);

        notify('New product saved to MongoDB successfully.');
      }

      setShowProductForm(false);
      setEditingProduct(null);
      setProductForm({ ...emptyProduct });

      await loadProducts();
    } catch (error) {
      notify(
        error.response?.data?.message ||
        'Unable to save product. Please try again.',
        'error'
      );
    }
  };

  const toggleProductStatus = async (product) => {
    try {
      await API.patch(`/products/${product._id}/status`, {
        active: !product.active
      });

      notify(
        product.active
          ? 'Product deactivated successfully.'
          : 'Product activated successfully.'
      );

      await loadProducts();
    } catch (error) {
      notify(
        error.response?.data?.message ||
        'Unable to update product status.',
        'error'
      );
    }
  };

  const openNewVendor = () => {
    setEditingVendor(null);
    setVendorForm({
      name: '',
      contact: '',
      email: ''
    });
    setShowVendorForm(true);
  };

  const openEditVendor = (vendor) => {
    setEditingVendor(vendor);

    setVendorForm({
      name: vendor.name || '',
      contact: vendor.phone || '',
      email: vendor.email || ''
    });

    setShowVendorForm(true);
  };

  const saveVendor = async (event) => {
    event.preventDefault();

    if (!vendorForm.name.trim()) {
      notify('Please enter vendor name.', 'error');
      return;
    }

    const payload = {
      name: vendorForm.name.trim(),
      phone: vendorForm.contact.trim(),
      email: vendorForm.email.trim()
    };

    try {
      if (editingVendor) {
        await API.put(`/vendors/${editingVendor._id}`, payload);

        notify('Vendor updated successfully.');
      } else {
        await API.post('/vendors', payload);

        notify('Vendor saved to MongoDB successfully.');
      }

      setVendorForm({
        name: '',
        contact: '',
        email: ''
      });

      setEditingVendor(null);
      setShowVendorForm(false);

      await loadVendors();
    } catch (error) {
      notify(
        error.response?.data?.message ||
        'Unable to save vendor.',
        'error'
      );
    }
  };

  const toggleVendorStatus = async (vendor) => {
    try {
      await API.patch(`/vendors/${vendor._id}/status`, {
        active: !vendor.active
      });

      notify(
        vendor.active
          ? 'Vendor deactivated successfully.'
          : 'Vendor activated successfully.'
      );

      await loadVendors();
    } catch (error) {
      notify(
        error.response?.data?.message ||
        'Unable to update vendor status.',
        'error'
      );
    }
  };

  const deleteVendor = async (vendor) => {
    const confirmed = window.confirm(
      `Delete vendor "${vendor.name}"? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    try {
      await API.delete(`/vendors/${vendor._id}`);

      notify('Vendor deleted successfully.');

      await loadVendors();
    } catch (error) {
      notify(
        error.response?.data?.message ||
        'Unable to delete vendor.',
        'error'
      );
    }
  };

  const openTab = (tab) => {
    setActiveTab(tab);
    setMobileMenu(false);

    if (tab === 'Movements') {
      loadMovements();
    }

    if (tab === 'Vendors') {
      loadVendors();
    }

    if (tab === 'Dashboard') {
      loadMovements();
      loadProducts();
    }
  };

  const getMovementIcon = (type) => {
    if (type === 'Received') {
      return <ArrowDownToLine size={18} />;
    }

    return <ArrowUpFromLine size={18} />;
  };

  const getMovementClass = (type) => {
    if (type === 'Received') {
      return 'admin-movement-icon received';
    }

    return 'admin-movement-icon consumed';
  };

  const getMovementLabel = (type) => {
    if (type === 'Received') return 'Stock received';
    if (type === 'Consumed') return 'Material consumed';
    if (type === 'Damaged') return 'Stock damaged';
    if (type === 'Adjustment') return 'Stock adjustment';

    return type || 'Stock movement';
  };

  const navItems = [
    { label: 'Dashboard', icon: LayoutDashboard },
    { label: 'Products', icon: Package },
    { label: 'Vendors', icon: Truck },
    { label: 'Low Stock', icon: AlertTriangle },
    { label: 'Movements', icon: Activity }
  ];

  return (
    <div className="admin-shell">

      <aside className={`admin-sidebar ${mobileMenu ? 'admin-sidebar-open' : ''}`}>

        <div className="admin-brand">
          <div className="admin-brand-mark">
            <Factory size={23} />
          </div>

          <div>
            <strong>MOTOBOND</strong>
            <span>INDUSTRIES</span>
          </div>

          <button
            className="admin-close-menu"
            onClick={() => setMobileMenu(false)}
          >
            <X />
          </button>
        </div>

        <div className="admin-sidebar-label">WORKSPACE</div>

        <nav className="admin-nav">
          {navItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={
                  activeTab === item.label
                    ? 'admin-nav-item active'
                    : 'admin-nav-item'
                }
                onClick={() => openTab(item.label)}
              >
                <Icon size={18} />

                <span>{item.label}</span>

                {item.label === 'Low Stock' && lowStock.length > 0 && (
                  <small>{lowStock.length}</small>
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-status-dot" />

          <div>
            <strong>System operational</strong>
            <span>Inventory workspace</span>
          </div>
        </div>

      </aside>

      <main className="admin-main">

        <header className="admin-topbar">

          <button
            className="admin-menu-button"
            onClick={() => setMobileMenu(true)}
          >
            <Menu />
          </button>

          <div className="admin-breadcrumb">
            Motobond Industries
            <ChevronRight size={14} />
            <strong>{activeTab}</strong>
          </div>

          <a className="admin-view-site" href="/">
            View website
            <ArrowUpFromLine size={15} />
          </a>

        </header>

        <div className="admin-content">

          <div className="admin-page-heading">

            <div>
              <span className="admin-eyebrow">
                INVENTORY CONTROL / 01
              </span>

              <h1>
                {activeTab === 'Dashboard'
                  ? 'Command centre'
                  : activeTab}
              </h1>

              <p>
                Monitor stock, manage products and keep operations moving.
              </p>
            </div>

            {activeTab === 'Products' && (
              <button
                className="admin-primary-button"
                onClick={openNewProduct}
              >
                <Plus size={17} />
                Add product
              </button>
            )}

            {activeTab === 'Vendors' && (
              <button
                className="admin-primary-button"
                onClick={openNewVendor}
              >
                <Plus size={17} />
                Add vendor
              </button>
            )}

          </div>

          {notice && (
            <div className={`admin-notice ${noticeType === 'error' ? 'error' : ''}`}>
              {notice}
            </div>
          )}

          {activeTab === 'Dashboard' && (
            <>
              <section className="admin-stat-grid">

                <div className="admin-stat-card">
                  <div className="admin-stat-top">
                    <span>ACTIVE PRODUCTS</span>
                    <Package />
                  </div>

                  <strong>{totals.products}</strong>
                  <small>Across all categories</small>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-top">
                    <span>TOTAL ROLLS</span>
                    <Boxes />
                  </div>

                  <strong>{totals.rolls}</strong>
                  <small>Individual stock units</small>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-top">
                    <span>AVAILABLE LENGTH</span>
                    <Ruler />
                  </div>

                  <strong>
                    {totals.metres.toLocaleString('en-IN')}
                    {' '}
                    <i>m</i>
                  </strong>

                  <small>Total usable material</small>
                </div>

                <div className="admin-stat-card admin-stat-highlight">
                  <div className="admin-stat-top">
                    <span>ESTIMATED VALUE</span>
                    <IndianRupee />
                  </div>

                  <strong>{money(totals.value)}</strong>
                  <small>Based on purchase price per metre</small>
                </div>

              </section>

              <section className="admin-dashboard-grid">

                <div className="admin-panel admin-inventory-panel">

                  <div className="admin-panel-heading">

                    <div>
                      <span>STOCK OVERVIEW</span>
                      <h2>Inventory snapshot</h2>
                    </div>

                    <button onClick={() => openTab('Products')}>
                      All products
                      <ChevronRight size={15} />
                    </button>

                  </div>

                  <div className="admin-table-wrap">

                    <table className="admin-table">

                      <thead>
                        <tr>
                          <th>PRODUCT</th>
                          <th>SKU</th>
                          <th>ROLLS</th>
                          <th>AVAILABLE</th>
                          <th>STATUS</th>
                        </tr>
                      </thead>

                      <tbody>

                        {products
                          .filter(product => product.active)
                          .slice(0, 5)
                          .map(product => {
                            const metres = getAvailableMetres(product);
                            const isLow = metres < Number(product.minimumStock || 0);

                            return (
                              <tr key={product._id}>
                                <td>
                                  <strong>{product.name}</strong>
                                  <small>{product.category}</small>
                                </td>

                                <td>{product.sku}</td>
                                <td>{getRollCount(product)}</td>

                                <td>
                                  {metres.toLocaleString('en-IN')} m
                                </td>

                                <td>
                                  <span className={isLow ? 'admin-pill warning' : 'admin-pill'}>
                                    {isLow ? 'Low stock' : 'Healthy'}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}

                      </tbody>

                    </table>

                    {loadingProducts && (
                      <p className="admin-empty">Loading products...</p>
                    )}

                    {!loadingProducts && products.length === 0 && (
                      <p className="admin-empty">
                        No products found. Add your first product.
                      </p>
                    )}

                  </div>

                </div>

                <div className="admin-panel admin-alert-panel">

                  <div className="admin-panel-heading">

                    <div>
                      <span>ATTENTION REQUIRED</span>
                      <h2>Low stock alerts</h2>
                    </div>

                    <AlertTriangle size={19} />

                  </div>

                  {lowStock.length === 0 ? (
                    <p className="admin-empty">
                      No low-stock products at this time.
                    </p>
                  ) : (
                    lowStock.map(product => (
                      <div className="admin-alert-item" key={product._id}>

                        <div>
                          <strong>{product.name}</strong>

                          <span>
                            {getAvailableMetres(product)} m remaining
                            {' · '}
                            Minimum {product.minimumStock} m
                          </span>
                        </div>

                        <AlertTriangle size={17} />

                      </div>
                    ))
                  )}

                  <button
                    className="admin-text-link"
                    onClick={() => openTab('Low Stock')}
                  >
                    View all alerts
                    <ChevronRight size={15} />
                  </button>

                </div>

              </section>

              <section className="admin-panel admin-recent-panel">

                <div className="admin-panel-heading">

                  <div>
                    <span>LIVE ACTIVITY</span>
                    <h2>Recent stock movements</h2>
                  </div>

                  <button onClick={() => openTab('Movements')}>
                    Full history
                    <ChevronRight size={15} />
                  </button>

                </div>

                <div className="admin-movement-list">

                  {loadingMovements ? (
                    <p className="admin-empty">Loading stock movements...</p>
                  ) : movements.length === 0 ? (
                    <p className="admin-empty">
                      No stock movements available yet.
                    </p>
                  ) : (
                    movements.slice(0, 4).map(movement => (
                      <div className="admin-movement-row" key={movement._id}>

                        <div className={getMovementClass(movement.movementType)}>
                          {getMovementIcon(movement.movementType)}
                        </div>

                        <div>
                          <strong>{movement.productName}</strong>
                          <span>
                            {movement.movementType}
                            {' · '}
                            {movement.quantity} metres
                          </span>
                        </div>

                        <time>
                          {new Date(movement.createdAt).toLocaleString('en-IN')}
                        </time>

                      </div>
                    ))
                  )}

                </div>

              </section>
            </>
          )}

          {activeTab === 'Products' && (
            <section className="admin-panel admin-full-panel">

              <div className="admin-panel-heading">

                <div>
                  <span>
                    CATALOGUE / {products.length.toString().padStart(2, '0')}
                  </span>

                  <h2>Product register</h2>
                </div>

                <div className="admin-search">
                  <Search size={17} />

                  <input
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Search name, SKU or category..."
                  />
                </div>

              </div>

              <div className="admin-table-wrap">

                <table className="admin-table">

                  <thead>
                    <tr>
                      <th>PRODUCT</th>
                      <th>SKU</th>
                      <th>CATEGORY</th>
                      <th>ROLLS</th>
                      <th>METRES</th>
                      <th>STATUS</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>

                  <tbody>

                    {filteredProducts.map(product => (
                      <tr key={product._id}>

                        <td>
                          <strong>{product.name}</strong>
                        </td>

                        <td>{product.sku}</td>
                        <td>{product.category}</td>
                        <td>{getRollCount(product)}</td>

                        <td>
                          {getAvailableMetres(product).toLocaleString('en-IN')} m
                        </td>

                        <td>
                          <span className={
                            product.active
                              ? 'admin-pill'
                              : 'admin-pill inactive'
                          }>
                            {getProductStatus(product)}
                          </span>
                        </td>

                        <td>
                          <div className="admin-actions">

                            <button
                              title="Edit product"
                              onClick={() => openEditProduct(product)}
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              title={product.active ? 'Deactivate' : 'Activate'}
                              onClick={() => toggleProductStatus(product)}
                            >
                              <Power size={16} />
                            </button>

                          </div>
                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

              </div>

              {loadingProducts && (
                <p className="admin-empty">Loading products from database...</p>
              )}

              {!loadingProducts && filteredProducts.length === 0 && (
                <p className="admin-empty">
                  No products found. Add a new product to get started.
                </p>
              )}

            </section>
          )}

          {activeTab === 'Vendors' && (
            <section className="admin-panel admin-full-panel">

              <div className="admin-panel-heading">

                <div>
                  <span>
                    SUPPLY NETWORK / {vendors.length.toString().padStart(2, '0')}
                  </span>

                  <h2>Vendor directory</h2>
                </div>

              </div>

              <div className="admin-vendor-grid">

                {loadingVendors ? (
                  <p className="admin-empty">Loading vendors...</p>
                ) : vendors.length === 0 ? (
                  <p className="admin-empty">
                    No vendors registered yet. Add your first vendor.
                  </p>
                ) : (
                  vendors.map(vendor => (
                    <article className="admin-vendor-card" key={vendor._id}>

                      <div className="admin-vendor-icon">
                        <Truck size={21} />
                      </div>

                      <h3>{vendor.name}</h3>
                      <p>{vendor.phone || 'No phone added'}</p>
                      <p>{vendor.email || 'No email added'}</p>

                      <div className="admin-vendor-footer">
                        <span>Vendor status</span>
                        <strong>{vendor.active ? 'Active' : 'Inactive'}</strong>
                      </div>

                      <div className="admin-actions">

                        <button
                          type="button"
                          title="Edit vendor"
                          onClick={() => openEditVendor(vendor)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title={vendor.active ? 'Deactivate vendor' : 'Activate vendor'}
                          onClick={() => toggleVendorStatus(vendor)}
                        >
                          <Power size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete vendor"
                          onClick={() => deleteVendor(vendor)}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>

                    </article>
                  ))
                )}

              </div>

            </section>
          )}

          {activeTab === 'Low Stock' && (
            <section className="admin-panel admin-full-panel">

              <div className="admin-panel-heading">

                <div>
                  <span>
                    REPLENISHMENT / {lowStock.length.toString().padStart(2, '0')}
                  </span>

                  <h2>Products requiring attention</h2>
                </div>

              </div>

              {lowStock.length === 0 ? (
                <p className="admin-empty">
                  No low-stock products at this time.
                </p>
              ) : (
                <div className="admin-low-stock-list">

                  {lowStock.map(product => (
                    <div className="admin-low-stock-row" key={product._id}>

                      <div>
                        <strong>{product.name}</strong>
                        <span>
                          {product.sku}
                          {' · '}
                          Minimum {product.minimumStock} m
                        </span>
                      </div>

                      <div className="admin-low-value">
                        <strong>
                          {getAvailableMetres(product)} m
                        </strong>
                        <span>Available</span>
                      </div>

                      <button onClick={() => openEditProduct(product)}>
                        Review
                        <ChevronRight size={15} />
                      </button>

                    </div>
                  ))}

                </div>
              )}

            </section>
          )}

          {activeTab === 'Movements' && (
            <section className="admin-panel admin-full-panel">

              <div className="admin-panel-heading">

                <div>
                  <span>
                    STOCK MANAGEMENT / {movements.length.toString().padStart(2, '0')}
                  </span>
                  <h2>Movement history</h2>
                </div>

              </div>

              <div className="admin-movement-list">

                {loadingMovements ? (
                  <p className="admin-empty">Loading movement history...</p>
                ) : movements.length === 0 ? (
                  <p className="admin-empty">
                    No stock movements available yet.
                  </p>
                ) : (
                  movements.map(movement => (
                    <div className="admin-movement-row" key={movement._id}>

                      <div className={getMovementClass(movement.movementType)}>
                        {getMovementIcon(movement.movementType)}
                      </div>

                      <div>
                        <strong>{getMovementLabel(movement.movementType)}</strong>

                        <span>
                          {movement.productName}
                          {' · '}
                          {movement.sku}
                          {' · '}
                          {movement.rollId}
                          {' · '}
                          {movement.quantity} m
                          {movement.remainingLength !== undefined &&
                            movement.remainingLength !== null &&
                            ` · ${movement.remainingLength} m remaining`}
                        </span>

                        {movement.vendor && (
                          <span>Vendor: {movement.vendor}</span>
                        )}

                        {movement.reference && (
                          <span>Reference: {movement.reference}</span>
                        )}
                      </div>

                      <time>
                        {movement.createdAt
                          ? new Date(movement.createdAt).toLocaleString('en-IN')
                          : 'Date unavailable'}
                      </time>

                    </div>
                  ))
                )}

              </div>

            </section>
          )}

        </div>

      </main>

      {showProductForm && (
        <div
          className="admin-modal-backdrop"
          onClick={() => setShowProductForm(false)}
        >

          <form
            className="admin-modal"
            onClick={event => event.stopPropagation()}
            onSubmit={saveProduct}
          >

            <div className="admin-modal-heading">

              <div>
                <span>PRODUCT CATALOGUE</span>

                <h2>
                  {editingProduct ? 'Edit product' : 'Add new product'}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowProductForm(false)}
              >
                <X />
              </button>

            </div>

            <div className="admin-form-grid">

              <label>
                Product name

                <input
                  required
                  value={productForm.name}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      name: event.target.value
                    })
                  }
                  placeholder="e.g. Double Sided Foam Tape"
                />
              </label>

              <label>
                SKU

                <input
                  required
                  value={productForm.sku}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      sku: event.target.value
                    })
                  }
                  placeholder="e.g. MB-DS-006"
                />
              </label>

              <label>
                Category

                <select
                  value={productForm.category}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      category: event.target.value
                    })
                  }
                >
                  {categories.map(category => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>

              <label>
                Product type

                <input
                  value={productForm.type}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      type: event.target.value
                    })
                  }
                  placeholder="e.g. Double sided"
                />
              </label>

              <label>
                Width (mm)

                <input
                  type="number"
                  min="0"
                  value={productForm.width}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      width: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Thickness (mm)

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productForm.thickness}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      thickness: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Brand

                <input
                  value={productForm.brand}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      brand: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Manufacturer

                <input
                  value={productForm.manufacturer}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      manufacturer: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Standard roll length (m)

                <input
                  type="number"
                  min="0"
                  value={productForm.standardRollLength}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      standardRollLength: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Purchase price (₹/m)

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productForm.purchasePrice}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      purchasePrice: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Selling price (₹/m)

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productForm.sellingPrice}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      sellingPrice: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Minimum stock (m)

                <input
                  type="number"
                  min="0"
                  value={productForm.minimumStock}
                  onChange={event =>
                    setProductForm({
                      ...productForm,
                      minimumStock: event.target.value
                    })
                  }
                />
              </label>

            </div>

            <div className="admin-modal-actions">

              <button
                type="button"
                className="admin-secondary-button"
                onClick={() => setShowProductForm(false)}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-primary-button"
              >
                {editingProduct ? 'Save changes' : 'Add product'}
              </button>

            </div>

          </form>

        </div>
      )}

      {showVendorForm && (
        <div
          className="admin-modal-backdrop"
          onClick={() => {
            setShowVendorForm(false);
            setEditingVendor(null);
          }}
        >

          <form
            className="admin-modal admin-vendor-modal"
            onClick={event => event.stopPropagation()}
            onSubmit={saveVendor}
          >

            <div className="admin-modal-heading">

              <div>
                <span>SUPPLY NETWORK</span>
                <h2>{editingVendor ? 'Edit vendor' : 'Add vendor'}</h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowVendorForm(false);
                  setEditingVendor(null);
                }}
              >
                <X />
              </button>

            </div>

            <div className="admin-form-grid single">

              <label>
                Vendor name

                <input
                  required
                  value={vendorForm.name}
                  onChange={event =>
                    setVendorForm({
                      ...vendorForm,
                      name: event.target.value
                    })
                  }
                  placeholder="Company name"
                />
              </label>

              <label>
                Contact number

                <input
                  value={vendorForm.contact}
                  onChange={event =>
                    setVendorForm({
                      ...vendorForm,
                      contact: event.target.value
                    })
                  }
                  placeholder="+91 ..."
                />
              </label>

              <label>
                Email address

                <input
                  type="email"
                  value={vendorForm.email}
                  onChange={event =>
                    setVendorForm({
                      ...vendorForm,
                      email: event.target.value
                    })
                  }
                  placeholder="vendor@example.com"
                />
              </label>

            </div>

            <div className="admin-modal-actions">

              <button
                type="button"
                className="admin-secondary-button"
                onClick={() => {
                  setShowVendorForm(false);
                  setEditingVendor(null);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-primary-button"
              >
                {editingVendor ? 'Save changes' : 'Save vendor'}
              </button>

            </div>

          </form>

        </div>
      )}

    </div>
  );
}

export default Admin;

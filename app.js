/*
 * JavaScript for My Loja Store Clone
 * Handles data management, UI rendering and user interactions.
 */

(function () {
  // Data storage keys
  const STORAGE_KEYS = {
    products: 'mylojastore-products',
    clients: 'mylojastore-clients',
    sales: 'mylojastore-sales',
  };

  // Application state
  let products = [];
  let clients = [];
  let sales = [];
  let selectedClientId = null;
  let cart = [];

  /**
   * Initialize app when DOM is ready
   */
  document.addEventListener('DOMContentLoaded', () => {
    initData();
    initNavigation();
    initSalesPage();
    initClientsPage();
    renderAll();
  });

  /**
   * Load data from localStorage or seed with sample data
   */
  function initData() {
    try {
      const storedProducts = localStorage.getItem(STORAGE_KEYS.products);
      const storedClients = localStorage.getItem(STORAGE_KEYS.clients);
      const storedSales = localStorage.getItem(STORAGE_KEYS.sales);
      if (storedProducts) {
        products = JSON.parse(storedProducts);
      }
      if (storedClients) {
        clients = JSON.parse(storedClients);
      }
      if (storedSales) {
        sales = JSON.parse(storedSales);
      }
    } catch (e) {
      console.warn('Erro ao carregar dados:', e);
    }
    // Seed sample data if not present
    if (!products || products.length === 0) {
      products = [
        {
          id: generateId(),
          name: 'Camiseta Básica',
          stock: 50,
          prices: [49.9, 47.9, 45.9, 43.9, 41.9, 39.9],
        },
        {
          id: generateId(),
          name: 'Calça Jeans',
          stock: 30,
          prices: [99.9, 95.0, 90.0, 85.0, 80.0, 75.0],
        },
        {
          id: generateId(),
          name: 'Tênis Esportivo',
          stock: 20,
          prices: [149.9, 144.9, 139.9, 134.9, 129.9, 124.9],
        },
        {
          id: generateId(),
          name: 'Bermuda Casual',
          stock: 40,
          prices: [59.9, 56.9, 54.9, 52.9, 50.9, 48.9],
        },
        {
          id: generateId(),
          name: 'Blusa de Frio',
          stock: 15,
          prices: [119.9, 113.9, 109.9, 105.9, 101.9, 97.9],
        },
      ];
    }
    if (!clients || clients.length === 0) {
      clients = [
        {
          id: generateId(),
          name: 'Cliente Varejo',
          level: 1,
          debt: 0,
          history: [],
        },
        {
          id: generateId(),
          name: 'Cliente Fiel',
          level: 2,
          debt: 0,
          history: [],
        },
        {
          id: generateId(),
          name: 'Cliente Atacado',
          level: 6,
          debt: 0,
          history: [],
        },
      ];
    }
    if (!sales) {
      sales = [];
    }
    // Set default selected client to first on list
    if (clients.length > 0) {
      selectedClientId = clients[0].id;
    }
    saveAll();
  }

  /**
   * Save all data arrays into localStorage
   */
  function saveAll() {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    localStorage.setItem(STORAGE_KEYS.clients, JSON.stringify(clients));
    localStorage.setItem(STORAGE_KEYS.sales, JSON.stringify(sales));
  }

  /**
   * Generate a simple unique ID using timestamp and random suffix
   */
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
  }

  /**
   * Format number into Brazilian Real currency
   */
  function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  }

  /**
   * Initialize bottom navigation interactions
   */
  function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach((item) => {
      item.addEventListener('click', () => {
        navItems.forEach((i) => i.classList.remove('active'));
        item.classList.add('active');
        const pageId = item.getAttribute('data-page');
        showPage(pageId);
      });
    });
  }

  /**
   * Show the specified page and hide others
   */
  function showPage(pageId) {
    document.querySelectorAll('.page').forEach((page) => {
      page.classList.remove('active');
    });
    const page = document.getElementById(pageId);
    if (page) {
      page.classList.add('active');
    }
    // When changing page, re-render to reflect latest data
    if (pageId === 'homePage') {
      renderHome();
    } else if (pageId === 'productsPage') {
      renderProducts();
    } else if (pageId === 'clientsPage') {
      renderClients();
    } else if (pageId === 'salesPage') {
      resetSalesPage();
    }
  }

  /**
   * Render all sections that might need initial content
   */
  function renderAll() {
    renderHome();
    renderProducts();
    renderClients();
    resetSalesPage();
  }

  /**
   * Render home/dashboard page summary cards
   */
  function renderHome() {
    const container = document.querySelector('#homePage .dashboard-cards');
    if (!container) return;
    container.innerHTML = '';
    const cardsData = [
      {
        title: 'Produtos',
        value: products.length,
      },
      {
        title: 'Clientes',
        value: clients.length,
      },
      {
        title: 'Estoque total',
        value: products.reduce((sum, p) => sum + p.stock, 0),
      },
      {
        title: 'Dívida total',
        value: formatCurrency(clients.reduce((sum, c) => sum + c.debt, 0)),
      },
    ];
    cardsData.forEach((card) => {
      const div = document.createElement('div');
      div.className = 'dashboard-card';
      div.innerHTML = `<h3>${card.title}</h3><p>${card.value}</p>`;
      container.appendChild(div);
    });
  }

  /**
   * Render products table
   */
  function renderProducts() {
    const tbody = document.querySelector('#productsTable tbody');
    if (!tbody) return;
    tbody.innerHTML = '';
    products.forEach((p) => {
      const tr = document.createElement('tr');
      const priceLevels = p.prices
        .map((pr, idx) => `Nível ${idx + 1}: ${formatCurrency(pr)}`)
        .join('<br>');
      tr.innerHTML = `<td>${p.name}</td><td>${p.stock}</td><td>${priceLevels}</td>`;
      tbody.appendChild(tr);
    });
  }

  /**
   * Initialize event handlers for sales/PDV page
   */
  function initSalesPage() {
    // Populate client select
    const clientSelect = document.getElementById('clientSelect');
    function populateClientOptions() {
      clientSelect.innerHTML = '';
      clients.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name;
        if (c.id === selectedClientId) opt.selected = true;
        clientSelect.appendChild(opt);
      });
    }
    populateClientOptions();
    clientSelect.addEventListener('change', () => {
      selectedClientId = clientSelect.value;
      // reset cart when client changes
      cart = [];
      renderCart();
      renderProductResults('');
    });
    // Search input
    const searchInput = document.getElementById('productSearch');
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim().toLowerCase();
      renderProductResults(query);
    });
    // Finish sale buttons
    document.getElementById('finishCash').addEventListener('click', () => finalizeSale('cash'));
    document.getElementById('finishCredit').addEventListener('click', () => finalizeSale('credit'));
  }

  /**
   * Reset sales page (clears cart and repopulates clients list)
   */
  function resetSalesPage() {
    // repopulate clients options and select the current client if available
    const clientSelect = document.getElementById('clientSelect');
    if (clientSelect) {
      clientSelect.innerHTML = '';
      clients.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = c.name;
        if (c.id === selectedClientId) opt.selected = true;
        clientSelect.appendChild(opt);
      });
    }
    cart = [];
    document.getElementById('productSearch').value = '';
    renderProductResults('');
    renderCart();
  }

  /**
   * Render product search results for PDV
   */
  function renderProductResults(query) {
    const resultsContainer = document.getElementById('productResults');
    resultsContainer.innerHTML = '';
    if (!selectedClientId) return;
    const client = clients.find((c) => c.id === selectedClientId);
    const levelIndex = client ? client.level - 1 : 0;
    const filtered = products.filter((p) => p.name.toLowerCase().includes(query));
    filtered.forEach((product) => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'product-item';
      const infoDiv = document.createElement('div');
      infoDiv.className = 'info';
      const nameDiv = document.createElement('div');
      nameDiv.className = 'name';
      nameDiv.textContent = product.name;
      const priceDiv = document.createElement('div');
      priceDiv.className = 'price';
      priceDiv.textContent = formatCurrency(product.prices[levelIndex]);
      const stockDiv = document.createElement('div');
      stockDiv.className = 'stock';
      stockDiv.textContent = `Estoque: ${product.stock}`;
      infoDiv.appendChild(nameDiv);
      infoDiv.appendChild(priceDiv);
      infoDiv.appendChild(stockDiv);
      const addBtn = document.createElement('button');
      addBtn.className = 'add-btn';
      addBtn.innerHTML = '<span class="material-icons">add</span>';
      addBtn.title = 'Adicionar ao carrinho';
      addBtn.disabled = product.stock === 0;
      addBtn.addEventListener('click', () => {
        addToCart(product.id);
      });
      itemDiv.appendChild(infoDiv);
      itemDiv.appendChild(addBtn);
      resultsContainer.appendChild(itemDiv);
    });
  }

  /**
   * Add product to cart or increase quantity
   */
  function addToCart(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product || product.stock <= 0) return;
    const existing = cart.find((item) => item.productId === productId);
    if (existing) {
      if (existing.quantity < product.stock) {
        existing.quantity += 1;
      }
    } else {
      cart.push({ productId: productId, quantity: 1 });
    }
    renderCart();
  }

  /**
   * Change quantity for a cart item
   */
  function changeCartQuantity(productId, delta) {
    const product = products.find((p) => p.id === productId);
    const item = cart.find((it) => it.productId === productId);
    if (!item || !product) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
      // remove from cart
      cart = cart.filter((it) => it.productId !== productId);
    } else if (item.quantity > product.stock) {
      item.quantity = product.stock;
    }
    renderCart();
  }

  /**
   * Remove item from cart
   */
  function removeCartItem(productId) {
    cart = cart.filter((item) => item.productId !== productId);
    renderCart();
  }

  /**
   * Render cart table and total
   */
  function renderCart() {
    const tbody = document.querySelector('#cartTable tbody');
    const totalSpan = document.getElementById('cartTotal');
    tbody.innerHTML = '';
    let total = 0;
    const client = clients.find((c) => c.id === selectedClientId);
    const levelIndex = client ? client.level - 1 : 0;
    cart.forEach((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return;
      const price = product.prices[levelIndex];
      const subtotal = price * item.quantity;
      total += subtotal;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${product.name}</td>
        <td>
          <button class="btn small minus" data-id="${product.id}">-</button>
          <span class="qty">${item.quantity}</span>
          <button class="btn small plus" data-id="${product.id}">+</button>
        </td>
        <td>${formatCurrency(price)}</td>
        <td>${formatCurrency(subtotal)}</td>
        <td><button class="btn small remove" data-id="${product.id}"><span class="material-icons">delete</span></button></td>
      `;
      tbody.appendChild(tr);
    });
    totalSpan.textContent = formatCurrency(total).replace('R$', '').trim();
    // Attach event handlers for quantity buttons
    tbody.querySelectorAll('button.minus').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        changeCartQuantity(id, -1);
      });
    });
    tbody.querySelectorAll('button.plus').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        changeCartQuantity(id, 1);
      });
    });
    tbody.querySelectorAll('button.remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        removeCartItem(id);
      });
    });
  }

  /**
   * Finalize a sale (cash or credit/fiado)
   */
  function finalizeSale(type) {
    if (cart.length === 0) {
      alert('Carrinho vazio. Adicione produtos antes de finalizar a venda.');
      return;
    }
    const client = clients.find((c) => c.id === selectedClientId);
    if (!client) {
      alert('Selecione um cliente válido.');
      return;
    }
    // Compute total and update product stock
    let total = 0;
    const levelIndex = client.level - 1;
    const saleItems = [];
    for (const item of cart) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) continue;
      const price = product.prices[levelIndex];
      const subtotal = price * item.quantity;
      total += subtotal;
      // update stock
      product.stock -= item.quantity;
      if (product.stock < 0) product.stock = 0;
      saleItems.push({ productId: product.id, quantity: item.quantity, price });
    }
    // Create sale record
    const saleRecord = {
      id: generateId(),
      clientId: client.id,
      items: saleItems,
      total: total,
      type: type === 'credit' ? 'fiado' : 'vista',
      date: new Date().toISOString(),
    };
    sales.push(saleRecord);
    // Update client debt and history if credit sale
    if (type === 'credit') {
      client.debt += total;
      client.history.push({
        id: generateId(),
        type: 'sale',
        amount: total,
        date: saleRecord.date,
        description: `Compra no valor de ${formatCurrency(total)}`,
      });
    }
    saveAll();
    // Clear cart and refresh UI
    cart = [];
    renderCart();
    renderProducts();
    renderClients();
    renderHome();
    alert(type === 'credit' ? 'Venda fiado registrada com sucesso!' : 'Venda à vista registrada com sucesso!');
  }

  /**
   * Initialize clients page events (modal)
   */
  function initClientsPage() {
    const modal = document.getElementById('clientModal');
    const closeBtn = document.getElementById('closeClientModal');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
      });
    }
    window.addEventListener('click', (event) => {
      if (event.target === modal) {
        modal.style.display = 'none';
      }
    });
    // Payment button
    const paymentBtn = document.getElementById('receivePayment');
    paymentBtn.addEventListener('click', () => {
      handleReceivePayment();
    });
  }

  /**
   * Render clients table
   */
  function renderClients() {
    const tbody = document.querySelector('#clientsTable tbody');
    tbody.innerHTML = '';
    clients.forEach((client) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${client.name}</td>
        <td>${client.level}</td>
        <td>${formatCurrency(client.debt)}</td>
        <td><button class="btn primary view-client" data-id="${client.id}">Detalhes</button></td>
      `;
      tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button.view-client').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        openClientModal(id);
      });
    });
  }

  /**
   * Open client details modal
   */
  function openClientModal(clientId) {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;
    const modal = document.getElementById('clientModal');
    const nameEl = document.getElementById('modalClientName');
    const levelEl = document.getElementById('modalClientLevel');
    const debtEl = document.getElementById('modalClientDebt');
    const historyList = document.getElementById('clientHistory');
    nameEl.textContent = client.name;
    levelEl.textContent = client.level;
    debtEl.textContent = formatCurrency(client.debt);
    // Populate history
    historyList.innerHTML = '';
    const history = client.history.slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    history.forEach((h) => {
      const li = document.createElement('li');
      const date = new Date(h.date).toLocaleString('pt-BR');
      const typeLabel = h.type === 'sale' ? 'Venda' : 'Pagamento';
      const amountStr = formatCurrency(h.amount);
      li.textContent = `${date} - ${typeLabel}: ${amountStr}`;
      historyList.appendChild(li);
    });
    // Show modal
    modal.style.display = 'block';
    // Store current modal client ID for payment
    modal.setAttribute('data-client-id', clientId);
  }

  /**
   * Handle receiving payment for a client
   */
  function handleReceivePayment() {
    const modal = document.getElementById('clientModal');
    const clientId = modal.getAttribute('data-client-id');
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;
    const paymentInput = document.getElementById('paymentAmount');
    let amount = parseFloat(paymentInput.value);
    if (isNaN(amount) || amount <= 0) {
      alert('Informe um valor válido.');
      return;
    }
    if (amount > client.debt) {
      amount = client.debt;
    }
    client.debt -= amount;
    client.history.push({
      id: generateId(),
      type: 'payment',
      amount: amount,
      date: new Date().toISOString(),
      description: `Pagamento de ${formatCurrency(amount)}`,
    });
    saveAll();
    // Refresh modal and clients table
    paymentInput.value = '';
    openClientModal(clientId);
    renderClients();
    renderHome();
    alert('Pagamento recebido com sucesso!');
  }
})();
// PocketPulse Data & State Management
function initStorage() {
    if (!localStorage.getItem("pocketpulse_initialized")) {
        localStorage.removeItem("pocketpulse_tx");
        localStorage.removeItem("pocketpulse_goals");
        localStorage.removeItem("pocketpulse_start_bal");
        localStorage.removeItem("pocketpulse_card_config");
        localStorage.setItem("pocketpulse_initialized", "true");
    }
}
initStorage();

function getTransactions() {
    const stored = localStorage.getItem("pocketpulse_tx");
    return stored ? JSON.parse(stored) : [];
}

function saveTransactions(list) {
    localStorage.setItem("pocketpulse_tx", JSON.stringify(list));
    renderCurrentPage();
}

function getGoals() {
    const stored = localStorage.getItem("pocketpulse_goals");
    return stored ? JSON.parse(stored) : [];
}

function saveGoals(list) {
    localStorage.setItem("pocketpulse_goals", JSON.stringify(list));
    renderGoals();
}

function getStartingBalance() {
    const stored = localStorage.getItem("pocketpulse_start_bal");
    return stored !== null ? parseFloat(stored) : 0;
}

function updateStartingBalance(val) {
    const cleaned = String(val).replace(/[^0-9.-]/g, '');
    const num = parseFloat(cleaned);
    localStorage.setItem("pocketpulse_start_bal", isNaN(num) ? 0 : num);
    renderDashboard();
}

function formatINR(num) {
    return "₹" + Number(num).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

let currentHistoryFilter = 'all';

// Modal Controls
window.openOnboardingModal = function() {
    const modal = document.getElementById("onboarding-modal");
    if (modal) {
        const configStored = localStorage.getItem("pocketpulse_card_config");
        if (configStored) {
            const cfg = JSON.parse(configStored);
            document.getElementById("setup-bank").value = cfg.bank || "";
            document.getElementById("setup-card-type").value = cfg.cardType || "debit";
            document.getElementById("setup-card-digits").value = cfg.digits || "";
            document.getElementById("setup-amount").value = cfg.amount || getStartingBalance();
            
            const amountLabel = document.getElementById("amount-label");
            if (amountLabel) {
                amountLabel.textContent = cfg.cardType === "credit" ? "Credit Card Limit (₹)" : "Account Balance (₹)";
            }
        }
        modal.style.display = "flex";
    }
};

window.closeOnboardingModal = function() {
    const modal = document.getElementById("onboarding-modal");
    if (modal) modal.style.display = "none";
};

function checkOnboarding() {
    const cardData = localStorage.getItem("pocketpulse_card_config");
    const modal = document.getElementById("onboarding-modal");
    if (!cardData && modal) {
        modal.style.display = "flex";
    }
}

// 1. Render Dashboard
function renderDashboard() {
    const netBalanceEl = document.getElementById("net-balance");
    if (!netBalanceEl) return;

    const configStored = localStorage.getItem("pocketpulse_card_config");
    if (configStored) {
        const cardConfig = JSON.parse(configStored);
        const cardHeaderSpan = document.getElementById("card-bank-name");
        const cardTypeSpan = document.getElementById("card-type-label");
        const cardDotsSpan = document.getElementById("card-digits-label");

        if (cardHeaderSpan) cardHeaderSpan.textContent = cardConfig.bank;
        if (cardTypeSpan) cardTypeSpan.textContent = cardConfig.cardType.toUpperCase();
        if (cardDotsSpan) cardDotsSpan.textContent = cardConfig.digits;
    }

    const transactions = getTransactions();
    const startBal = getStartingBalance();
    const startInput = document.getElementById("starting-balance-input");
    if (startInput && document.activeElement !== startInput) {
        startInput.value = startBal;
    }

    let income = 0;
    let expense = 0;
    transactions.forEach(tx => {
        if (tx.type === "income") income += tx.amount;
        else expense += tx.amount;
    });

    const net = startBal + income - expense;

    netBalanceEl.textContent = formatINR(net);
    const widgetBal = document.getElementById("widget-total-balance");
    const cardBal = document.getElementById("card-available-balance");
    if (widgetBal) widgetBal.textContent = formatINR(net);
    if (cardBal) cardBal.textContent = formatINR(net);

    document.getElementById("total-income").textContent = "+" + formatINR(income);
    document.getElementById("total-expense").textContent = "-" + formatINR(expense);

    const txListEl = document.getElementById("transaction-list");
    if (txListEl) {
        if (transactions.length === 0) {
            txListEl.innerHTML = `<p style="color:#64748b; font-size:0.85rem; padding:0.5rem 0;">No entries yet. Go to Analytics to log your first transaction.</p>`;
        } else {
            txListEl.innerHTML = transactions.slice(0, 5).map(tx => `
                <div class="tx-row">
                    <div class="tx-info">
                        <div class="tx-badge ${tx.type === 'income' ? 'badge-income' : 'badge-expense'}">
                            ${tx.title.charAt(0).toUpperCase()}
                        </div>
                        <div class="tx-meta">
                            <strong>${tx.title}</strong>
                            <small>${tx.category} • ${tx.date}</small>
                        </div>
                    </div>
                    <div class="tx-right">
                        <span class="tx-amount ${tx.type === 'income' ? 'positive' : 'negative'}">
                            ${tx.type === 'income' ? '+' : '-'} ${formatINR(tx.amount)}
                        </span>
                        <button type="button" class="delete-tx-btn" onclick="deleteTransaction(${tx.id})" aria-label="Delete">✕</button>
                    </div>
                </div>
            `).join("");
        }
    }

    const savingsRate = income > 0 ? Math.max(0, Math.round(((income - expense) / income) * 100)) : 0;
    const pulseRate = document.getElementById("pulse-savings-rate");
    if (pulseRate) pulseRate.textContent = savingsRate + "%";

    const catTotals = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
        catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
    });
    let topCat = "—";
    let maxAmt = -1;
    Object.entries(catTotals).forEach(([cat, amt]) => {
        if (amt > maxAmt) { maxAmt = amt; topCat = cat; }
    });
    const pulseTopCat = document.getElementById("pulse-top-category");
    const pulseGoals = document.getElementById("pulse-goals-count");
    if (pulseTopCat) pulseTopCat.textContent = topCat;
    if (pulseGoals) pulseGoals.textContent = getGoals().length + " Milestones";
}

// 2. Render Analytics
function renderAnalytics() {
    const analyticsNetEl = document.getElementById("analytics-net");
    if (!analyticsNetEl) return;

    const transactions = getTransactions();
    const startBal = getStartingBalance();
    let income = 0;
    let expense = 0;
    const categoryTotals = {};
    const categoryDescriptions = {};

    const IDEAL_LIMITS = {
        "Food & Groceries": 15000,
        "Housing & Utilities": 25000,
        "Family & Kids": 12000,
        "Entertainment": 5000,
        "Transport": 6000,
        "Savings & Investments": 15000
    };

    Object.keys(IDEAL_LIMITS).forEach(cat => {
        categoryTotals[cat] = 0;
        categoryDescriptions[cat] = [];
    });

    transactions.forEach(tx => {
        if (tx.type === "income") {
            income += tx.amount;
        } else {
            expense += tx.amount;
            if (categoryTotals[tx.category] !== undefined) {
                categoryTotals[tx.category] += tx.amount;
                if (!categoryDescriptions[tx.category].includes(tx.title)) {
                    categoryDescriptions[tx.category].push(tx.title);
                }
            }
        }
    });

    const net = startBal + income - expense;
    analyticsNetEl.textContent = formatINR(net);
    document.getElementById("analytics-income").textContent = formatINR(income);
    document.getElementById("analytics-expense").textContent = formatINR(expense);

    const savingsRate = income > 0 ? Math.max(0, Math.round(((income - expense) / income) * 100)) : 0;
    document.getElementById("savings-rate-headline").textContent = `Current Savings Rate: ${savingsRate}%`;
    document.getElementById("savings-rate-subtext").textContent =
        income > 0
            ? `You have retained ${formatINR(Math.max(0, income - expense))} out of ${formatINR(income)} logged income.`
            : "Add income entries above to compute your live savings percentage.";

    renderSpendChart(categoryTotals, IDEAL_LIMITS);

    const gridEl = document.getElementById("category-breakdown-grid");
    if (gridEl) {
        gridEl.innerHTML = Object.entries(IDEAL_LIMITS).map(([cat, idealLimit], idx) => {
            const spent = categoryTotals[cat] || 0;
            const diff = idealLimit - spent;
            const pct = Math.min(100, Math.round((spent / idealLimit) * 100));

            let statusText = "";
            let barClass = idx % 2 === 1 ? "progress-fill lavender" : "progress-fill";

            if (spent > idealLimit) {
                barClass = "progress-fill coral";
                statusText = `<span class="text-coral">Over budget by ${formatINR(Math.abs(diff))}</span>`;
            } else {
                statusText = `<span class="text-lime">${formatINR(diff)} remaining</span>`;
            }

            const descs = categoryDescriptions[cat];
            const chipsHTML = descs.length > 0
                ? descs.map(d => `<span class="cat-chip">${d}</span>`).join("")
                : `<span class="cat-chip" style="color:#6b7280;">No entries yet</span>`;

            return `
                <article class="cat-card">
                    <div class="cat-top">
                        <span>${cat}</span>
                        <span>${formatINR(spent)}</span>
                    </div>
                    <div class="progress-track">
                        <div class="${barClass}" style="width: ${pct}%;"></div>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.8rem; margin-bottom:0.5rem;">
                        <small style="color:var(--text-muted);">Ideal limit: ${formatINR(idealLimit)}</small>
                        ${statusText}
                    </div>
                    <div class="cat-chips">${chipsHTML}</div>
                </article>
            `;
        }).join("");
    }
}

function renderSpendChart(categoryTotals, IDEAL_LIMITS) {
    const chartArea = document.getElementById("chart-area");
    if (!chartArea) return;

    const categories = Object.keys(IDEAL_LIMITS);
    const totalActual = Object.values(categoryTotals).reduce((a, b) => a + b, 0);

    if (totalActual === 0) {
        chartArea.innerHTML = `
            <div class="chart-empty-state">
                <p style="font-size:1.05rem; font-weight:700; margin-bottom:0.3rem;">No expenses logged yet</p>
                <p style="font-size:0.85rem;">Log an expense in Analytics to view your comparison graph.</p>
            </div>
        `;
        return;
    }

    let maxVal = 10000;
    categories.forEach(cat => {
        if (IDEAL_LIMITS[cat] > maxVal) maxVal = IDEAL_LIMITS[cat];
        if (categoryTotals[cat] > maxVal) maxVal = categoryTotals[cat];
    });

    chartArea.innerHTML = `
        <div class="bar-chart-grid">
            ${categories.map(cat => {
                const ideal = IDEAL_LIMITS[cat];
                const actual = categoryTotals[cat] || 0;
                const isOver = actual > ideal;
                const idealHeightPct = Math.max(8, Math.round((ideal / maxVal) * 100));
                const actualHeightPct = Math.max(8, Math.round((actual / maxVal) * 100));

                return `
                    <div class="chart-bar-group">
                        <div class="bars-pair">
                            <div class="bar ideal-bar" style="height: ${idealHeightPct}%;" title="Ideal Limit: ${formatINR(ideal)}"></div>
                            <div class="bar actual-bar ${isOver ? 'over-budget' : ''}" style="height: ${actualHeightPct}%;" title="Actual Spend: ${formatINR(actual)}"></div>
                        </div>
                        <div class="chart-category-label" title="${cat}">${cat.split(' ')[0]}</div>
                    </div>
                `;
            }).join("")}
        </div>
    `;
}

// 3. Render History Table
function renderHistoryTable() {
    const tbody = document.getElementById("history-table-body");
    if (!tbody) return;

    let transactions = getTransactions();
    if (currentHistoryFilter !== 'all') {
        transactions = transactions.filter(t => t.type === currentHistoryFilter);
    }

    if (transactions.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#6b7280; padding:1.75rem;">No transactions found.</td></tr>`;
        return;
    }

    tbody.innerHTML = transactions.map(tx => `
        <tr>
            <td style="color:var(--text-muted);">${tx.date}</td>
            <td><strong>${tx.title}</strong></td>
            <td>${tx.category}</td>
            <td><span style="padding:0.18rem 0.55rem; border-radius:6px; font-size:0.75rem; font-weight:700; background:${tx.type === 'income' ? '#dcfce7; color:#16a34a;' : '#fee2e2; color:#dc2626;'}">${tx.type.toUpperCase()}</span></td>
            <td><strong>${tx.type === 'income' ? '+' : '-'}${formatINR(tx.amount)}</strong></td>
            <td style="text-align: right;">
                <button type="button" class="delete-tx-btn" style="margin-left: auto;" onclick="deleteTransaction(${tx.id})">✕</button>
            </td>
        </tr>
    `).join("");
}

// 4. Render Goals
function renderGoals() {
    const goalsGrid = document.getElementById("goals-grid");
    if (!goalsGrid) return;

    const goals = getGoals();
    if (goals.length === 0) {
        goalsGrid.innerHTML = `
            <div style="grid-column: 1 / -1; background: var(--surface-card); border: 1px dashed var(--border-dark); border-radius: var(--radius-lg); padding: 2.5rem; text-align: center; color: var(--text-muted);">
                <p style="font-weight: 700; font-size: 1rem; margin-bottom: 0.3rem;">No savings milestones created yet</p>
                <p style="font-size: 0.85rem;">Use the form above to add your first savings goal and track your progress!</p>
            </div>
        `;
        return;
    }

    goalsGrid.innerHTML = goals.map(g => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        return `
            <article class="dark-card" style="background:var(--surface-card); border:1px solid var(--border-dark); border-radius:var(--radius-lg); padding:1.5rem;">
                <div class="cat-top">
                    <span>${g.name}</span>
                    <span class="text-lime">${pct}%</span>
                </div>
                <div class="progress-track" style="margin: 0.75rem 0;">
                    <div class="progress-fill" style="width: ${pct}%;"></div>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <small style="color:var(--text-muted);">${formatINR(g.saved)} of ${formatINR(g.target)}</small>
                    <button type="button" class="delete-tx-btn" onclick="deleteGoal(${g.id})">✕</button>
                </div>
            </article>
        `;
    }).join("");
}

window.deleteTransaction = function(id) {
    const updated = getTransactions().filter(tx => tx.id !== id);
    saveTransactions(updated);
};

window.deleteGoal = function(id) {
    const updated = getGoals().filter(g => g.id !== id);
    saveGoals(updated);
};

function renderCurrentPage() {
    renderDashboard();
    renderAnalytics();
    renderHistoryTable();
    renderGoals();
}

// Attach Event Listeners
document.addEventListener("DOMContentLoaded", () => {
    checkOnboarding();

    // Dynamic Amount Label in Onboarding Modal
    const cardTypeSelect = document.getElementById("setup-card-type");
    if (cardTypeSelect) {
        cardTypeSelect.addEventListener("change", (e) => {
            const label = document.getElementById("amount-label");
            if (label) {
                label.textContent = e.target.value === "credit" ? "Credit Card Limit (₹)" : "Account Balance (₹)";
            }
        });
    }

    // Onboarding Form Submit
    const onboardingForm = document.getElementById("onboarding-form");
    if (onboardingForm) {
        onboardingForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const bank = document.getElementById("setup-bank").value.trim();
            const cardType = document.getElementById("setup-card-type").value;
            const digits = document.getElementById("setup-card-digits").value.trim();
            const amount = parseFloat(document.getElementById("setup-amount").value);

            const config = { bank, cardType, digits, amount };
            localStorage.setItem("pocketpulse_card_config", JSON.stringify(config));
            localStorage.setItem("pocketpulse_start_bal", amount);

            closeOnboardingModal();
            renderCurrentPage();
        });
    }

    // Starting Balance Input
    const startInput = document.getElementById("starting-balance-input");
    if (startInput) {
        startInput.addEventListener("change", (e) => updateStartingBalance(e.target.value));
    }

    // Transaction Form (Analytics Page)
    const txForm = document.getElementById("tx-form");
    if (txForm) {
        txForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const title = document.getElementById("tx-title").value.trim();
            const amount = parseFloat(document.getElementById("tx-amount").value);
            const type = document.getElementById("tx-type").value;
            const category = document.getElementById("tx-category").value;

            if (!title || isNaN(amount) || amount <= 0) return;

            const today = new Date().toLocaleDateString("en-IN", { month: "short", day: "2-digit" });
            const newTx = { id: Date.now(), title, amount, type, category, date: today };

            const current = getTransactions();
            current.unshift(newTx);
            saveTransactions(current);
            txForm.reset();
        });
    }

    // History Filter Tabs
    const filterTabs = document.querySelectorAll(".filter-tab");
    if (filterTabs.length > 0) {
        filterTabs.forEach(tab => {
            tab.addEventListener("click", () => {
                filterTabs.forEach(t => t.classList.remove("active"));
                tab.classList.add("active");
                currentHistoryFilter = tab.getAttribute("data-filter");
                renderHistoryTable();
            });
        });
    }

    // Export CSV
    const exportBtn = document.getElementById("export-csv-btn");
    if (exportBtn) {
        exportBtn.addEventListener("click", () => {
            const transactions = getTransactions();
            let csv = "Date,Description,Category,Type,Amount\n";
            transactions.forEach(t => {
                csv += `"${t.date}","${t.title}","${t.category}","${t.type}",${t.amount}\n`;
            });
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'pocketpulse-ledger.csv';
            a.click();
        });
    }

    // Multi-Rule Budget Calculator (50/30/20, 60/20/20, 70/20/10)
    const calcForm = document.getElementById("budget-calc-form");
    if (calcForm) {
        calcForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const inc = parseFloat(document.getElementById("monthly-income-input").value);
            const modelSelect = document.getElementById("budget-model-select");
            const model = modelSelect ? modelSelect.value : "50-30-20";
            if (isNaN(inc) || inc <= 0) return;

            let r1 = 0.50, r2 = 0.30, r3 = 0.20;
            let l1 = "Needs (50%)", l2 = "Wants (30%)", l3 = "Savings (20%)";

            if (model === "60-20-20") {
                r1 = 0.60; r2 = 0.20; r3 = 0.20;
                l1 = "Fixed Needs (60%)"; l2 = "Wants (20%)"; l3 = "Savings (20%)";
            } else if (model === "70-20-10") {
                r1 = 0.70; r2 = 0.20; r3 = 0.10;
                l1 = "Living Expenses (70%)"; l2 = "Savings & Debt (20%)"; l3 = "Investments (10%)";
            }

            const b1 = document.getElementById("label-bucket-1");
            const b2 = document.getElementById("label-bucket-2");
            const b3 = document.getElementById("label-bucket-3");
            if (b1) b1.textContent = l1 + ":";
            if (b2) b2.textContent = l2 + ":";
            if (b3) b3.textContent = l3 + ":";

            document.getElementById("split-needs").textContent = formatINR(inc * r1);
            document.getElementById("split-wants").textContent = formatINR(inc * r2);
            document.getElementById("split-savings").textContent = formatINR(inc * r3);
        });
    }

    // Savings Goal Form
    const goalForm = document.getElementById("goal-form");
    if (goalForm) {
        goalForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById("goal-name").value.trim();
            const saved = parseFloat(document.getElementById("goal-saved").value);
            const target = parseFloat(document.getElementById("goal-target").value);
            if (!name || isNaN(saved) || isNaN(target) || target <= 0) return;
            const current = getGoals();
            current.push({ id: Date.now(), name, saved, target });
            saveGoals(current);
            goalForm.reset();
        });
    }

    renderCurrentPage();
});

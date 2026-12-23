/* =========================================================
   Expense Calculator - frontend demo interactions
   Shared by all five pages. Sample data only.
   Every feature checks for its own elements first, so this
   file runs safely on every page without errors.
   ========================================================= */
(function () {
    "use strict";

    const $ = (id) => document.getElementById(id);
    const STORAGE_KEY = "expenseCalculator.v1";

    /* ---------------- SAMPLE DATA ---------------- */
    const CATEGORY_COLORS = {
        Food: "#10b981",
        Travel: "#3b82f6",
        Shopping: "#8b5cf6",
        Education: "#f59e0b",
        Bills: "#ef4444",
        Healthcare: "#06b6d4",
        Entertainment: "#ec4899",
        Other: "#64748b"
    };

    const DEFAULT_EXPENSES = [
        { id: "EXP-1001", name: "Grocery Shopping", category: "Food", amount: 2450, payment: "UPI", date: "2026-12-17", description: "Weekly vegetables and dairy" },
        { id: "EXP-1002", name: "Metro Card Recharge", category: "Travel", amount: 500, payment: "UPI", date: "2026-12-17", description: "Monthly metro pass" },
        { id: "EXP-1003", name: "Electricity Bill", category: "Bills", amount: 3120, payment: "Net Banking", date: "2026-12-16", description: "November billing cycle" },
        { id: "EXP-1004", name: "Netflix Subscription", category: "Entertainment", amount: 649, payment: "Credit Card", date: "2026-12-15", description: "Standard plan" },
        { id: "EXP-1005", name: "Online Course - Udemy", category: "Education", amount: 1499, payment: "Credit Card", date: "2026-12-14", description: "Web development bundle" },
        { id: "EXP-1006", name: "Pharmacy Purchase", category: "Healthcare", amount: 860, payment: "Cash", date: "2026-12-13", description: "Vitamins and cough syrup" },
        { id: "EXP-1007", name: "Amazon Order", category: "Shopping", amount: 4299, payment: "Debit Card", date: "2026-12-12", description: "Headphones" },
        { id: "EXP-1008", name: "Dinner at Restaurant", category: "Food", amount: 1850, payment: "UPI", date: "2026-12-11", description: "Team dinner" },
        { id: "EXP-1009", name: "Cab to Airport", category: "Travel", amount: 1200, payment: "UPI", date: "2026-12-10", description: "Ola ride" },
        { id: "EXP-1010", name: "Internet Broadband", category: "Bills", amount: 999, payment: "Net Banking", date: "2026-12-09", description: "Monthly plan" },
        { id: "EXP-1011", name: "Movie Tickets", category: "Entertainment", amount: 700, payment: "UPI", date: "2026-12-08", description: "Weekend movie" },
        { id: "EXP-1012", name: "Stationery Items", category: "Shopping", amount: 380, payment: "Cash", date: "2026-12-07", description: "Notebooks and pens" }
    ];

    const DEFAULT_CATEGORIES = [
        { id: 1, name: "Food", description: "Groceries, dining out and daily meals", icon: "bi-cup-hot", color: "#10b981" },
        { id: 2, name: "Travel", description: "Commute, fuel, cabs and trips", icon: "bi-airplane", color: "#3b82f6" },
        { id: 3, name: "Shopping", description: "Clothing, electronics and household items", icon: "bi-bag", color: "#8b5cf6" },
        { id: 4, name: "Education", description: "Courses, books and learning material", icon: "bi-mortarboard", color: "#f59e0b" },
        { id: 5, name: "Bills", description: "Electricity, internet, rent and utilities", icon: "bi-receipt", color: "#ef4444" },
        { id: 6, name: "Healthcare", description: "Medicines, checkups and insurance", icon: "bi-heart-pulse", color: "#06b6d4" },
        { id: 7, name: "Entertainment", description: "Movies, subscriptions and outings", icon: "bi-controller", color: "#ec4899" },
        { id: 8, name: "Other", description: "Miscellaneous expenses", icon: "bi-three-dots", color: "#64748b" }
    ];

    
    
    

    /* ---------------- DATA STORE (shared across pages) ---------------- */
    const clone = (v) => JSON.parse(JSON.stringify(v));

    function loadStore() {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const data = JSON.parse(raw);
                if (data && Array.isArray(data.expenses) && Array.isArray(data.categories)) {
                    return data;
                }
            }
        } catch (err) {
            /* Corrupt or blocked storage: fall back to sample data */
        }
        return { expenses: clone(DEFAULT_EXPENSES), categories: clone(DEFAULT_CATEGORIES) };
    }

    const store = loadStore();

    function persist() {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
        } catch (err) {
            /* Storage blocked: changes last for this page only */
        }
    }

    function nextExpenseId() {
        const max = store.expenses.reduce((m, e) => {
            const n = parseInt(String(e.id).replace(/\D/g, ""), 10);
            return isNaN(n) ? m : Math.max(m, n);
        }, 1000);
        return "EXP-" + (max + 1);
    }

    /* ---------------- HELPERS ---------------- */
    const formatINR = (n) => "₹" + Number(n).toLocaleString("en-IN");

    const formatDate = (iso) => {
        const d = new Date(iso + "T00:00:00");
        return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    };

    const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) =>
        ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    const categoryColor = (name) => CATEGORY_COLORS[name] || "#64748b";

    const categoryBadge = (name) =>
        `<span class="cat-dot" style="background:${categoryColor(name)}"></span>${esc(name)}`;

    function showToast(message, type) {
        if (!window.bootstrap) return;
        const container = $("toastContainer");
        if (!container) return;
        const icon = type === "info" ? "bi-info-circle-fill" : "bi-check-circle-fill";
        const el = document.createElement("div");
        el.className = "toast align-items-center";
        el.setAttribute("role", "alert");
        el.innerHTML =
            '<div class="d-flex">' +
            '<div class="toast-body"><i class="bi ' + icon + ' me-2"></i>' + esc(message) + '</div>' +
            '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>' +
            '</div>';
        container.appendChild(el);
        const toast = new bootstrap.Toast(el, { delay: 2800 });
        toast.show();
        el.addEventListener("hidden.bs.toast", () => el.remove());
    }

    const modal = (id) => {
        const el = $(id);
        if (!el || !window.bootstrap) return { show() {}, hide() {} };
        return bootstrap.Modal.getOrCreateInstance(el);
    };

    /* ---------------- MOBILE SIDEBAR (every page) ---------------- */
    function initSidebar() {
        const sidebar = $("sidebar");
        const overlay = $("sidebarOverlay");
        const toggleBtn = $("sidebarToggle");
        if (!sidebar || !overlay || !toggleBtn) return;

        const openSidebar = () => { sidebar.classList.add("open"); overlay.classList.add("show"); };
        const closeSidebar = () => { sidebar.classList.remove("open"); overlay.classList.remove("show"); };

        toggleBtn.addEventListener("click", () => {
            sidebar.classList.contains("open") ? closeSidebar() : openSidebar();
        });
        overlay.addEventListener("click", closeSidebar);
    }

    /* ---------------- CHART OPTIONS ---------------- */
    function barOptions() {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: (ctx) => " " + formatINR(ctx.parsed.y) } }
            },
            scales: {
                x: { grid: { display: false }, ticks: { color: "#64748b" } },
                y: {
                    beginAtZero: true,
                    grid: { color: "#eef2f7" },
                    ticks: { color: "#64748b", callback: (v) => "₹" + (v / 1000) + "k" }
                }
            }
        };
    }

    function doughnutOptions(isDonut) {
        return {
            responsive: true,
            maintainAspectRatio: false,
            cutout: isDonut ? "68%" : "0%",
            plugins: {
                legend: {
                    position: "bottom",
                    labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, padding: 14, font: { size: 11 } }
                },
                tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${formatINR(ctx.parsed)}` } }
            }
        };
    }

    /* ---------------- PAGE 1: DASHBOARD (index.html) ---------------- */
    function initDashboard() {

    // Get actual Django database data
    function getDashboardData(id) {
        const element = $(id);

        if (!element) return [];

        try {
            return JSON.parse(element.textContent);
        } catch (error) {
            console.error("Dashboard data error:", error);
            return [];
        }
    }

    const monthlyLabels = getDashboardData("monthly-labels-data");
    const monthlyValues = getDashboardData("monthly-values-data").map(Number);

    const categoryLabels = getDashboardData("category-labels-data");
    const categoryValues = getDashboardData("category-values-data").map(Number);

    if (typeof Chart === "undefined") return;

    // Monthly Bar Chart
    const barCanvas = $("monthlyBarChart");

    if (barCanvas) {
        new Chart(barCanvas, {
            type: "bar",
            data: {
                labels: monthlyLabels,
                datasets: [{
                    label: "Expenses (₹)",
                    data: monthlyValues,
                    backgroundColor: monthlyValues.map((_, i) =>
                        i === monthlyValues.length - 1 ? "#059669" : "#a7f3d0"
                    ),
                    borderRadius: 8,
                    maxBarThickness: 42
                }]
            },
            options: barOptions()
        });
    }

    // Category Doughnut Chart
    const doughnutCanvas = $("categoryDoughnutChart");

    if (doughnutCanvas) {
        new Chart(doughnutCanvas, {
            type: "doughnut",
            data: {
                labels: categoryLabels,
                datasets: [{
                    data: categoryValues,
                    backgroundColor: categoryLabels.map(categoryColor),
                    borderWidth: 0
                }]
            },
            options: doughnutOptions(true)
        });
    }
}

    /* ---------------- PAGE 2: ADD EXPENSE (add-expense.html) ---------------- */
    function initAddExpense() {
    const form = $("expenseForm");
    if (!form) return;

    // Django handles form submission.
    // Do not use preventDefault() here.

    const resetBtn = $("resetExpenseBtn");

    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            form.classList.remove("was-validated");
            showToast("Form has been reset", "info");
        });
    }
}

    /* ---------------- PAGE 3: MANAGE EXPENSES (manage-expenses.html) ---------------- */



function initManageExpenses() {
    // Django database handles Manage Expenses.
    // No localStorage demo data here.
}
    /* ---------------- PAGE 4: CATEGORIES (categories.html) ---------------- */
    function initCategories() {
        const grid = $("categoryGrid");
        if (!grid) return;

        let editingId = null;
        let pendingDeleteId = null;

        function renderCategories() {
            grid.innerHTML = store.categories.map((c) => {
                const count = store.expenses.filter((e) => e.category === c.name).length;
                return `
            <div class="col-12 col-md-6 col-xl-4 col-xxl-3">
                <div class="card category-card">
                    <span class="category-icon" style="background:${esc(c.color)}1a;color:${esc(c.color)}">
                        <i class="bi ${esc(c.icon)}"></i>
                    </span>
                    <h6>${esc(c.name)}</h6>
                    <p>${esc(c.description)}</p>
                    <div class="category-meta">
                        <span>${count} expense${count !== 1 ? "s" : ""}</span>
                        <div class="category-actions d-flex gap-1">
                            <button class="btn btn-outline-secondary" data-cat-action="edit" data-id="${esc(c.id)}" title="Edit">
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-outline-danger" data-cat-action="delete" data-id="${esc(c.id)}" title="Delete">
                                <i class="bi bi-trash3"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>`;
            }).join("");
        }

        grid.addEventListener("click", (e) => {
            const btn = e.target.closest("button[data-cat-action]");
            if (!btn) return;
            const id = btn.dataset.id;
            const cat = store.categories.find((c) => String(c.id) === id);
            if (!cat) return;

            if (btn.dataset.catAction === "edit") {
                editingId = id;
                $("categoryModalTitle").textContent = "Edit Category";
                $("catName").value = cat.name;
                $("catDesc").value = cat.description;
                $("categorySubmitBtn").textContent = "Update Category";
                modal("categoryModal").show();
            } else {
                pendingDeleteId = id;
                $("deleteModalText").textContent =
                    `Category "${cat.name}" will be removed. Existing expenses will remain.`;
                modal("deleteModal").show();
            }
        });

        const addBtn = $("openAddCategoryBtn");
        if (addBtn) {
            addBtn.addEventListener("click", () => {
                editingId = null;
                $("categoryForm").reset();
                $("categoryForm").classList.remove("was-validated");
                $("categoryModalTitle").textContent = "Add Category";
                $("categorySubmitBtn").textContent = "Save Category";
                modal("categoryModal").show();
            });
        }

        const catForm = $("categoryForm");
        if (catForm) {
            catForm.addEventListener("submit", (e) => {
                e.preventDefault();
                catForm.classList.add("was-validated");
                const nameValue = $("catName").value.trim();
                if (!nameValue) return;

                const data = {
                    name: nameValue,
                    description: $("catDesc").value.trim() || "No description provided"
                };

                if (editingId) {
                    const cat = store.categories.find((c) => String(c.id) === editingId);
                    if (cat) Object.assign(cat, data);
                    showToast("Category updated successfully");
                } else {
                    const colors = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899"];
                    store.categories.push({
                        id: Date.now(),
                        ...data,
                        icon: "bi-tag",
                        color: colors[store.categories.length % colors.length]
                    });
                    showToast("Category added successfully");
                }

                persist();
                modal("categoryModal").hide();
                renderCategories();
            });
        }

        const confirmBtn = $("confirmDeleteBtn");
        if (confirmBtn) {
            confirmBtn.addEventListener("click", () => {
                if (!pendingDeleteId) return;
                store.categories = store.categories.filter((c) => String(c.id) !== pendingDeleteId);
                persist();
                pendingDeleteId = null;
                modal("deleteModal").hide();
                renderCategories();
                showToast("Deleted successfully");
            });
        }

        renderCategories();
    }

    /* ---------------- PAGE 5: EXPENSE REPORTS (reports.html) ---------------- */
    
/* ---------------- PAGE 5: EXPENSE REPORTS (reports.html) ---------------- */

function initReports() {

    // Django handles all report data and Chart.js graphs.
    // Do not initialize demo charts on this page.

    const exportBtn = $("exportReportBtn");

    if (exportBtn) {
        exportBtn.addEventListener("click", () => {

            const dailyLabels = JSON.parse(
                $("daily-labels-data").textContent
            );

            const dailyValues = JSON.parse(
                $("daily-values-data").textContent
            );

            const categoryLabels = JSON.parse(
                $("category-labels-data").textContent
            );

            const categoryValues = JSON.parse(
                $("category-values-data").textContent
            );

            let csv = "Report Type,Name,Amount\n";

            dailyLabels.forEach((label, index) => {
                csv += `Daily,${label},${dailyValues[index]}\n`;
            });

            categoryLabels.forEach((label, index) => {
                csv += `Category,${label},${categoryValues[index]}\n`;
            });

            const blob = new Blob([csv], {
                type: "text/csv;charset=utf-8;"
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "expense-report.csv";
            link.click();

            URL.revokeObjectURL(url);
        });
    }
}


    /* ---------------- BOOT ---------------- */
    document.addEventListener("DOMContentLoaded", () => {
        persist();
        initSidebar();
        initDashboard();
        initAddExpense();
        initManageExpenses();
        initCategories();
        initReports();
    });
})();

// Multi-Rule Budget Calculator Logic
const calcForm = document.getElementById("budget-calc-form");
if (calcForm) {
    calcForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const inc = parseFloat(document.getElementById("monthly-income-input").value);
        const model = document.getElementById("budget-model-select").value;
        if (isNaN(inc) || inc <= 0) return;

        let r1 = 0.50, r2 = 0.30, r3 = 0.20;
        let l1 = "Needs", l2 = "Wants", l3 = "Savings";

        if (model === "70-20-10") {
            r1 = 0.70; r2 = 0.20; r3 = 0.10;
            l1 = "Living Expenses (70%)"; l2 = "Savings & Debt (20%)"; l3 = "Investments (10%)";
        } else if (model === "60-20-20") {
            r1 = 0.60; r2 = 0.20; r3 = 0.20;
            l1 = "Fixed Costs (60%)"; l2 = "Wants (20%)"; l3 = "Savings (20%)";
        } else {
            l1 = `Needs (${r1 * 100}%)`; l2 = `Wants (${r2 * 100}%)`; l3 = `Savings (${r3 * 100}%)`;
        }

        document.getElementById("label-bucket-1").textContent = l1 + ":";
        document.getElementById("label-bucket-2").textContent = l2 + ":";
        document.getElementById("label-bucket-3").textContent = l3 + ":";

        document.getElementById("split-needs").textContent = formatINR(inc * r1);
        document.getElementById("split-wants").textContent = formatINR(inc * r2);
        document.getElementById("split-savings").textContent = formatINR(inc * r3);
    });
}

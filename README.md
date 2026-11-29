# FINTECH-APP
PocketPulse — Personal Finance & Card Management

PocketPulse is a sleek, modern, multi-page personal finance tracker and card management web application styled with an obsidian dark theme and vibrant neon lime/lavender accents. Built specifically for Indian Rupee (₹) tracking, it features a zero-state onboarding experience, real-time analytics, category budget tracking, ledger exports, and smart allocation calculators.


~Key Features

Interactive First-Time Onboarding & Card Management:

Captures your primary Bank Name, Card Type (Debit or Credit), Last 4 Digits, and Starting Balance/Credit Limit on initial launch.

Starts cleanly from ₹0.00 with zero predefined placeholder transactions.

Dedicated Manage Card modal on the dashboard lets you update card configurations at any time.

Live Dashboard Overview (index.html):

Displays real-time Net Personal Balance, Total Inflows, and Total Outflows in INR (₹).

Features a dynamic PocketPulse Card showcase widget alongside a crisp latest transactions feed.

Includes horizontal Account Health Metrics tracking Savings Efficiency, Primary Spend Category, and Active Milestones.

Analytics & Budget Tracking (analytics.html):

Streamlined transaction logger for recording Income (+) and Expenses (-) across predefined categories.

Live visual bar chart comparing Ideal Limits vs. Actual Spending with over-budget indicators.

Real-time category progress bars and savings percentage insights.

Complete Financial Ledger (history.html):

Filterable transaction history (All Entries, Income, Expenses) with individual row deletion.

One-click Export CSV functionality to download your complete ledger (pocketpulse-ledger.csv).

Financial Strategy & Savings Tools (tools.html):

Multi-Rule Budget Split Calculator: Simulate monthly income distributions across 50/30/20 (Balanced), 60/20/20 (Aggressive Savings), and 70/20/10 (High Living Costs) rules.

Savings Milestone Tracker: Create, monitor, and manage custom savings goals with live percentage progress bars.

~Project Structure

PocketPulse/
├── index.html       # Main dashboard, card showcase, health metrics & onboarding modal
├── analytics.html   # Transaction logger, cash flow summary & Ideal vs. Actual spend charts
├── history.html     # Filterable transaction ledger & CSV export tool
├── tools.html       # Multi-rule budget split calculator & savings milestones tracker
├── style.css        # Complete obsidian dark theme, neon accents & responsive grid layouts
├── app.js           # Client-side state management, localStorage persistence & UI rendering
└── README.md        # Project documentation


~Getting Started

Clone or Download the Repository:
Ensure all .html, .css, and .js files are located in the same root directory.

Launch the Application:

Open index.html directly in any modern web browser, or serve the folder using a local development server (such as VS Code Live Server or python -m http.server).

Complete Initial Setup:

Enter your bank name, card type, last 4 digits, and starting balance in the welcome modal.

Navigate to Analytics to start logging income and expenses.

~Built With

HTML5: Semantic multi-page architecture.

CSS3: Custom CSS variables, Flexbox, CSS Grid, and responsive media queries.

Vanilla JavaScript (ES6+): Zero-dependency DOM manipulation, localStorage state persistence, INR (en-IN) currency formatting, and CSV generation.

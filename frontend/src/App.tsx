
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  History,
  CreditCard,
  Settings as SettingsIcon,
  HelpCircle,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  MoreHorizontal,
  Eye,
  EyeOff,
  Menu,
  X,
  LogOut,
  ChevronDown,
} from "lucide-react";

import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
  useNavigate,
  type NavLinkRenderProps,
} from "react-router-dom";

import "./App.css";

import Deposit from "./pages/transactions/Deposit";
import Withdraw from "./pages/transactions/Withdraw";
import Transfer from "./pages/transactions/Transfer";
import Accounts from "./pages/dashboard/Accounts";
import Transactions from "./pages/transactions/Transactions";
import Cards from "./pages/dashboard/Cards";
import Settings from "./pages/dashboard/Settings";
import Support from "./pages/dashboard/Support";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import { useAuth } from "./context/AuthContext";

import {
  getAccounts,
  type Account,
} from "./services/accountService";

import {
  getTransactionHistory,
  type TransactionResponse,
} from "./services/transactionService";


const navigation = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/" },
  { label: "My Accounts", icon: Wallet, path: "/accounts" },
  { label: "Transactions", icon: History, path: "/transactions" },
  { label: "Transfers", icon: ArrowLeftRight, path: "/transfers" },
  { label: "Cards", icon: CreditCard, path: "/cards" },
];

const secondaryNavigation = [
  { label: "Settings", icon: SettingsIcon, path: "/settings" },
  { label: "Help & Support", icon: HelpCircle, path: "/support" },
];

type DashboardTransaction = TransactionResponse & {
  accountNumber: string;
};


function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [balanceVisible, setBalanceVisible] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<DashboardTransaction[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTransaction, setSelectedTransaction] =
  useState<DashboardTransaction | null>(null);

const [transactionMenuOpen, setTransactionMenuOpen] =
  useState(false);
 const [detailsTransaction, setDetailsTransaction] =
  useState<DashboardTransaction | null>(null);
  const closeSidebar = () => setSidebarOpen(false);

  // Load dashboard data
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const accountData = await getAccounts();
        setAccounts(accountData);

        const historyResults = await Promise.all(
          accountData.map(async (account) => {
            const history = await getTransactionHistory(account.id);

            return history.map((transaction) => ({
              ...transaction,
              accountNumber: account.accountNumber,
            }));
          })
        );

        const allTransactions = historyResults
          .flat()
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          );

        setTransactions(allTransactions);
      } catch (err: unknown) {
  const errorMessage =
    err instanceof Error
      ? err.message
      : "Unable to load dashboard information.";

  setError(errorMessage);
} finally {
  setLoading(false);
}
    };

    loadDashboardData();
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        profileRef.current &&
        !profileRef.current.contains(target)
      ) {
        setProfileOpen(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(target)
      ) {
        setNotificationOpen(false);
      }

      if (
        searchRef.current &&
        !searchRef.current.contains(target)
      ) {
        setSearchOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setNotificationOpen(false);
        setSearchOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Calculate total balance across all accounts.
  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance),
    0
  );

  // Calculate current month activity.
  const currentDate = new Date();

  const monthlyTransactions = transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.createdAt);

    return (
      transactionDate.getMonth() === currentDate.getMonth() &&
      transactionDate.getFullYear() === currentDate.getFullYear()
    );
  });

  const totalDeposits = monthlyTransactions
    .filter(
      (transaction) => transaction.transactionType === "DEPOSIT"
    )
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    );

  const totalOutgoing = monthlyTransactions
    .filter(
      (transaction) =>
        transaction.transactionType === "WITHDRAWAL" ||
        transaction.transactionType === "TRANSFER"
    )
    .reduce(
      (total, transaction) => total + Number(transaction.amount),
      0
    );

  const recentTransactions = transactions.slice(0, 5);

  const primaryAccount = accounts[0];

  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const handleLogout = () => {
  setProfileOpen(false);
  logout();
  navigate("/login", { replace: true });
};
  const handleSearchNavigation = (path: string) => {
  navigate(path);
  setSearchQuery("");
  setSearchOpen(false);
};
  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 17
      ? "Good afternoon"
      : "Good evening";

  return (
    <div className="app-container">

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <div className="brand">
          <div className="brand-icon">
            <Wallet size={23} />
          </div>

          <span>
            Ledger<span className="brand-highlight">Flow</span>
          </span>

          <button
            className="mobile-close"
            onClick={closeSidebar}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-heading">MENU</p>

          <nav className="navigation">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  to={item.path}
                  key={item.label}
                  end={item.path === "/"}
                  className={({ isActive }: NavLinkRenderProps) =>
                    `nav-item ${isActive ? "active" : ""}`
                  }
                  onClick={closeSidebar}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-section secondary-section">
          <p className="sidebar-heading">PREFERENCES</p>

          <nav className="navigation">
            {secondaryNavigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  to={item.path}
                  key={item.label}
                  className={({ isActive }: NavLinkRenderProps) =>
                    `nav-item ${isActive ? "active" : ""}`
                  }
                  onClick={closeSidebar}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-bottom">

          <div className="support-card">
            <div className="support-icon">
              <HelpCircle size={20} />
            </div>

            <h4>Need assistance?</h4>
            <p>Our support team is here to help you.</p>

            <button
              className="support-button"
              onClick={() => navigate("/support")}
            >
              Contact Support
            </button>
          </div>

          <div className="sidebar-profile">
            <div className="avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>

            <div className="profile-info">
              <strong>{user?.name || "User"}</strong>
              <span>Personal Account</span>
            </div>

            <button
              type="button"
              className="logout-icon"
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>

        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        {/* Topbar */}
<header className="topbar">

  <div className="topbar-left">
    <button
      className="mobile-menu"
      onClick={() => setSidebarOpen(true)}
    >
      <Menu size={22} />
    </button>

    <div>
      <p className="breadcrumb">Pages / Dashboard</p>
      <h2>Dashboard</h2>
    </div>
  </div>

  <div className="topbar-right">

    {/* Search */}
    <div className="search-box" ref={searchRef}>
      <Search size={18} />

      <input
        type="text"
        placeholder="Search pages..."
        value={searchQuery}
        onChange={(event) => {
          setSearchQuery(event.target.value);
          setSearchOpen(true);
        }}
        onFocus={() => setSearchOpen(true)}
      />

      <span>⌘ K</span>

      {searchOpen && (
        <div className="header-dropdown search-dropdown">
          <strong>Navigation</strong>

          {navigation
            .concat(secondaryNavigation)
            .filter((item) =>
              item.label
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
            )
            .map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.path}
                  className="dropdown-item"
                  onClick={() => handleSearchNavigation(item.path)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}

          {navigation
            .concat(secondaryNavigation)
            .filter((item) =>
              item.label
                .toLowerCase()
                .includes(searchQuery.toLowerCase())
            ).length === 0 && (
              <p className="dropdown-empty">
                No matching pages found.
              </p>
            )}
        </div>
      )}
    </div>

    {/* Notifications */}
    <div className="header-dropdown-wrapper" ref={notificationRef}>
      <button
        type="button"
        className="icon-button notification-button"
        onClick={() => {
          setNotificationOpen(!notificationOpen);
          setProfileOpen(false);
        }}
        aria-label="Notifications"
      >
        <Bell size={20} />
        <span className="notification-dot" />
      </button>

      {notificationOpen && (
        <div className="header-dropdown notification-dropdown">
          <strong>Notifications</strong>

          <div className="notification-content">
            <Bell size={22} />
            <p>No new notifications</p>
            <span>
              You're all caught up. Check back later.
            </span>
          </div>
        </div>
      )}
    </div>

    {/* Profile */}
    <div className="header-dropdown-wrapper" ref={profileRef}>
      <button
        type="button"
        className="topbar-profile"
        onClick={() => {
          setProfileOpen(!profileOpen);
          setNotificationOpen(false);
        }}
        aria-expanded={profileOpen}
      >
        <div className="avatar small-avatar">
          {(user?.name || "U").charAt(0).toUpperCase()}
        </div>

        <div className="topbar-user">
          <strong>{user?.name || "User"}</strong>
          <span>Personal</span>
        </div>

        <ChevronDown size={16} />
      </button>

      {profileOpen && (
        <div className="header-dropdown profile-dropdown">
          <div className="dropdown-user-info">
            <div className="avatar small-avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user?.name || "User"}</strong>
              <span>{user?.email || ""}</span>
            </div>
          </div>

          <div className="dropdown-divider" />

          <button
            type="button"
            className="dropdown-item logout-dropdown-item"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>

  </div>
</header>
        {/* Dashboard Content */}
        <div className="dashboard-content">

          {/* Welcome Section */}
          <section className="welcome-section">
            <div>
              <h1>
                {greeting}, {user?.name || "User"} <span>👋</span>
              </h1>

              <p>
                Here's what's happening with your money today.
              </p>
            </div>

            <div className="date-label">
              {currentDate.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
          </section>

          {/* Dashboard Error */}
          {error && (
            <div className="dashboard-error">
              {error}
            </div>
          )}

          {/* Overview Cards */}
          <section className="overview-grid">

            {/* Total Balance */}
            <div className="balance-card">

              <div className="balance-card-top">
                <div>
                  <span className="balance-label">
                    Total Account Balance
                  </span>

                  <button
                    className="visibility-button"
                    onClick={() => setBalanceVisible(!balanceVisible)}
                    aria-label={
                      balanceVisible ? "Hide balance" : "Show balance"
                    }
                  >
                    {balanceVisible ? (
                      <Eye size={17} />
                    ) : (
                      <EyeOff size={17} />
                    )}
                  </button>
                </div>

                <div className="balance-card-icon">
                  <Wallet size={23} />
                </div>
              </div>

              <h2 className="balance-amount">
                {loading
                  ? "Loading..."
                  : balanceVisible
                  ? formatCurrency(totalBalance)
                  : "₹ ••••••••"}
              </h2>

              <div className="balance-footer">
                <span className="balance-account">
                  {primaryAccount
                    ? `Account •••• ${primaryAccount.accountNumber.slice(-4)}`
                    : "No account available"}
                </span>

                <span className="balance-status">
                  <span className="status-dot" />
                  {accounts.length} Account{accounts.length !== 1 ? "s" : ""}
                </span>
              </div>

            </div>

            {/* Monthly Deposits */}
            <div className="overview-card">

              <div className="overview-card-top">
                <div className="overview-icon income-icon">
                  <ArrowDownLeft size={21} />
                </div>

                <span className="neutral-badge">
                  This month
                </span>
              </div>

              <p>Total Deposits</p>

              <h3>
                {loading ? "Loading..." : formatCurrency(totalDeposits)}
              </h3>

              <span className="overview-caption">
                Deposits this month
              </span>

            </div>

            {/* Monthly Outgoing */}
            <div className="overview-card">

              <div className="overview-card-top">
                <div className="overview-icon expense-icon">
                  <ArrowUpRight size={21} />
                </div>

                <span className="neutral-badge">
                  This month
                </span>
              </div>

              <p>Total Outgoing</p>

              <h3>
                {loading ? "Loading..." : formatCurrency(totalOutgoing)}
              </h3>

              <span className="overview-caption">
                Withdrawals and transfers this month
              </span>

            </div>

          </section>

          {/* Quick Actions */}
          <section className="quick-actions-section">

            <div className="section-heading">
              <div>
                <h3>Quick Actions</h3>
                <p>Manage your money with ease.</p>
              </div>
            </div>

            <div className="quick-actions">

              <button
                className="action-card"
                onClick={() => navigate("/deposit")}
              >
                <div className="action-icon deposit-action">
                  <Plus size={22} />
                </div>

                <div>
                  <strong>Deposit</strong>
                  <span>Add money to account</span>
                </div>

                <ArrowUpRight size={17} className="action-arrow" />
              </button>

              <button
                className="action-card"
                onClick={() => navigate("/withdraw")}
              >
                <div className="action-icon withdraw-action">
                  <ArrowUpRight size={22} />
                </div>

                <div>
                  <strong>Withdraw</strong>
                  <span>Take money out</span>
                </div>

                <ArrowUpRight size={17} className="action-arrow" />
              </button>

              <button
                className="action-card"
                onClick={() => navigate("/transfers")}
              >
                <div className="action-icon transfer-action">
                  <ArrowLeftRight size={22} />
                </div>

                <div>
                  <strong>Transfer</strong>
                  <span>Send money securely</span>
                </div>

                <ArrowUpRight size={17} className="action-arrow" />
              </button>

            </div>
          </section>

          {/* Recent Transactions */}
          <section className="transactions-section">

            <div className="section-heading transaction-heading">
              <div>
                <h3>Recent Transactions</h3>
                <p>Keep track of your latest account activity.</p>
              </div>

              <NavLink
                to="/transactions"
                className="view-all-button"
              >
                View all <ArrowUpRight size={16} />
              </NavLink>
            </div>

            <div className="transactions-table-wrapper">

              <table className="transactions-table">

                <thead>
                  <tr>
                    <th>TRANSACTION</th>
                    <th>DATE</th>
                    <th>TYPE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th></th>
                  </tr>
                </thead>

                <tbody>

                  {loading ? (
                    <tr>
                      <td colSpan={6}>
                        Loading transactions...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={6}>
                        Unable to load recent transactions.
                      </td>
                    </tr>
                  ) : recentTransactions.length > 0 ? (
                    recentTransactions.map((transaction) => {
                      const isDeposit =
                        transaction.transactionType === "DEPOSIT";

                      return (
                        <tr
                          key={`${transaction.accountNumber}-${transaction.transactionId}`}
                        >
                          <td>
                            <div className="transaction-name">

                              <div className="transaction-avatar">
                                {isDeposit
                                  ? "IN"
                                  : transaction.transactionType === "WITHDRAWAL"
                                  ? "OUT"
                                  : "TR"}
                              </div>

                              <div>
                                <strong>
                                  {transaction.transactionType}
                                </strong>

                                <span>
                                  Transaction #{transaction.transactionId} ·
                                  Account ••••{" "}
                                  {transaction.accountNumber.slice(-4)}
                                </span>
                              </div>

                            </div>
                          </td>

                          <td className="transaction-date">
                            {formatDate(transaction.createdAt)}
                          </td>

                          <td>
                            <span
                              className={`type-label ${transaction.transactionType.toLowerCase()}`}
                            >
                              {transaction.transactionType}
                            </span>
                          </td>

                          <td
                            className={`transaction-amount ${
                              isDeposit ? "positive" : ""
                            }`}
                          >
                            {isDeposit ? "+" : "-"}
                            {formatCurrency(Number(transaction.amount))}
                          </td>

                          <td>
                            <span
                              className={`transaction-status ${transaction.status.toLowerCase()}`}
                            >
                              {transaction.status}
                            </span>
                          </td>

                          <td>
                            <div className="transaction-menu-wrapper">
  <button
    type="button"
    className="more-button"
    aria-label="More options"
    onClick={() => {
      setSelectedTransaction(
        transactionMenuOpen &&
          selectedTransaction?.transactionId === transaction.transactionId
          ? null
          : transaction
      );

      setTransactionMenuOpen(
        !(
          transactionMenuOpen &&
          selectedTransaction?.transactionId === transaction.transactionId
        )
      );
    }}
  >
    <MoreHorizontal size={19} />
  </button>

  {transactionMenuOpen &&
    selectedTransaction?.transactionId === transaction.transactionId && (
      <div className="transaction-dropdown">
        <button
          type="button"
          onClick={() => {
            setDetailsTransaction(transaction);
            setTransactionMenuOpen(false);
          }}
        >
          View Details
        </button>

        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(
              String(transaction.transactionId)
            );
            setTransactionMenuOpen(false);
          }}
        >
          Copy Transaction ID
        </button>
      </div>
    )}
</div>
                          </td>

                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="empty-transactions">
                        No transactions available yet.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>
            </div>

          </section>

          {/* Footer */}
          <footer className="dashboard-footer">
            <span>
              © {currentDate.getFullYear()} LedgerFlow. All rights reserved.
            </span>

            <span>
              Secure banking experience{" "}
              <span className="footer-heart">♥</span>
            </span>
          </footer>
         {detailsTransaction && (
  <div
    className="transaction-modal-overlay"
    onClick={() => setDetailsTransaction(null)}
  >
    <div
      className="transaction-modal"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="transaction-modal-header">
        <h3>Transaction Details</h3>

        <button
          type="button"
          onClick={() => setDetailsTransaction(null)}
        >
          <X size={20} />
        </button>
      </div>

      <div className="transaction-detail-list">
        <div>
          <span>Transaction ID</span>
          <strong>#{detailsTransaction.transactionId}</strong>
        </div>

        <div>
          <span>Transaction Type</span>
          <strong>{detailsTransaction.transactionType}</strong>
        </div>

        <div>
          <span>Amount</span>
          <strong>
            {formatCurrency(Number(detailsTransaction.amount))}
          </strong>
        </div>

        <div>
          <span>Status</span>
          <strong>{detailsTransaction.status}</strong>
        </div>

        <div>
          <span>Account Number</span>
          <strong>
            •••• {detailsTransaction.accountNumber.slice(-4)}
          </strong>
        </div>

        <div>
          <span>Date</span>
          <strong>
            {formatDate(detailsTransaction.createdAt)}
          </strong>
        </div>
      </div>

      <button
        className="transaction-modal-close"
        onClick={() => setDetailsTransaction(null)}
      >
        Close
      </button>
    </div>
  </div>
)}
        </div>
      </main>
    </div>
  );
}


function PlaceholderPage({ title }: { title: string }) {
  return (
    <div style={{ padding: "40px" }}>
      <h1>{title}</h1>
      <p>This page will be implemented in the next steps.</p>
    </div>
  );
}


function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();

  return isAuthenticated ? (
    <>{children}</>
  ) : (
    <Navigate to="/login" replace />
  );
}


function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/accounts"
          element={
            <ProtectedRoute>
              <Accounts />
            </ProtectedRoute>
          }
        />

        <Route
          path="/deposit"
          element={
            <ProtectedRoute>
              <Deposit />
            </ProtectedRoute>
          }
        />

        <Route
          path="/withdraw"
          element={
            <ProtectedRoute>
              <Withdraw />
            </ProtectedRoute>
          }
        />

        <Route
          path="/transactions"
          element={
            <ProtectedRoute>
              <Transactions />
            </ProtectedRoute>
          }
        />

        <Route
          path="/transfers"
          element={
            <ProtectedRoute>
              <Transfer />
            </ProtectedRoute>
          }
        />

        <Route
          path="/cards"
          element={
            <ProtectedRoute>
              <Cards />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        <Route
          path="/support"
          element={
            <ProtectedRoute>
              <Support />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<PlaceholderPage title="Page Not Found" />}
        />

      </Routes>
    </BrowserRouter>
  );
}


export default App;


import { useCallback,useEffect, useState } from "react";
import {
  Wallet,
  Plus,
  MoreHorizontal,
  X,
  Copy,
  Eye,
} from "lucide-react";

import {
  getAccounts,
  createAccount,
  type Account,
} from "../../services/accountService";

import "./Accounts.css";
function getApiErrorMessage(error: unknown, fallback: string): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = error.response;

    if (
      typeof response === "object" &&
      response !== null &&
      "data" in response
    ) {
      const data = response.data;

      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        return data.message;
      }
    }
  }

  return fallback;
}
function Accounts() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const [selectedAccountMenu, setSelectedAccountMenu] =
    useState<number | null>(null);

  const [detailsAccount, setDetailsAccount] =
    useState<Account | null>(null);

  const [copiedAccountId, setCopiedAccountId] =
    useState<number | null>(null);

  const fetchAccounts = useCallback(async () => {
  try {
    const data = await getAccounts();
    setAccounts(data);
    setError("");
  } catch (err: unknown) {
    setError(
      getApiErrorMessage(
        err,
        "Unable to load your accounts. Please try again."
      )
    );
  } finally {
    setLoading(false);
  }
}, []);
useEffect(() => {
  void fetchAccounts();
}, [fetchAccounts]);
  // Close account menu when Escape is pressed.
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedAccountMenu(null);
        setDetailsAccount(null);
        setShowForm(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleCreateAccount = async () => {
    try {
      setCreating(true);
      setError("");

      const newAccount = await createAccount();

      setAccounts((previous) => [...previous, newAccount]);
      setShowForm(false);
    } catch (err: unknown) {
  setError(
    getApiErrorMessage(
      err,
      "Unable to create account. Please try again."
    )
  );
}
  };

  const handleCopyAccountNumber = async (account: Account) => {
    try {
      await navigator.clipboard.writeText(account.accountNumber);

      setCopiedAccountId(account.id);
      setSelectedAccountMenu(null);
    } catch {
      setError("Unable to copy account number. Please try again.");
    }
  };

  const combinedBalance = accounts.reduce(
    (total, account) => total + Number(account.balance),
    0
  );

  const formatBalance = (balance: number) =>
    Number(balance).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  return (
    <div className="accounts-page">

      {/* Page Header */}
      <div className="accounts-header">
        <div>
          <h1>My Accounts</h1>
          <p>Manage and monitor your banking accounts.</p>
        </div>

        <button
          className="create-account-button"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          Create Account
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="accounts-error">
          {error}
          <button
  onClick={() => {
    setLoading(true);
    setError("");
    void fetchAccounts();
  }}
>
  Retry
</button>
        </div>
      )}

      {/* Account Summary */}
      <div className="account-summary">
        <div className="account-summary-icon">
          <Wallet size={22} />
        </div>

        <div>
          <span>Total Accounts</span>
          <h2>{loading ? "..." : accounts.length}</h2>
        </div>

        <div className="account-summary-divider" />

        <div>
          <span>Combined Balance</span>
          <h2>
            {loading
              ? "..."
              : `₹${formatBalance(combinedBalance)}`}
          </h2>
        </div>
      </div>

      {/* Account Cards Heading */}
      <div className="accounts-section-heading">
        <div>
          <h2>Your Accounts</h2>
          <p>All your registered accounts in one place.</p>
        </div>
      </div>

      {/* Account Cards */}
      {loading ? (
        <p>Loading your accounts...</p>
      ) : accounts.length === 0 ? (
        <div className="accounts-empty">
          <Wallet size={35} />
          <h3>No accounts found</h3>
          <p>Create your first bank account to get started.</p>
        </div>
      ) : (
        <div className="accounts-grid">
          {accounts.map((account) => (
            <div className="account-card" key={account.id}>

              <div className="account-card-top">
                <div className="account-card-icon">
                  <Wallet size={22} />
                </div>

                <div className="account-options-wrapper">
                  <button
                    type="button"
                    className="account-more-button"
                    aria-label="Account options"
                    aria-expanded={
                      selectedAccountMenu === account.id
                    }
                    onClick={() => {
                      setSelectedAccountMenu(
                        selectedAccountMenu === account.id
                          ? null
                          : account.id
                      );
                    }}
                  >
                    <MoreHorizontal size={20} />
                  </button>

                  {selectedAccountMenu === account.id && (
                    <div className="account-options-menu">

                      <button
                        type="button"
                        onClick={() => {
                          setDetailsAccount(account);
                          setSelectedAccountMenu(null);
                        }}
                      >
                        <Eye size={16} />
                        View Details
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopyAccountNumber(account)
                        }
                      >
                        <Copy size={16} />
                        Copy Account Number
                      </button>

                    </div>
                  )}
                </div>
              </div>

              <span className="account-type">Bank Account</span>

              <h3>₹{formatBalance(account.balance)}</h3>

              <div className="account-card-footer">
                <span>
                  •••• {account.accountNumber.slice(-4)}
                </span>

                <span className="account-status">
                  Account #{account.id}
                </span>
              </div>

              {copiedAccountId === account.id && (
                <p className="account-copy-success">
                  Account number copied!
                </p>
              )}

            </div>
          ))}
        </div>
      )}

      {/* Create Account Modal */}
      {showForm && (
        <div
          className="account-modal-overlay"
          onClick={() => {
            if (!creating) setShowForm(false);
          }}
        >
          <div
            className="account-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="account-modal-header">
              <div>
                <h2>Create Account</h2>
                <p>Create a new bank account.</p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                aria-label="Close"
                disabled={creating}
              >
                <X size={20} />
              </button>
            </div>

            <p>
              A new account will be created using your
              bank's default account configuration.
            </p>

            <button
              className="create-account-submit"
              onClick={handleCreateAccount}
              disabled={creating}
            >
              {creating ? "Creating..." : "Create Account"}
            </button>
          </div>
        </div>
      )}

      {/* Account Details Modal */}
      {detailsAccount && (
        <div
          className="account-modal-overlay"
          onClick={() => setDetailsAccount(null)}
        >
          <div
            className="account-modal account-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="account-modal-header">
              <div>
                <h2>Account Details</h2>
                <p>Complete information about your account.</p>
              </div>

              <button
                type="button"
                onClick={() => setDetailsAccount(null)}
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="account-details-list">

              <div>
                <span>Account ID</span>
                <strong>{detailsAccount.id}</strong>
              </div>

              <div>
                <span>Account Number</span>
                <strong>{detailsAccount.accountNumber}</strong>
              </div>

              <div>
                <span>Account Type</span>
                <strong>Bank Account</strong>
              </div>

              <div>
                <span>Current Balance</span>
                <strong>
                  ₹{formatBalance(detailsAccount.balance)}
                </strong>
              </div>

            </div>

            <button
              className="create-account-submit"
              onClick={() =>
                handleCopyAccountNumber(detailsAccount)
              }
            >
              <Copy size={16} />
              Copy Account Number
            </button>

            <button
              className="account-details-close"
              onClick={() => setDetailsAccount(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default Accounts;

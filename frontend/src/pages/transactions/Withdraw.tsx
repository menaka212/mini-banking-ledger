
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Wallet, IndianRupee } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getAccounts, type Account } from "../../services/accountService";
import {
  withdrawMoney,
  type TransactionResponse,
} from "../../services/transactionService";
import "./Deposit.css";

function Withdraw() {
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<TransactionResponse | null>(null);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getAccounts();

        setAccounts(data);

        if (data.length > 0) {
          setAccountId(String(data[0].id));
        }
      } catch (err: any) {
        setError(
          err.response?.data?.message ||
          "Unable to load your accounts."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  const selectedAccount = accounts.find(
    (account) => String(account.id) === accountId
  );

  const availableBalance = selectedAccount?.balance ?? 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess(null);

    const withdrawalAmount = Number(amount);

    if (!amount.trim() || !Number.isFinite(withdrawalAmount)) {
      setError("Please enter a valid amount.");
      return;
    }

    if (withdrawalAmount <= 0) {
      setError("Withdrawal amount must be greater than zero.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
      setError("Please enter an amount with up to two decimal places.");
      return;
    }

    if (!accountId) {
      setError("Please select an account.");
      return;
    }

    if (withdrawalAmount > availableBalance) {
      setError("Insufficient balance.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await withdrawMoney(
        Number(accountId),
        withdrawalAmount
      );

      setSuccess(response);
      setAmount("");

      // Refresh account balances after successful withdrawal
      try {
        const updatedAccounts = await getAccounts();
        setAccounts(updatedAccounts);
      } catch {
        setError(
          "Withdrawal succeeded, but the balance could not be refreshed. Please reload the page."
        );
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Withdrawal failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="transaction-page">
      <button
        className="back-button"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      <div className="transaction-page-header">
        <div className="action-icon withdraw-action">
          <Wallet size={24} />
        </div>

        <div>
          <h1>Withdraw Money</h1>
          <p>Withdraw money from your banking account.</p>
        </div>
      </div>

      {error && (
        <p role="alert" style={{ color: "#dc2626" }}>
          {error}
        </p>
      )}

      {success && (
        <div
          role="status"
          style={{
            padding: "14px",
            marginBottom: "16px",
            background: "#ecfdf5",
            color: "#047857",
            borderRadius: "8px",
          }}
        >
          <strong>Withdrawal successful!</strong>
          <p>Transaction ID: {success.transactionId}</p>
          <p>Amount: ₹{Number(success.amount).toFixed(2)}</p>
          <p>Status: {success.status}</p>
        </div>
      )}

      <form className="transaction-form" onSubmit={handleSubmit}>
        <label htmlFor="account">Select Account</label>

        <select
          id="account"
          value={accountId}
          onChange={(event) => setAccountId(event.target.value)}
          disabled={loading || submitting || accounts.length === 0}
        >
          {loading ? (
            <option value="">Loading accounts...</option>
          ) : accounts.length === 0 ? (
            <option value="">No accounts available</option>
          ) : (
            accounts.map((account) => (
              <option key={account.id} value={account.id}>
                Account •••• {account.accountNumber.slice(-4)}
              </option>
            ))
          )}
        </select>

        <div>
          <label>Available Balance</label>
          <h3>
            {loading
              ? "Loading..."
              : `₹${availableBalance.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`}
          </h3>
        </div>

        <label htmlFor="amount">Withdrawal Amount</label>

        <div className="amount-input-wrapper">
          <IndianRupee size={19} />

          <input
            id="amount"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Enter amount"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            disabled={loading || submitting || accounts.length === 0}
            required
          />
        </div>

        <p className="form-hint">
          Your withdrawal amount cannot exceed your available balance.
        </p>

        <button
          type="submit"
          className="submit-transaction-button"
          disabled={
            loading ||
            submitting ||
            accounts.length === 0 ||
            !accountId
          }
        >
          {submitting ? "Processing..." : "Continue to Withdraw"}
        </button>
      </form>
    </div>
  );
}

export default Withdraw;

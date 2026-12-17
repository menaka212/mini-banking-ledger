
import { useEffect, useState } from "react";
import { ArrowLeft, Wallet, IndianRupee } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getAccounts, type Account } from "../../services/accountService";
import {
  depositMoney,
  type TransactionResponse,
} from "../../services/transactionService";
import "./Deposit.css";

function Deposit() {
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

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");
    setSuccess(null);

    const depositAmount = Number(amount);

    if (!amount.trim() || !Number.isFinite(depositAmount)) {
      setError("Please enter a valid amount.");
      return;
    }

    if (depositAmount <= 0) {
      setError("Deposit amount must be greater than zero.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
      setError("Please enter an amount with up to two decimal places.");
      return;
    }

    if (depositAmount > 1000000) {
      setError("Maximum deposit amount is ₹10,00,000.");
      return;
    }

    if (!accountId) {
      setError("Please select an account.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await depositMoney(
        Number(accountId),
        depositAmount
      );

      setSuccess(response);
      setAmount("");

      // Refresh account balances after successful deposit
      const updatedAccounts = await getAccounts();
      setAccounts(updatedAccounts);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Deposit failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedAccount = accounts.find(
    (account) => String(account.id) === accountId
  );

  return (
    <div className="transaction-page">
      <button
        className="back-button"
        onClick={() => navigate("/")}
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <div className="transaction-page-header">
        <div className="action-icon deposit-action">
          <Wallet size={24} />
        </div>

        <div>
          <h1>Deposit Money</h1>
          <p>Add money to your banking account.</p>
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
          <strong>Deposit successful!</strong>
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

        {selectedAccount && (
          <p className="form-hint">
            Available balance: ₹
            {selectedAccount.balance.toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}
          </p>
        )}

        <label htmlFor="amount">Deposit Amount</label>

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
          Enter the amount you want to deposit.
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
          {submitting ? "Processing..." : "Continue to Deposit"}
        </button>
      </form>
    </div>
  );
}

export default Deposit;

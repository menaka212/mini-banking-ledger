
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowLeftRight,
  IndianRupee,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./Deposit.css";

import { getAccounts, type Account } from "../../services/accountService";
import { transferMoney } from "../../services/transactionService";

function Transfer() {
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountId, setAccountId] = useState("");
  const [receiverAccount, setReceiverAccount] = useState("");
  const [amount, setAmount] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const data = await getAccounts();
        setAccounts(data);

        if (data.length > 0) {
          setAccountId(String(data[0].id));
        }
      } catch {
        setError("Unable to load your accounts. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadAccounts();
  }, []);

  const selectedAccount = accounts.find(
    (account) => String(account.id) === accountId
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const transferAmount = Number(amount);

    if (!accountId) {
      setError("Please select your sender account.");
      return;
    }

    if (!receiverAccount.trim()) {
      setError("Please enter the receiver account number.");
      return;
    }

    if (!/^\d{12}$/.test(receiverAccount)) {
      setError("Receiver account number must contain exactly 12 digits.");
      return;
    }

    if (!amount.trim() || !Number.isFinite(transferAmount)) {
      setError("Please enter a valid amount.");
      return;
    }

    if (transferAmount <= 0) {
      setError("Transfer amount must be greater than zero.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
      setError("Please enter an amount with up to two decimal places.");
      return;
    }

    if (selectedAccount && transferAmount > selectedAccount.balance) {
      setError("Insufficient balance.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await transferMoney(
        Number(accountId),
        receiverAccount,
        transferAmount
      );

      setSuccess(
        `Transfer successful! Transaction ID: ${result.transactionId}`
      );

      setAmount("");
      setReceiverAccount("");

      const updatedAccounts = await getAccounts();
      setAccounts(updatedAccounts);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Transfer failed. Please check the account details and try again."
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
        <div className="action-icon transfer-action">
          <ArrowLeftRight size={24} />
        </div>

        <div>
          <h1>Transfer Money</h1>
          <p>Send money securely to another account.</p>
        </div>
      </div>

      <form className="transaction-form" onSubmit={handleSubmit}>
        <label htmlFor="senderAccount">From Account</label>

        {loading ? (
          <p className="form-hint">Loading your accounts...</p>
        ) : accounts.length === 0 ? (
          <p className="form-hint">
            No accounts found. Please create an account first.
          </p>
        ) : (
          <>
            <select
              id="senderAccount"
              value={accountId}
              onChange={(event) => setAccountId(event.target.value)}
              required
            >
              {accounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.accountNumber}
                </option>
              ))}
            </select>

            {selectedAccount && (
              <p className="form-hint">
                Available balance: ₹
                {selectedAccount.balance.toLocaleString("en-IN")}
              </p>
            )}
          </>
        )}

        <label htmlFor="receiverAccount">
          Receiver Account Number
        </label>

        <input
          id="receiverAccount"
          type="text"
          inputMode="numeric"
          maxLength={12}
          placeholder="Enter 12-digit account number"
          value={receiverAccount}
          onChange={(event) =>
            setReceiverAccount(event.target.value.replace(/\D/g, ""))
          }
          required
        />

        <label htmlFor="amount">Transfer Amount</label>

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
            required
          />
        </div>

        <p className="form-hint">
          Make sure the receiver account number is correct.
        </p>

        {error && (
          <p className="form-error">{error}</p>
        )}

        {success && (
          <p className="form-success">{success}</p>
        )}

        <button
          type="submit"
          className="submit-transaction-button"
          disabled={loading || submitting || accounts.length === 0}
        >
          {submitting ? "Processing Transfer..." : "Continue to Transfer"}
        </button>
      </form>
    </div>
  );
}

export default Transfer;

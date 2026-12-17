
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Filter,
} from "lucide-react";
import "./Transactions.css";

import { getAccounts, type Account } from "../../services/accountService";
import {
  getTransactionHistory,
  type TransactionResponse,
} from "../../services/transactionService";

type Transaction = TransactionResponse & {
  accountNumber: string;
};

function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        setLoading(true);
        setError("");

        const accounts: Account[] = await getAccounts();

        const historyResults = await Promise.all(
          accounts.map(async (account) => {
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
      } catch (err: any) {
        setError(
          err.response?.data?.message ||
            "Unable to load transactions. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadTransactions();
  }, []);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesSearch =
        String(transaction.transactionId).includes(search) ||
        transaction.accountNumber.includes(search);

      const matchesType =
        typeFilter === "ALL" ||
        transaction.transactionType === typeFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        transaction.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [transactions, search, typeFilter, statusFilter]);

  const formatAmount = (transaction: Transaction) => {
    const prefix =
      transaction.transactionType === "DEPOSIT" ? "+" : "-";

    return `${prefix}₹${Number(transaction.amount).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="transactions-page">
      <div className="transactions-page-header">
        <div>
          <h1>Transactions</h1>
          <p>View and manage all your account transactions.</p>
        </div>
      </div>

      <div className="transaction-stat-grid">
        <div className="transaction-stat-card">
          <div className="transaction-stat-icon deposit-stat">
            <ArrowDownLeft size={21} />
          </div>
          <span>Total Transactions</span>
          <h2>{transactions.length}</h2>
        </div>

        <div className="transaction-stat-card">
          <div className="transaction-stat-icon withdrawal-stat">
            <ArrowUpRight size={21} />
          </div>
          <span>Completed</span>
          <h2>
            {transactions.filter((t) => t.status === "COMPLETED").length}
          </h2>
        </div>

        <div className="transaction-stat-card">
          <div className="transaction-stat-icon transfer-stat">
            <ArrowLeftRight size={21} />
          </div>
          <span>Pending</span>
          <h2>
            {transactions.filter((t) => t.status === "PENDING").length}
          </h2>
        </div>
      </div>

      <div className="transactions-list-card">
        <div className="transactions-list-header">
          <div>
            <h2>Transaction History</h2>
            <p>{filteredTransactions.length} transactions found</p>
          </div>
        </div>

        <div className="transaction-filters">
          <div className="transaction-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by transaction ID or account number..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="transaction-filter-control">
            <Filter size={17} />

            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="ALL">All Types</option>
              <option value="DEPOSIT">Deposit</option>
              <option value="WITHDRAWAL">Withdrawal</option>
              <option value="TRANSFER">Transfer</option>
            </select>
          </div>

          <select
            className="status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="COMPLETED">Completed</option>
            <option value="PENDING">Pending</option>
            <option value="FAILED">Failed</option>
          </select>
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
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="empty-transactions">
                    Loading transactions...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={5} className="empty-transactions">
                    {error}
                  </td>
                </tr>
              ) : filteredTransactions.length > 0 ? (
                filteredTransactions.map((transaction) => (
                  <tr key={`${transaction.accountNumber}-${transaction.transactionId}`}>
                    <td>
                      <div className="transaction-name">
                        <div className="transaction-avatar">
                          {transaction.transactionType === "DEPOSIT"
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
                            ID: {transaction.transactionId} · Account:{" "}
                            {transaction.accountNumber}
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
                        transaction.transactionType === "DEPOSIT"
                          ? "positive"
                          : ""
                      }`}
                    >
                      {formatAmount(transaction)}
                    </td>

                    <td>
                      <span
                        className={`transaction-status ${transaction.status.toLowerCase()}`}
                      >
                        {transaction.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="empty-transactions">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Transactions;

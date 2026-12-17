
import { useState } from "react";
import {
  CreditCard,
  Eye,
  EyeOff,
  Copy,
  Snowflake,
  ShieldCheck,
  Wifi,
  Plus,
} from "lucide-react";
import "./Cards.css";
import { useAuth } from "../../context/AuthContext";
function Cards() {
  const [showNumber, setShowNumber] = useState(false);
  const [isFrozen, setIsFrozen] = useState(false);
  const { user } = useAuth();
  const cardHolder = user?.email?.split("@")[0] || "CARD HOLDER";
  const cardNumber = "4582 9012 3456 4829";
  const [showAddCardMessage, setShowAddCardMessage] = useState(false);
  const [freezeMessage, setFreezeMessage] = useState("");
  const copyCardNumber = async () => {
    try {
      await navigator.clipboard.writeText(cardNumber);
      alert("Card number copied successfully.");
    } catch {
      alert("Unable to copy card number.");
    }
  };

  return (
    <div className="cards-page">
      <div className="cards-page-header">
        <div>
          <h1>My Cards</h1>
          <p>Manage your virtual banking cards and security settings.</p>
        </div>
        {showAddCardMessage && (
  <div className="card-demo-message">
    <span>
      Card creation is currently a demo feature. Real card issuance
      is not supported yet.
    </span>

    <button onClick={() => setShowAddCardMessage(false)}>
      Got it
    </button>
  </div>
)}
        <button
  className="add-card-button"
  onClick={() => setShowAddCardMessage(true)}
>
  <Plus size={18} />
  Add New Card
</button>
      </div>

      <div className="cards-content-grid">
        <section className="my-card-section">
          <div className="cards-section-heading">
            <h2>Your Virtual Card</h2>
            <span className={isFrozen ? "card-frozen-badge" : "card-active-badge"}>
              {isFrozen ? "Frozen" : "Active"}
            </span>
          </div>

          <div className={`virtual-card ${isFrozen ? "frozen-card" : ""}`}>
            <div className="virtual-card-top">
              <div className="card-brand">
                <div className="card-brand-icon">
                  <CreditCard size={23} />
                </div>
                <span>LedgerFlow</span>
              </div>

              <span className="card-chip">DEBIT</span>
            </div>

            <div className="card-chip-area">
              <div className="sim-chip" />
              <Wifi size={23} />
            </div>

            <div className="virtual-card-number">
              {showNumber ? cardNumber : "•••• •••• •••• 4829"}
            </div>

            <div className="virtual-card-bottom">
              <div>
                <span>CARD HOLDER</span>
                <strong>{cardHolder.toUpperCase()}</strong>
              </div>

              <div>
                <span>VALID THRU</span>
                <strong>12/29</strong>
              </div>

              <div className="visa-logo">VISA</div>
            </div>

            {isFrozen && (
              <div className="frozen-overlay">
                <Snowflake size={30} />
                <strong>CARD FROZEN</strong>
              </div>
            )}
          </div>

          <div className="card-actions">
            <button
              onClick={() => setShowNumber(!showNumber)}
              className="card-action-button"
            >
              {showNumber ? <EyeOff size={17} /> : <Eye size={17} />}
              {showNumber ? "Hide Number" : "Show Number"}
            </button>

            <button
              onClick={copyCardNumber}
              className="card-action-button"
            >
              <Copy size={17} />
              Copy Number
            </button>

            <button
              onClick={() => {
  const newFrozenState = !isFrozen;

  setIsFrozen(newFrozenState);
  setFreezeMessage(
    newFrozenState
      ? "Your demo card has been frozen."
      : "Your demo card has been unfrozen."
  );
}}
              className={`card-action-button ${isFrozen ? "unfreeze-action" : "freeze-action"}`}
            >
              <Snowflake size={17} />
              {isFrozen ? "Unfreeze Card" : "Freeze Card"}
            </button>
          </div>
          {freezeMessage && (
  <div className="card-freeze-message">
    <span>{freezeMessage}</span>
    <button onClick={() => setFreezeMessage("")}>
      Dismiss
    </button>
  </div>
)}
        </section>

        <section className="card-details-section">
          <h2>Card Details</h2>

          <div className="card-details-box">
            <div className="card-detail-row">
              <span>Card Type</span>
              <strong>Virtual Debit Card</strong>
            </div>

            <div className="card-detail-row">
              <span>Cardholder</span>
              <strong>{cardHolder.toUpperCase()}</strong>
            </div>

            <div className="card-detail-row">
              <span>Card Number</span>
              <strong>•••• 4829</strong>
            </div>

            <div className="card-detail-row">
              <span>Expiry Date</span>
              <strong>12/29</strong>
            </div>

            <div className="card-detail-row">
              <span>Linked Account</span>
              <strong>•••• 4829</strong>
            </div>

            <div className="card-detail-row">
              <span>Card Status</span>
              <strong className={isFrozen ? "frozen-text" : "active-text"}>
                {isFrozen ? "Frozen" : "Active"}
              </strong>
            </div>
          </div>

          <div className="card-security-note">
            <ShieldCheck size={22} />
            <div>
              <strong>Your card is protected</strong>
              <p>
                Keep your card details private. Freeze your card immediately
                if you notice suspicious activity.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Cards;
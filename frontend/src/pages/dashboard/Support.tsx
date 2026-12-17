
import { useMemo, useState } from "react";
import {
  Search,
  MessageCircle,
  CreditCard,
  ArrowLeftRight,
  ShieldCheck,
  UserRound,
  ChevronDown,
  ChevronUp,
  Send,
  Headphones,
  Clock,
  CheckCircle,
} from "lucide-react";
import "./Support.css";

const faqs = [
  {
    category: "Accounts",
    question: "How can I create a new bank account?",
    answer:
      "Open the Accounts page and select Create Account. Choose your account type and submit the request. Your account will appear in your account list.",
  },
  {
    category: "Accounts",
    question: "How can I check my account balance?",
    answer:
      "Visit the Dashboard or Accounts page to view your available account balance.",
  },
  {
    category: "Transactions",
    question: "How can I view my transaction history?",
    answer:
      "Open the Transactions page. You can search transactions and filter them by transaction type or status.",
  },
  {
    category: "Transactions",
    question: "What happens if a transfer fails?",
    answer:
      "A failed transfer should not be treated as completed. Check your transaction history for its status. If the issue remains unresolved, contact support with the transaction reference.",
  },
  {
    category: "Cards",
    question: "How can I freeze my debit card?",
    answer:
      "Open the Cards page and select Freeze Card. The card status will change to Frozen in the current demonstration interface.",
  },
  {
    category: "Security",
    question: "How can I change my password?",
    answer:
      "Open Settings and use the Security section to enter your current password and new password.",
  },
  {
    category: "Security",
    question: "What should I do if I notice suspicious activity?",
    answer:
      "Secure your account immediately. Change your password, freeze your card if necessary, and contact support with the details of the suspicious activity.",
  },
];

const categories = [
  {
    name: "Account Issues",
    description: "Account creation, balance and account details",
    icon: UserRound,
  },
  {
    name: "Transactions",
    description: "Deposits, withdrawals and transfers",
    icon: ArrowLeftRight,
  },
  {
    name: "Card Support",
    description: "Card status and card-related issues",
    icon: CreditCard,
  },
  {
    name: "Security",
    description: "Password, login and account security",
    icon: ShieldCheck,
  },
];

function Support() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const [ticket, setTicket] = useState({
    category: "",
    subject: "",
    description: "",
    priority: "Medium",
  });

  const [submitted, setSubmitted] = useState(false);

  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesSearch =
        faq.question.toLowerCase().includes(search.toLowerCase()) ||
        faq.answer.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === "All" || faq.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory]);

  const handleTicketChange = (
    field: keyof typeof ticket,
    value: string
  ) => {
    setTicket((previous) => ({
      ...previous,
      [field]: value,
    }));
    setSubmitted(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!ticket.category) {
      alert("Please select a support category.");
      return;
    }

    if (ticket.subject.trim().length < 5) {
      alert("Subject must contain at least 5 characters.");
      return;
    }

    if (ticket.description.trim().length < 15) {
      alert("Please provide at least 15 characters in the description.");
      return;
    }

    const ticketReference = `LF-${Date.now().toString().slice(-8)}`;

    setSubmitted(true);

    alert(
      `Support request submitted successfully!\nReference: ${ticketReference}`
    );

    setTicket({
      category: "",
      subject: "",
      description: "",
      priority: "Medium",
    });
  };

  return (
    <div className="support-page">
      <section className="support-hero">
        <div className="support-hero-content">
          <span className="support-eyebrow">LEDGERFLOW HELP CENTRE</span>
          <h1>How can we help you?</h1>
          <p>
            Find answers to common banking questions or submit a support
            request.
          </p>

          <div className="support-search">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search for help..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="support-hero-icon">
          <Headphones size={100} strokeWidth={1.2} />
        </div>
      </section>

      <section className="support-categories">
        <div className="support-section-heading">
          <h2>Browse by Category</h2>
          <p>Choose a topic to find relevant answers.</p>
        </div>

        <div className="support-category-grid">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <button
                className="support-category-card"
                key={category.name}
                onClick={() => {
                  const categoryMap: Record<string, string> = {
                    "Account Issues": "Accounts",
                    Transactions: "Transactions",
                    "Card Support": "Cards",
                    Security: "Security",
                  };

                  setActiveCategory(categoryMap[category.name]);
                  document
                    .getElementById("faq-section")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <div className="support-category-icon">
                  <Icon size={23} />
                </div>
                <strong>{category.name}</strong>
                <p>{category.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      <div className="support-main-grid">
        <section className="faq-section" id="faq-section">
          <div className="support-section-heading">
            <h2>Frequently Asked Questions</h2>
            <p>Answers to common questions about LedgerFlow.</p>
          </div>

          <div className="faq-filters">
            {["All", "Accounts", "Transactions", "Cards", "Security"].map(
              (category) => (
                <button
                  key={category}
                  className={
                    activeCategory === category ? "active-faq-filter" : ""
                  }
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              )
            )}
          </div>

          <div className="faq-list">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq, index) => (
                <div className="faq-item" key={faq.question}>
                  <button
                    className="faq-question"
                    onClick={() =>
                      setExpandedFaq(expandedFaq === index ? null : index)
                    }
                  >
                    <span>{faq.question}</span>
                    {expandedFaq === index ? (
                      <ChevronUp size={19} />
                    ) : (
                      <ChevronDown size={19} />
                    )}
                  </button>

                  {expandedFaq === index && (
                    <div className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="faq-empty">
                <Search size={25} />
                <p>No matching questions found.</p>
                <span>Try another search term or category.</span>
              </div>
            )}
          </div>
        </section>

        <section className="support-ticket-section">
          <div className="support-section-heading">
            <h2>Contact Support</h2>
            <p>Tell us about the issue you're experiencing.</p>
          </div>

          {submitted && (
            <div className="ticket-success">
              <CheckCircle size={18} />
              Your support request was submitted.
            </div>
          )}

          <form className="support-ticket-form" onSubmit={handleSubmit}>
            <div className="support-field">
              <label htmlFor="ticket-category">Issue Category</label>
              <select
                id="ticket-category"
                value={ticket.category}
                onChange={(e) =>
                  handleTicketChange("category", e.target.value)
                }
                required
              >
                <option value="">Select a category</option>
                <option value="Account Issues">Account Issues</option>
                <option value="Transactions">Transactions</option>
                <option value="Card Support">Card Support</option>
                <option value="Security">Security</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="support-field">
              <label htmlFor="ticket-priority">Priority</label>
              <select
                id="ticket-priority"
                value={ticket.priority}
                onChange={(e) =>
                  handleTicketChange("priority", e.target.value)
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="support-field">
              <label htmlFor="ticket-subject">Subject</label>
              <input
                id="ticket-subject"
                type="text"
                placeholder="Briefly describe your issue"
                value={ticket.subject}
                onChange={(e) =>
                  handleTicketChange("subject", e.target.value)
                }
                required
                minLength={5}
                maxLength={100}
              />
            </div>

            <div className="support-field">
              <label htmlFor="ticket-description">Description</label>
              <textarea
                id="ticket-description"
                placeholder="Explain your issue in detail..."
                value={ticket.description}
                onChange={(e) =>
                  handleTicketChange("description", e.target.value)
                }
                required
                minLength={15}
                maxLength={1000}
                rows={5}
              />
            </div>

            <button type="submit" className="submit-ticket-button">
              <Send size={17} />
              Submit Request
            </button>
          </form>

          <div className="support-response-note">
            <Clock size={18} />
            <p>
              Your request will be assigned a reference number for tracking.
            </p>
          </div>
        </section>
      </div>

      <section className="support-bottom-banner">
        <div>
          <MessageCircle size={25} />
          <div>
            <strong>Still need help?</strong>
            <p>Submit a support request and keep its reference number.</p>
          </div>
        </div>
        <span>LedgerFlow Support Centre</span>
      </section>
    </div>
  );
}

export default Support;

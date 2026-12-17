
import { useEffect, useState } from "react";
import {
  ShieldCheck,
  Bell,
  Palette,
  LockKeyhole,
  Eye,
  EyeOff,
  Monitor,
  Moon,
  Smartphone,
  Clock,
  Save,
  CheckCircle,
} from "lucide-react";
import "./Settings.css";

interface NotificationSettings {
  transactions: boolean;
  security: boolean;
  email: boolean;
  offers: boolean;
  loginAlerts: boolean;
}

interface PrivacySettings {
  rememberDevice: boolean;
  loginAlerts: boolean;
}

const defaultNotifications: NotificationSettings = {
  transactions: true,
  security: true,
  email: true,
  offers: false,
  loginAlerts: true,
};

const defaultPrivacy: PrivacySettings = {
  rememberDevice: true,
  loginAlerts: true,
};

function readStoredSettings<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? { ...fallback, ...JSON.parse(saved) } : fallback;
  } catch {
    return fallback;
  }
}

function Settings() {
  const [password, setPassword] = useState({
    current: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const savedTheme = localStorage.getItem("ledgerflow-theme");
    return savedTheme === "dark" ? "dark" : "light";
  });

  const [notifications, setNotifications] =
    useState<NotificationSettings>(() =>
      readStoredSettings("ledgerflow-notifications", defaultNotifications)
    );

  const [privacy, setPrivacy] = useState<PrivacySettings>(() =>
    readStoredSettings("ledgerflow-privacy", defaultPrivacy)
  );

  const [saved, setSaved] = useState(false);

  // Apply selected theme to the entire document immediately.
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const updateNotification = (
    field: keyof NotificationSettings,
    checked: boolean
  ) => {
    setNotifications((previous) => ({
      ...previous,
      [field]: checked,
    }));
    setSaved(false);
  };

  const updatePrivacy = (
    field: keyof PrivacySettings,
    checked: boolean
  ) => {
    setPrivacy((previous) => ({
      ...previous,
      [field]: checked,
    }));
    setSaved(false);
  };

  const handlePasswordChange = (
    field: keyof typeof password,
    value: string
  ) => {
    setPassword((previous) => ({
      ...previous,
      [field]: value,
    }));
    setSaved(false);
  };

  const handleSave = () => {
    const hasPasswordInput =
      password.current ||
      password.newPassword ||
      password.confirmPassword;

    if (hasPasswordInput) {
      if (
        !password.current ||
        !password.newPassword ||
        !password.confirmPassword
      ) {
        alert("Please complete all password fields.");
        return;
      }

      if (password.newPassword.length < 8) {
        alert("New password must contain at least 8 characters.");
        return;
      }

      if (password.newPassword !== password.confirmPassword) {
        alert("New password and confirmation do not match.");
        return;
      }

      alert(
        "Password validation passed, but password updates are not connected to the backend yet."
      );
      return;
    }

    try {
      localStorage.setItem("ledgerflow-theme", theme);

      localStorage.setItem(
        "ledgerflow-notifications",
        JSON.stringify(notifications)
      );

      localStorage.setItem(
        "ledgerflow-privacy",
        JSON.stringify(privacy)
      );

      setSaved(true);
    } catch {
      alert("Unable to save preferences in this browser.");
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your security, privacy and application preferences.</p>
        </div>

        <button className="save-settings-button" onClick={handleSave}>
          <Save size={17} />
          Save Changes
        </button>
      </div>

      {saved && (
        <div className="settings-success">
          <CheckCircle size={18} />
          Your preferences have been saved.
        </div>
      )}

      <div className="settings-layout">

        {/* SECURITY */}

        <section className="settings-section">
          <div className="settings-section-heading">
            <div className="settings-icon security-icon">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h2>Security</h2>
              <p>Protect your banking account.</p>
            </div>
          </div>

          <div className="settings-form">
            <h3 className="settings-subheading">Change Password</h3>

            {(
              [
                ["current", "Current Password"],
                ["newPassword", "New Password"],
                ["confirmPassword", "Confirm New Password"],
              ] as const
            ).map(([field, label]) => (
              <div className="settings-field" key={field}>
                <label htmlFor={field}>{label}</label>

                <div className="password-input-wrapper">
                  <input
                    id={field}
                    type={showPassword ? "text" : "password"}
                    value={password[field]}
                    onChange={(e) =>
                      handlePasswordChange(field, e.target.value)
                    }
                    placeholder={`Enter ${label.toLowerCase()}`}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide passwords" : "Show passwords"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>
            ))}

            <div className="security-info">
              <LockKeyhole size={18} />
              <p>
                Use a strong password with at least 8 characters. Never share
                your banking credentials.
              </p>
            </div>
          </div>

          <div className="security-session">
            <div>
              <strong>Active Session</strong>
              <p>Current device · Windows · Browser session</p>
              <span className="session-status">Current session</span>
            </div>
            <Monitor size={22} />
          </div>
        </section>

        {/* NOTIFICATIONS */}

        <section className="settings-section">
          <div className="settings-section-heading">
            <div className="settings-icon notification-icon">
              <Bell size={21} />
            </div>
            <div>
              <h2>Notifications</h2>
              <p>Control the alerts you receive.</p>
            </div>
          </div>

          <div className="notification-options">
            {[
              {
                key: "transactions" as const,
                title: "Transaction Alerts",
                description: "Deposits, withdrawals and transfers.",
              },
              {
                key: "security" as const,
                title: "Security Alerts",
                description: "Important account security updates.",
              },
              {
                key: "email" as const,
                title: "Email Notifications",
                description: "Receive account notifications by email.",
              },
              {
                key: "offers" as const,
                title: "Offers and Updates",
                description: "Product updates and special offers.",
              },
              {
                key: "loginAlerts" as const,
                title: "Login Alerts",
                description: "Get notified about new login activity.",
              },
            ].map((item) => (
              <div className="notification-row" key={item.key}>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.description}</p>
                </div>

                <input
                  type="checkbox"
                  checked={notifications[item.key]}
                  onChange={(e) =>
                    updateNotification(item.key, e.target.checked)
                  }
                  aria-label={item.title}
                />
              </div>
            ))}
          </div>
        </section>

        {/* APPEARANCE */}

        <section className="settings-section">
          <div className="settings-section-heading">
            <div className="settings-icon appearance-icon">
              <Palette size={21} />
            </div>
            <div>
              <h2>Appearance</h2>
              <p>Choose your preferred display theme.</p>
            </div>
          </div>

          <div className="theme-options">
            <button
              type="button"
              aria-pressed={theme === "light"}
              className={`theme-option ${
                theme === "light" ? "selected-theme" : ""
              }`}
              onClick={() => {
                setTheme("light");
                setSaved(false);
              }}
            >
              <Monitor size={22} />
              <span>
                <strong>Light Mode</strong>
                <small>Clean and bright appearance</small>
              </span>
              {theme === "light" && <CheckCircle size={18} />}
            </button>

            <button
              type="button"
              aria-pressed={theme === "dark"}
              className={`theme-option ${
                theme === "dark" ? "selected-theme" : ""
              }`}
              onClick={() => {
                setTheme("dark");
                setSaved(false);
              }}
            >
              <Moon size={22} />
              <span>
                <strong>Dark Mode</strong>
                <small>Comfortable low-light appearance</small>
              </span>
              {theme === "dark" && <CheckCircle size={18} />}
            </button>
          </div>
        </section>

        {/* PRIVACY */}

        <section className="settings-section">
          <div className="settings-section-heading">
            <div className="settings-icon privacy-icon">
              <LockKeyhole size={21} />
            </div>
            <div>
              <h2>Privacy</h2>
              <p>Manage device and account privacy preferences.</p>
            </div>
          </div>

          <div className="notification-options">
            <div className="notification-row">
              <div>
                <strong>Remember This Device</strong>
                <p>Keep this device recognized for future sign-ins.</p>
              </div>
              <input
                type="checkbox"
                checked={privacy.rememberDevice}
                onChange={(e) =>
                  updatePrivacy("rememberDevice", e.target.checked)
                }
              />
            </div>

            <div className="notification-row">
              <div>
                <strong>New Device Login Alerts</strong>
                <p>
                  Receive an alert when a new device accesses your account.
                </p>
              </div>
              <input
                type="checkbox"
                checked={privacy.loginAlerts}
                onChange={(e) =>
                  updatePrivacy("loginAlerts", e.target.checked)
                }
              />
            </div>
          </div>

          <div className="privacy-info">
            <Smartphone size={20} />
            <div>
              <strong>Device Information</strong>
              <p>Windows · Current browser session</p>
            </div>
          </div>

          <div className="privacy-info">
            <Clock size={20} />
            <div>
              <strong>Session Management</strong>
              <p>Session activity and device management.</p>
            </div>
          </div>
        </section>
      </div>

      <div className="settings-footer">
        <button className="save-settings-button" onClick={handleSave}>
          <Save size={17} />
          Save Changes
        </button>
      </div>
    </div>
  );
}

export default Settings;

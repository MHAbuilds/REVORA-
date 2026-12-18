
import { useEffect, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard,
  CarFront,
  CalendarDays,
  IndianRupee,
  RefreshCw,
  LogOut,
  CheckCircle2,
  XCircle,
  Clock3,
  Mail,
  Phone,
  UserRound,
  CalendarCheck,
  AlertCircle,
  MapPin,
  ExternalLink,
  Bell,
  MessageSquareText
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const formatDateTime = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

function AdminDashboard() {
  const [token, setToken] = useState(
    localStorage.getItem("revoraAdminToken") || ""
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [stats, setStats] = useState({});
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const logout = () => {
    localStorage.removeItem("revoraAdminToken");
    localStorage.removeItem("revoraAdmin");

    setToken("");
    setBookings([]);
    setNotifications([]);
    setStats({});
    setPassword("");
    setError("");
    setSuccess("");
  };

  const handleUnauthorized = () => {
    logout();
    setError("Your admin session expired. Please log in again.");
  };

  const login = async (event) => {
    event.preventDefault();
    setError("");
    setLoginLoading(true);

    try {
      const response = await axios.post(`${API_URL}/admin/login`, {
        email,
        password
      });

      const receivedToken = response.data.token;

      if (!receivedToken) {
        throw new Error("Login response did not contain an admin token.");
      }

      localStorage.setItem("revoraAdminToken", receivedToken);

      localStorage.setItem(
        "revoraAdmin",
        JSON.stringify(response.data.admin || {})
      );

      setToken(receivedToken);
      setPassword("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to log in. Please check your details."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const loadDashboard = async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`
        }
      };

      const [
        statsResponse,
        bookingsResponse,
        notificationsResponse
      ] = await Promise.all([
        axios.get(`${API_URL}/admin/dashboard`, config),
        axios.get(`${API_URL}/admin/bookings`, config),
        axios.get(`${API_URL}/admin/notifications`, config)
      ]);

      const statsData =
        statsResponse.data.stats || statsResponse.data;

      const bookingsData =
        bookingsResponse.data.bookings || bookingsResponse.data;

      const notificationsData =
        notificationsResponse.data.notifications ||
        notificationsResponse.data;

      setStats(statsData);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);
      setNotifications(
        Array.isArray(notificationsData) ? notificationsData : []
      );
    } catch (err) {
      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        handleUnauthorized();
      } else {
        setError(
          err.response?.data?.message ||
          "Could not load dashboard. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadDashboard();
    }
  }, [token]);

  const updateStatus = async (bookingId, status) => {
    const action = status.toLowerCase();

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this booking?`
    );

    if (!confirmed) return;

    setUpdatingId(bookingId);
    setError("");
    setSuccess("");

    try {
      const response = await axios.patch(
        `${API_URL}/admin/bookings/${bookingId}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.notificationCreated) {
        setSuccess(
          `Booking successfully ${action}. A simulated SMS notification has been recorded.`
        );
      } else {
        setSuccess(
          `Booking successfully ${action}. Notification record could not be created.`
        );
      }

      await loadDashboard();
    } catch (err) {
      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        handleUnauthorized();
      } else {
        setError(
          err.response?.data?.message ||
          `Unable to ${action} this booking.`
        );
      }
    } finally {
      setUpdatingId("");
    }
  };

  const statCards = [
    {
      label: "Total Vehicles",
      value: stats.totalVehicles ?? 0,
      icon: CarFront
    },
    {
      label: "Total Bookings",
      value: stats.totalBookings ?? 0,
      icon: CalendarDays
    },
    {
      label: "Pending Requests",
      value: stats.pendingBookings ?? 0,
      icon: Clock3
    },
    {
      label: "Confirmed Revenue",
      value: formatCurrency(stats.confirmedRevenue),
      icon: IndianRupee
    }
  ];

  if (!token) {
    return (
      <div style={styles.loginPage}>
        <form onSubmit={login} style={styles.loginCard}>
          <div style={styles.logo}>
            REVORA<span>.</span>
          </div>

          <p style={styles.loginTag}>ADMINISTRATION PORTAL</p>

          <h1 style={styles.loginHeading}>Welcome back</h1>

          <p style={styles.muted}>
            Sign in to manage your vehicle rental bookings.
          </p>

          {error && <div style={styles.error}>{error}</div>}

          <label style={styles.label}>Admin Email</label>

          <input
            style={styles.input}
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label style={styles.label}>Password</label>

          <input
            style={styles.input}
            type="password"
            placeholder="Enter admin password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loginLoading}
            style={styles.loginButton}
          >
            {loginLoading ? "Signing in..." : "Sign In to Dashboard"}
          </button>

          <p style={styles.loginFooter}>
            REVORA · Your Journey. Your Choice.
          </p>
        </form>
      </div>
    );
  }

  return (
    <div style={styles.dashboard}>
      <header style={styles.header}>
        <div>
          <div style={styles.logo}>
            REVORA<span>.</span>
          </div>

          <p style={styles.headerSubtitle}>ADMIN DASHBOARD</p>
        </div>

        <div style={styles.headerActions}>
          <button onClick={loadDashboard} style={styles.refreshButton}>
            <RefreshCw size={16} />
            Refresh
          </button>

          <button onClick={logout} style={styles.logoutButton}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.welcome}>
          <div>
            <p style={styles.eyebrow}>OVERVIEW</p>

            <h1 style={styles.heading}>Dashboard</h1>

            <p style={styles.muted}>
              Manage your vehicles and customer reservations.
            </p>
          </div>

          <div style={styles.adminBadge}>
            <LayoutDashboard size={17} />
            Admin Panel
          </div>
        </div>

        {error && (
          <div style={styles.error}>
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {success && (
          <div style={styles.success}>
            <CheckCircle2 size={17} />
            {success}
          </div>
        )}

        {/* Dashboard statistics */}
        <section style={styles.statsGrid}>
          {statCards.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.label} style={styles.statCard}>
                <div style={styles.statTop}>
                  <span style={styles.statLabel}>{item.label}</span>

                  <span style={styles.statIcon}>
                    <Icon size={21} />
                  </span>
                </div>

                <h2 style={styles.statValue}>{item.value}</h2>
              </div>
            );
          })}
        </section>

        {/* All bookings */}
        <section style={styles.bookingSection}>
          <div style={styles.sectionHeader}>
            <div>
              <p style={styles.eyebrow}>RESERVATION MANAGEMENT</p>
              <h2 style={styles.sectionTitle}>All Bookings</h2>
            </div>

            <span style={styles.bookingCount}>
              {bookings.length} bookings
            </span>
          </div>

          {loading ? (
            <div style={styles.emptyState}>Loading dashboard...</div>
          ) : bookings.length === 0 ? (
            <div style={styles.emptyState}>
              <CalendarCheck size={35} />
              <h3>No bookings yet</h3>
              <p>Customer reservations will appear here.</p>
            </div>
          ) : (
            <div style={styles.bookingList}>
              {bookings.map((booking) => {
                const vehicle =
                  booking.vehicle &&
                  typeof booking.vehicle === "object"
                    ? booking.vehicle
                    : {};

                const status = booking.status || "Pending";
                const isUpdating = updatingId === booking._id;
                const pickupLocation = booking.pickupLocation || {};

                const hasPickupCoordinates =
                  pickupLocation.latitude !== undefined &&
                  pickupLocation.latitude !== null &&
                  pickupLocation.longitude !== undefined &&
                  pickupLocation.longitude !== null &&
                  Number.isFinite(Number(pickupLocation.latitude)) &&
                  Number.isFinite(Number(pickupLocation.longitude));

                const pickupMapUrl = hasPickupCoordinates
                  ? `https://www.google.com/maps?q=${pickupLocation.latitude},${pickupLocation.longitude}`
                  : "";

                return (
                  <article
                    key={booking._id}
                    style={styles.bookingCard}
                  >
                    <div style={styles.bookingTop}>
                      <div>
                        <h3 style={styles.vehicleName}>
                          {vehicle.name ||
                            [vehicle.brand, vehicle.model]
                              .filter(Boolean)
                              .join(" ") ||
                            "Vehicle"}
                        </h3>

                        <p style={styles.bookingId}>
                          Booking ID: {booking._id}
                        </p>
                      </div>

                      <span
                        style={{
                          ...styles.status,
                          ...(status === "Confirmed"
                            ? styles.confirmed
                            : status === "Rejected" ||
                                status === "Cancelled"
                              ? styles.rejected
                              : styles.pending)
                        }}
                      >
                        {status}
                      </span>
                    </div>

                    <div style={styles.detailsGrid}>
                      <div style={styles.detail}>
                        <UserRound size={16} />
                        <span>{booking.customerName || "—"}</span>
                      </div>

                      <div style={styles.detail}>
                        <Mail size={16} />
                        <span>{booking.customerEmail || "—"}</span>
                      </div>

                      <div style={styles.detail}>
                        <Phone size={16} />
                        <span>{booking.customerPhone || "—"}</span>
                      </div>

                      <div style={styles.detail}>
                        <CalendarDays size={16} />
                        <span>
                          {formatDate(booking.pickupDate)} –{" "}
                          {formatDate(booking.returnDate)}
                        </span>
                      </div>
                    </div>

                    <div style={styles.pickupLocation}>
                      <div style={styles.pickupHeading}>
                        <MapPin size={17} />
                        <strong>Preferred Pickup Location</strong>
                      </div>

                      <p style={styles.pickupAddress}>
                        {pickupLocation.address ||
                          "Pickup location not available for this booking."}
                      </p>

                      {hasPickupCoordinates && (
                        <div style={styles.pickupCoordinates}>
                          <span>
                            {Number(pickupLocation.latitude).toFixed(6)},{" "}
                            {Number(pickupLocation.longitude).toFixed(6)}
                          </span>

                          <a
                            href={pickupMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={styles.mapLink}
                          >
                            View on Google Maps
                            <ExternalLink size={13} />
                          </a>
                        </div>
                      )}
                    </div>

                    <div style={styles.bookingBottom}>
                      <div style={styles.amount}>
                        <span>{booking.totalDays || 0} days</span>
                        <strong>
                          {formatCurrency(booking.totalAmount)}
                        </strong>
                      </div>

                      <div style={styles.actionButtons}>
                        {status === "Pending" && (
                          <>
                            <button
                              disabled={isUpdating}
                              onClick={() =>
                                updateStatus(booking._id, "Confirmed")
                              }
                              style={styles.approveButton}
                            >
                              <CheckCircle2 size={15} />
                              Approve
                            </button>

                            <button
                              disabled={isUpdating}
                              onClick={() =>
                                updateStatus(booking._id, "Rejected")
                              }
                              style={styles.rejectButton}
                            >
                              <XCircle size={15} />
                              Reject
                            </button>
                          </>
                        )}

                        {status === "Confirmed" && (
                          <button
                            disabled={isUpdating}
                            onClick={() =>
                              updateStatus(booking._id, "Cancelled")
                            }
                            style={styles.rejectButton}
                          >
                            <XCircle size={15} />
                            Cancel Booking
                          </button>
                        )}

                        {isUpdating && (
                          <span style={styles.updating}>
                            Updating...
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Notification history */}
        <section style={styles.notificationSection}>
          <div style={styles.sectionHeader}>
            <div>
              <p style={styles.eyebrow}>CUSTOMER COMMUNICATION</p>

              <h2 style={styles.sectionTitle}>
                <Bell
                  size={22}
                  style={{ verticalAlign: "middle", marginRight: 8 }}
                />
                Notifications History
              </h2>

              <p style={styles.notificationDescription}>
                Records of SMS-style messages generated when booking
                statuses are updated.
              </p>
            </div>

            <span style={styles.bookingCount}>
              {notifications.length} notifications
            </span>
          </div>

          {loading ? (
            <div style={styles.emptyState}>
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div style={styles.emptyState}>
              <MessageSquareText size={35} />

              <h3>No notifications yet</h3>

              <p>
                Notifications will appear here when you approve,
                reject or cancel a booking.
              </p>
            </div>
          ) : (
            <div style={styles.notificationList}>
              {notifications.map((notification) => (
                <article
                  key={notification._id}
                  style={styles.notificationCard}
                >
                  <div style={styles.notificationTop}>
                    <div style={styles.notificationIcon}>
                      <MessageSquareText size={21} />
                    </div>

                    <div style={styles.notificationHeading}>
                      <h3 style={styles.notificationName}>
                        {notification.customerName || "Customer"}
                      </h3>

                      <p style={styles.notificationPhone}>
                        <Phone size={13} />
                        {notification.customerPhone || "—"}
                      </p>
                    </div>

                    <span
                      style={{
                        ...styles.status,
                        ...(notification.bookingStatus === "Confirmed"
                          ? styles.confirmed
                          : styles.rejected)
                      }}
                    >
                      {notification.bookingStatus}
                    </span>
                  </div>

                  <div style={styles.notificationMessage}>
                    <p style={styles.messageLabel}>
                      Generated message
                    </p>

                    <p style={styles.messageText}>
                      {notification.message}
                    </p>
                  </div>

                  <div style={styles.notificationFooter}>
                    <div style={styles.notificationMeta}>
                      <span style={styles.simulatedTag}>
                        <Bell size={12} />
                        SMS · Simulated
                      </span>

                      <span style={styles.deliveryStatus}>
                        {notification.deliveryStatus || "Simulated"}
                      </span>
                    </div>

                    <span style={styles.notificationDate}>
                      {formatDateTime(notification.createdAt)}
                    </span>
                  </div>

                  {notification.booking?._id && (
                    <p style={styles.notificationBookingId}>
                      Booking ID: {notification.booking._id}
                    </p>
                  )}

                  {!notification.booking?._id &&
                    notification.booking && (
                      <p style={styles.notificationBookingId}>
                        Booking ID: {notification.booking}
                      </p>
                    )}
                </article>
              ))}
            </div>
          )}

          <p style={styles.simulationNote}>
            Note: These are simulated SMS records stored in the REVORA
            database. No actual SMS messages are sent to customers.
          </p>
        </section>

        <p style={styles.bottomNote}>
          REVORA Admin Portal · Secure booking management
        </p>
      </main>
    </div>
  );
}

const styles = {
  loginPage: {
    minHeight: "100vh",
    background: "#EAF2FC",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    fontFamily: "Inter, Arial, sans-serif"
  },

  loginCard: {
    background: "#FFFFFF",
    width: "100%",
    maxWidth: "420px",
    padding: "42px",
    borderRadius: "18px",
    boxShadow: "0 15px 50px rgba(23,59,112,0.12)"
  },

  logo: {
    color: "#173B70",
    fontSize: "27px",
    fontWeight: 900,
    letterSpacing: "1px"
  },

  loginTag: {
    color: "#3478C9",
    fontSize: "11px",
    letterSpacing: "2px",
    fontWeight: 700,
    marginTop: "8px"
  },

  loginHeading: {
    color: "#173B70",
    fontSize: "30px",
    margin: "30px 0 8px"
  },

  muted: {
    color: "#718096",
    fontSize: "14px",
    lineHeight: 1.6
  },

  label: {
    display: "block",
    color: "#173B70",
    fontSize: "13px",
    fontWeight: 700,
    margin: "22px 0 8px"
  },

  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px",
    border: "1px solid #D9E3F0",
    borderRadius: "9px",
    fontSize: "14px",
    outlineColor: "#3478C9"
  },

  loginButton: {
    width: "100%",
    padding: "15px",
    marginTop: "28px",
    background: "#173B70",
    color: "#FFFFFF",
    border: "none",
    borderRadius: "9px",
    fontWeight: 700,
    cursor: "pointer"
  },

  loginFooter: {
    color: "#91A0B4",
    fontSize: "11px",
    textAlign: "center",
    marginTop: "25px"
  },

  dashboard: {
    minHeight: "100vh",
    background: "#F4F7FC",
    fontFamily: "Inter, Arial, sans-serif",
    color: "#173B70"
  },

  header: {
    background: "#FFFFFF",
    padding: "18px 5%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottom: "1px solid #E6ECF4"
  },

  headerSubtitle: {
    color: "#8293AA",
    fontSize: "10px",
    letterSpacing: "2px",
    margin: "3px 0 0",
    fontWeight: 700
  },

  headerActions: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap"
  },

  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    background: "#EAF2FC",
    color: "#173B70",
    border: "none",
    padding: "11px 15px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 600
  },

  logoutButton: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    background: "#173B70",
    color: "#FFFFFF",
    border: "none",
    padding: "11px 15px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: 600
  },

  main: {
    maxWidth: "1250px",
    margin: "0 auto",
    padding: "38px 24px"
  },

  welcome: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
    marginBottom: "28px"
  },

  eyebrow: {
    color: "#3478C9",
    fontSize: "10px",
    fontWeight: 800,
    letterSpacing: "2px",
    margin: "0 0 8px"
  },

  heading: {
    fontSize: "32px",
    margin: 0,
    color: "#173B70"
  },

  adminBadge: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#FFFFFF",
    padding: "11px 16px",
    borderRadius: "9px",
    fontSize: "13px",
    fontWeight: 700
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "17px",
    marginBottom: "35px"
  },

  statCard: {
    background: "#FFFFFF",
    padding: "23px",
    borderRadius: "13px",
    border: "1px solid #E8EEF6"
  },

  statTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px"
  },

  statLabel: {
    color: "#718096",
    fontSize: "13px",
    fontWeight: 600
  },

  statIcon: {
    background: "#EAF2FC",
    color: "#3478C9",
    padding: "10px",
    borderRadius: "9px"
  },

  statValue: {
    color: "#173B70",
    fontSize: "27px",
    margin: "20px 0 0"
  },

  bookingSection: {
    background: "#FFFFFF",
    borderRadius: "14px",
    padding: "25px",
    border: "1px solid #E8EEF6",
    marginBottom: "28px"
  },

  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "15px",
    marginBottom: "23px"
  },

  sectionTitle: {
    color: "#173B70",
    fontSize: "23px",
    margin: 0
  },

  bookingCount: {
    background: "#EAF2FC",
    padding: "8px 12px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: 700
  },

  bookingList: {
    display: "grid",
    gap: "16px"
  },

  bookingCard: {
    border: "1px solid #E6ECF4",
    borderRadius: "12px",
    padding: "20px"
  },

  bookingTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px",
    flexWrap: "wrap",
    borderBottom: "1px solid #EDF1F6",
    paddingBottom: "16px"
  },

  vehicleName: {
    margin: 0,
    fontSize: "18px",
    color: "#173B70"
  },

  bookingId: {
    color: "#91A0B4",
    fontSize: "10px",
    margin: "7px 0 0",
    wordBreak: "break-all"
  },

  status: {
    padding: "7px 12px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: 800
  },

  pending: {
    background: "#FFF5DF",
    color: "#A56B00"
  },

  confirmed: {
    background: "#E5F7ED",
    color: "#16804A"
  },

  rejected: {
    background: "#FDECEC",
    color: "#C03939"
  },

  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
    gap: "15px",
    padding: "18px 0"
  },

  detail: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    color: "#65758B",
    fontSize: "12px",
    minWidth: 0,
    overflowWrap: "anywhere"
  },

  pickupLocation: {
    background: "#F4F8FE",
    border: "1px solid #E1EAF6",
    borderRadius: "9px",
    padding: "14px",
    marginBottom: "16px"
  },

  pickupHeading: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#173B70",
    fontSize: "13px"
  },

  pickupAddress: {
    color: "#52657E",
    fontSize: "12px",
    lineHeight: 1.6,
    margin: "9px 0"
  },

  pickupCoordinates: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    flexWrap: "wrap",
    color: "#8293AA",
    fontSize: "11px"
  },

  mapLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    color: "#2468B5",
    fontWeight: 700,
    textDecoration: "none"
  },

  bookingBottom: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    borderTop: "1px solid #EDF1F6",
    paddingTop: "16px"
  },

  amount: {
    display: "flex",
    flexDirection: "column",
    gap: "5px",
    color: "#718096",
    fontSize: "12px"
  },

  actionButtons: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    flexWrap: "wrap"
  },

  approveButton: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "#16804A",
    color: "#FFFFFF",
    border: "none",
    padding: "10px 13px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: 700
  },

  rejectButton: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "#FDECEC",
    color: "#C03939",
    border: "none",
    padding: "10px 13px",
    borderRadius: "7px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: 700
  },

  updating: {
    color: "#718096",
    fontSize: "12px"
  },

  emptyState: {
    textAlign: "center",
    padding: "55px 15px",
    color: "#8293AA"
  },

  notificationSection: {
    background: "#FFFFFF",
    borderRadius: "14px",
    padding: "25px",
    border: "1px solid #E8EEF6"
  },

  notificationDescription: {
    color: "#8293AA",
    fontSize: "12px",
    margin: "8px 0 0",
    lineHeight: 1.6
  },

  notificationList: {
    display: "grid",
    gap: "15px"
  },

  notificationCard: {
    border: "1px solid #E1EAF6",
    borderRadius: "12px",
    padding: "18px",
    background: "#FFFFFF"
  },

  notificationTop: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap"
  },

  notificationIcon: {
    width: "43px",
    height: "43px",
    borderRadius: "10px",
    background: "#EAF2FC",
    color: "#3478C9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },

  notificationHeading: {
    flex: 1,
    minWidth: "150px"
  },

  notificationName: {
    margin: 0,
    color: "#173B70",
    fontSize: "15px"
  },

  notificationPhone: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    color: "#8293AA",
    fontSize: "12px",
    margin: "5px 0 0"
  },

  notificationMessage: {
    background: "#F4F8FE",
    border: "1px solid #E6ECF4",
    borderRadius: "9px",
    padding: "14px",
    marginTop: "16px"
  },

  messageLabel: {
    color: "#3478C9",
    fontSize: "10px",
    fontWeight: 800,
    letterSpacing: "1px",
    textTransform: "uppercase",
    margin: "0 0 8px"
  },

  messageText: {
    color: "#52657E",
    fontSize: "13px",
    lineHeight: 1.7,
    margin: 0,
    overflowWrap: "anywhere"
  },

  notificationFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    flexWrap: "wrap",
    marginTop: "14px"
  },

  notificationMeta: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    flexWrap: "wrap"
  },

  simulatedTag: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    background: "#EAF2FC",
    color: "#2468B5",
    padding: "6px 9px",
    borderRadius: "20px",
    fontSize: "10px",
    fontWeight: 800
  },

  deliveryStatus: {
    color: "#8293AA",
    fontSize: "11px"
  },

  notificationDate: {
    color: "#8293AA",
    fontSize: "11px"
  },

  notificationBookingId: {
    color: "#A0AEC0",
    fontSize: "10px",
    margin: "13px 0 0",
    overflowWrap: "anywhere"
  },

  simulationNote: {
    background: "#F4F8FE",
    borderRadius: "8px",
    padding: "12px",
    color: "#718096",
    fontSize: "11px",
    lineHeight: 1.6,
    margin: "18px 0 0"
  },

  error: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    background: "#FDECEC",
    color: "#B83232",
    padding: "13px 15px",
    borderRadius: "8px",
    fontSize: "13px",
    marginBottom: "18px"
  },

  success: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    background: "#E5F7ED",
    color: "#16804A",
    padding: "13px 15px",
    borderRadius: "8px",
    fontSize: "13px",
    marginBottom: "18px"
  },

  bottomNote: {
    textAlign: "center",
    color: "#A0AEC0",
    fontSize: "11px",
    padding: "25px 0"
  }
};

export default AdminDashboard;

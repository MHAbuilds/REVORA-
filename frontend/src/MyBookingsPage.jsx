
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function MyBookingsPage() {
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState("");

  const token = localStorage.getItem("revoraCustomerToken");

  let customer = null;

  try {
    customer = JSON.parse(
      localStorage.getItem("revoraCustomer") || "null"
    );
  } catch {
    customer = null;
  }

  const logout = () => {
    localStorage.removeItem("revoraCustomerToken");
    localStorage.removeItem("revoraCustomer");
    navigate("/", { replace: true });
  };

  const loadBookings = async () => {
    try {
      setError("");

      const { data } = await axios.get(
        `${API}/customers/bookings`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setBookings(data.bookings || []);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logout();
        return;
      }

      setError(
        err.response?.data?.message || "Could not load bookings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    loadBookings();
  }, []);

  const cancelBooking = async (id) => {
    if (cancellingId) return;

    if (!window.confirm("Are you sure you want to cancel this booking?")) {
      return;
    }

    try {
      setCancellingId(id);

      await axios.patch(
        `${API}/customers/bookings/${id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      await loadBookings();
    } catch (err) {
      alert(
        err.response?.data?.message || "Cancellation failed. Please try again."
      );
    } finally {
      setCancellingId("");
    }
  };

  const statusColor = {
    Pending: "#b7791f",
    Confirmed: "#16804a",
    Cancelled: "#c0392b",
    Rejected: "#c0392b"
  };

  return (
    <main
      style={{
        minHeight: "75vh",
        background: "#f5f8fd",
        padding: "45px 6%"
      }}
    >
      <div style={{ maxWidth: "1050px", margin: "auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px"
          }}
        >
          <div>
            <h1 style={{ color: "#173b70", marginBottom: "5px" }}>
              My Bookings
            </h1>

            <p style={{ color: "#68778b" }}>
              Welcome, {customer?.name || "Customer"}
            </p>
          </div>

          <button
            onClick={logout}
            style={{
              padding: "10px 18px",
              border: "1px solid #d8e1ee",
              borderRadius: "8px",
              background: "white",
              cursor: "pointer"
            }}
          >
            Logout
          </button>
        </div>

        {loading && <p>Loading your bookings...</p>}

        {error && (
          <div style={{ marginTop: "20px" }}>
            <p style={{ color: "#c0392b" }}>{error}</p>
            <button onClick={loadBookings}>Try Again</button>
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div
            style={{
              background: "white",
              padding: "35px",
              borderRadius: "14px",
              marginTop: "25px",
              textAlign: "center"
            }}
          >
            <h2>No bookings yet</h2>

            <p style={{ color: "#68778b" }}>
              Your REVORA journeys will appear here.
            </p>

            <Link to="/fleet">Explore Vehicles</Link>
          </div>
        )}

        {!loading &&
          !error &&
          bookings.map((booking) => {
            const image = booking.vehicle?.image;

            const imageUrl = image
              ? image.startsWith("/")
                ? image
                : `/images/vehicles/${image}`
              : "";

            return (
              <article
                key={booking._id}
                style={{
                  background: "white",
                  padding: "22px",
                  borderRadius: "14px",
                  marginTop: "20px",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "20px",
                  alignItems: "center"
                }}
              >
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt={booking.vehicle?.name || "Vehicle"}
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    style={{
                      width: "155px",
                      height: "110px",
                      objectFit: "cover",
                      borderRadius: "10px"
                    }}
                  />
                )}

                <div style={{ flex: 1, minWidth: "200px" }}>
                  <h3
                    style={{
                      color: "#173b70",
                      margin: "0 0 8px"
                    }}
                  >
                    {booking.vehicle?.name || "Vehicle"}
                  </h3>

                  <p>
                    Pickup:{" "}
                    {new Date(booking.pickupDate).toLocaleDateString("en-IN")}
                  </p>

                  <p>
                    Return:{" "}
                    {new Date(booking.returnDate).toLocaleDateString("en-IN")}
                  </p>

                  <strong>
                    ₹{Number(booking.totalAmount || 0).toLocaleString("en-IN")}
                  </strong>

                  <p
                    style={{
                      color: statusColor[booking.status] || "#555",
                      fontWeight: 700
                    }}
                  >
                    Status: {booking.status}
                  </p>
                </div>

                {booking.status === "Pending" && (
                  <button
                    onClick={() => cancelBooking(booking._id)}
                    disabled={cancellingId === booking._id}
                    style={{
                      padding: "11px 16px",
                      background: "#fff1f0",
                      color: "#c0392b",
                      border: 0,
                      borderRadius: "8px",
                      cursor: "pointer"
                    }}
                  >
                    {cancellingId === booking._id
                      ? "Cancelling..."
                      : "Cancel Booking"}
                  </button>
                )}
              </article>
            );
          })}
      </div>
    </main>
  );
}


import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ShieldCheck
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const today = new Date();
const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

const getSavedCustomer = () => {
  try {
    return JSON.parse(localStorage.getItem("revoraCustomer") || "null");
  } catch {
    return null;
  }
};

const fieldStyle = {
  width: "100%",
  padding: "13px 14px",
  border: "1px solid #d7dfeb",
  borderRadius: "9px",
  fontSize: "15px",
  background: "#fff",
  color: "#173B70",
  boxSizing: "border-box"
};

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  color: "#173B70",
  fontWeight: 700,
  fontSize: "13px"
};

function BookingPage() {
  const { vehicleId } = useParams();

  const savedCustomer = getSavedCustomer();
  const customerToken = localStorage.getItem("revoraCustomerToken");

  const [vehicle, setVehicle] = useState(null);
  const [loadingVehicle, setLoadingVehicle] = useState(true);

  const [pickupDate, setPickupDate] = useState("");
  const [returnDate, setReturnDate] = useState("");

  const [customerName, setCustomerName] = useState(savedCustomer?.name || "");
  const [customerEmail, setCustomerEmail] = useState(savedCustomer?.email || "");
  const [customerPhone, setCustomerPhone] = useState(savedCustomer?.phone || "");

  const [availability, setAvailability] = useState(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [message, setMessage] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(null);

  // Load vehicle details
  useEffect(() => {
    let active = true;

    axios.get(`${API_URL}/vehicles/${vehicleId}`)
      .then((response) => {
        if (active) {
          setVehicle(response.data.vehicle || response.data);
        }
      })
      .catch((error) => {
        console.error("Vehicle details error:", error);

        if (active) {
          setMessage(
            "Unable to load this vehicle. Please return to the fleet and try again."
          );
        }
      })
      .finally(() => {
        if (active) setLoadingVehicle(false);
      });

    return () => {
      active = false;
    };
  }, [vehicleId]);

  // Calculate rental days
  const estimatedDays = useMemo(() => {
    if (!pickupDate || !returnDate || returnDate <= pickupDate) {
      return 0;
    }

    const start = new Date(`${pickupDate}T00:00:00`);
    const end = new Date(`${returnDate}T00:00:00`);

    return Math.round((end - start) / 86400000);
  }, [pickupDate, returnDate]);

  const estimatedTotal = vehicle && estimatedDays
    ? estimatedDays * Number(vehicle.pricePerDay)
    : 0;

  // Update rental dates
  function updateDates(type, value) {
    if (type === "pickup") {
      setPickupDate(value);

      if (returnDate && returnDate <= value) {
        setReturnDate("");
      }
    } else {
      setReturnDate(value);
    }

    setAvailability(null);
    setMessage("");
    setBookingSuccess(null);
  }

  // Check vehicle availability
  async function checkAvailability(event) {
    event.preventDefault();

    setMessage("");
    setAvailability(null);
    setBookingSuccess(null);

    if (!pickupDate || !returnDate || returnDate <= pickupDate) {
      setMessage(
        "Please select a valid pickup date and a return date after it."
      );
      return;
    }

    setChecking(true);

    try {
      const response = await axios.get(
        `${API_URL}/bookings/availability`,
        {
          params: {
            vehicleId,
            pickupDate,
            returnDate
          }
        }
      );

      setAvailability(response.data);
      setMessage(response.data.message);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Could not check availability. Please try again."
      );
    } finally {
      setChecking(false);
    }
  }

  // Submit booking with optional customer authentication
  async function submitBooking(event) {
    event.preventDefault();

    setMessage("");
    setBookingSuccess(null);

    if (!availability?.available) {
      setMessage(
        "Please check availability first and make sure the vehicle is available."
      );
      return;
    }

    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim()) {
      setMessage("Please enter all your contact details.");
      return;
    }

    setSubmitting(true);

    try {
      const bookingData = {
        vehicleId,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        pickupDate,
        returnDate
      };

      const config = customerToken
        ? {
            headers: {
              Authorization: `Bearer ${customerToken}`
            }
          }
        : {};

      const response = await axios.post(
        `${API_URL}/bookings`,
        bookingData,
        config
      );

      setBookingSuccess(response.data.booking);
      setMessage(
        response.data.message || "Booking request submitted successfully."
      );

      setAvailability(null);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Booking could not be submitted. Please try again."
      );

      setAvailability(null);
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingVehicle) {
    return (
      <main style={{ maxWidth: 1100, margin: "60px auto", padding: 24 }}>
        Loading vehicle details...
      </main>
    );
  }

  if (!vehicle) {
    return (
      <main style={{ maxWidth: 1100, margin: "60px auto", padding: 24 }}>
        <h2>Vehicle not found</h2>
        <p>{message}</p>
        <Link to="/fleet">Back to fleet</Link>
      </main>
    );
  }

  return (
    <main
      style={{
        background: "#f5f8fd",
        minHeight: "70vh",
        padding: "48px 20px 70px"
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <Link
          to="/fleet"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            color: "#173B70",
            textDecoration: "none",
            fontWeight: 700,
            marginBottom: 24
          }}
        >
          <ArrowLeft size={17} />
          Back to fleet
        </Link>

        <div style={{ marginBottom: 28 }}>
          <span
            style={{
              color: "#3478C9",
              fontWeight: 800,
              letterSpacing: 2,
              fontSize: 12
            }}
          >
            RESERVE YOUR RIDE
          </span>

          <h1
            style={{
              color: "#173B70",
              fontSize: "clamp(30px, 5vw, 42px)",
              margin: "9px 0"
            }}
          >
            Complete Your Booking
          </h1>

          <p style={{ color: "#64748b", margin: 0 }}>
            Choose your dates, check availability and submit your booking request.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
            gap: 26,
            alignItems: "start"
          }}
        >
          {/* Vehicle details */}
          <section
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 22,
              boxShadow: "0 8px 30px rgba(23,59,112,.07)"
            }}
          >
            <img
              src={
                vehicle.image?.startsWith("http")
                  ? vehicle.image
                  : `${window.location.origin}${vehicle.image}`
              }
              alt={vehicle.name}
              style={{
                width: "100%",
                height: 245,
                objectFit: "cover",
                borderRadius: 12,
                background: "#eaf2fc"
              }}
            />

            <span
              style={{
                display: "inline-block",
                marginTop: 18,
                color: "#3478C9",
                fontWeight: 800,
                fontSize: 12,
                textTransform: "uppercase"
              }}
            >
              {vehicle.category} · {vehicle.vehicleType}
            </span>

            <h2 style={{ color: "#173B70", margin: "8px 0 12px" }}>
              {vehicle.name}
            </h2>

            <div style={{ color: "#64748b", lineHeight: 1.9 }}>
              <div>
                {vehicle.seats} seats · {vehicle.fuelType} · {vehicle.transmission}
              </div>

              <div
                style={{
                  marginTop: 12,
                  color: "#173B70",
                  fontSize: 22,
                  fontWeight: 800
                }}
              >
                ₹{Number(vehicle.pricePerDay).toLocaleString("en-IN")}
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: "#64748b"
                  }}
                >
                  {" "}/ day
                </span>
              </div>
            </div>
          </section>

          {/* Booking form */}
          <section
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: 24,
              boxShadow: "0 8px 30px rgba(23,59,112,.07)"
            }}
          >
            <form onSubmit={checkAvailability}>
              <h2 style={{ color: "#173B70", marginTop: 0 }}>
                1. Select rental dates
              </h2>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: 14
                }}
              >
                <div>
                  <label style={labelStyle}>
                    <CalendarDays size={15} style={{ verticalAlign: "middle" }} />
                    {" "}PICKUP DATE
                  </label>

                  <input
                    style={fieldStyle}
                    type="date"
                    min={todayString}
                    value={pickupDate}
                    onChange={(e) => updateDates("pickup", e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label style={labelStyle}>
                    <CalendarDays size={15} style={{ verticalAlign: "middle" }} />
                    {" "}RETURN DATE
                  </label>

                  <input
                    style={fieldStyle}
                    type="date"
                    min={pickupDate || todayString}
                    value={returnDate}
                    onChange={(e) => updateDates("return", e.target.value)}
                    required
                  />
                </div>
              </div>

              {estimatedDays > 0 && (
                <div
                  style={{
                    background: "#eaf2fc",
                    padding: 14,
                    borderRadius: 10,
                    marginTop: 16,
                    color: "#173B70"
                  }}
                >
                  <div>{estimatedDays} rental day(s)</div>

                  <strong style={{ fontSize: 21 }}>
                    Estimated total: ₹{estimatedTotal.toLocaleString("en-IN")}
                  </strong>
                </div>
              )}

              <button
                type="submit"
                disabled={checking}
                style={{
                  width: "100%",
                  marginTop: 18,
                  padding: 14,
                  border: 0,
                  borderRadius: 9,
                  background: "#173B70",
                  color: "#fff",
                  fontWeight: 800,
                  cursor: "pointer",
                  opacity: checking ? .7 : 1
                }}
              >
                {checking ? "Checking..." : "Check Availability"}
              </button>
            </form>

            {availability && (
              <div
                style={{
                  marginTop: 16,
                  padding: 14,
                  borderRadius: 10,
                  background: availability.available ? "#eaf8ef" : "#fff1f1",
                  color: availability.available ? "#176b3a" : "#a12626"
                }}
              >
                <strong>
                  {availability.available
                    ? "Vehicle available!"
                    : "Not available for these dates"}
                </strong>

                <p style={{ margin: "6px 0 0" }}>
                  {availability.message}
                </p>
              </div>
            )}

            {message && !availability && !bookingSuccess && (
              <p
                role="alert"
                style={{
                  color: "#a12626",
                  background: "#fff1f1",
                  padding: 12,
                  borderRadius: 8
                }}
              >
                {message}
              </p>
            )}

            {/* Customer details */}
            {availability?.available && !bookingSuccess && (
              <form
                onSubmit={submitBooking}
                style={{
                  marginTop: 28,
                  borderTop: "1px solid #e5eaf1",
                  paddingTop: 22
                }}
              >
                <h2 style={{ color: "#173B70", marginTop: 0 }}>
                  2. Your details
                </h2>

                {customerToken && (
                  <p
                    style={{
                      color: "#176b3a",
                      background: "#eaf8ef",
                      padding: 11,
                      borderRadius: 8,
                      fontSize: 13
                    }}
                  >
                    <CheckCircle2 size={15} style={{ verticalAlign: "middle" }} />
                    {" "}Logged in as {savedCustomer?.name || "REVORA customer"}
                  </p>
                )}

                <div style={{ display: "grid", gap: 14 }}>
                  <div>
                    <label style={labelStyle}>FULL NAME</label>

                    <input
                      style={fieldStyle}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>EMAIL ADDRESS</label>

                    <input
                      style={fieldStyle}
                      type="email"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                    />
                  </div>

                  <div>
                    <label style={labelStyle}>PHONE NUMBER</label>

                    <input
                      style={fieldStyle}
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Enter your phone number"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    width: "100%",
                    marginTop: 18,
                    padding: 15,
                    border: 0,
                    borderRadius: 9,
                    background: "#3478C9",
                    color: "#fff",
                    fontWeight: 800,
                    cursor: "pointer",
                    opacity: submitting ? .7 : 1
                  }}
                >
                  {submitting ? "Submitting..." : "Confirm Booking Request"}
                </button>
              </form>
            )}

            {/* Booking success */}
            {bookingSuccess && (
              <div
                style={{
                  marginTop: 22,
                  padding: 18,
                  borderRadius: 12,
                  background: "#eaf8ef",
                  color: "#176b3a"
                }}
              >
                <CheckCircle2 size={28} />

                <h3 style={{ margin: "8px 0" }}>
                  Booking request submitted!
                </h3>

                <p style={{ margin: "5px 0" }}>
                  Booking ID: {bookingSuccess._id}
                </p>

                <p style={{ margin: "5px 0" }}>
                  Status: <strong>{bookingSuccess.status}</strong>
                </p>

                <p style={{ margin: "5px 0" }}>
                  Total: <strong>₹{Number(bookingSuccess.totalAmount).toLocaleString("en-IN")}</strong>
                </p>

                <p style={{ marginTop: 10 }}>
                  Your request is pending confirmation.
                </p>

                {customerToken && (
                  <p>
                    <Link
                      to="/my-bookings"
                      style={{ color: "#176b3a", fontWeight: 800 }}
                    >
                      View My Bookings
                    </Link>
                  </p>
                )}

                <Link
                  to="/fleet"
                  style={{ color: "#176b3a", fontWeight: 800 }}
                >
                  Browse more vehicles
                </Link>
              </div>
            )}

            <p
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: "#718096",
                fontSize: 12,
                marginTop: 20
              }}
            >
              <ShieldCheck size={16} />
              Your booking request is saved securely in the REVORA database.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

export default BookingPage;

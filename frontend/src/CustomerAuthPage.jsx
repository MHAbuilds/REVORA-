
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function CustomerAuthPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const isRegister = location.pathname === "/register";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "register" : "login";

      const payload = isRegister
        ? form
        : {
            email: form.email,
            password: form.password
          };

      const { data } = await axios.post(
        `${API}/customers/${endpoint}`,
        payload
      );

      localStorage.setItem("revoraCustomerToken", data.token);
      localStorage.setItem(
        "revoraCustomer",
        JSON.stringify(data.customer)
      );

      navigate("/my-bookings", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const fieldStyle = {
    width: "100%",
    padding: "13px",
    marginTop: "7px",
    marginBottom: "15px",
    border: "1px solid #d8e1ee",
    borderRadius: "9px",
    boxSizing: "border-box",
    fontSize: "15px"
  };

  return (
    <div
      style={{
        minHeight: "75vh",
        display: "grid",
        placeItems: "center",
        padding: "35px 18px",
        background: "#f5f8fd"
      }}
    >
      <form
        onSubmit={submit}
        style={{
          width: "100%",
          maxWidth: "430px",
          background: "white",
          padding: "35px",
          borderRadius: "18px",
          boxShadow: "0 10px 35px #173b7012",
          boxSizing: "border-box"
        }}
      >
        <Link
          to="/"
          style={{ color: "#3478c9", textDecoration: "none" }}
        >
          ← Back to REVORA
        </Link>

        <h1 style={{ color: "#173b70", marginBottom: "8px" }}>
          {isRegister ? "Create your account" : "Welcome back"}
        </h1>

        <p style={{ color: "#68778b", marginBottom: "25px" }}>
          {isRegister
            ? "Join REVORA and manage your journeys."
            : "Log in to manage your bookings."}
        </p>

        {isRegister && (
          <>
            <label>Full Name</label>
            <input
              style={fieldStyle}
              name="name"
              value={form.name}
              onChange={update}
              required
              placeholder="Your name"
            />

            <label>Phone Number</label>
            <input
              style={fieldStyle}
              name="phone"
              type="tel"
              value={form.phone}
              onChange={update}
              required
              placeholder="Your phone number"
            />
          </>
        )}

        <label>Email Address</label>
        <input
          style={fieldStyle}
          type="email"
          name="email"
          value={form.email}
          onChange={update}
          required
          placeholder="you@example.com"
        />

        <label>Password</label>
        <input
          style={fieldStyle}
          type="password"
          name="password"
          value={form.password}
          onChange={update}
          required
          minLength={isRegister ? 8 : 1}
          placeholder="Enter password"
        />

        {error && (
          <p style={{ color: "#c62828", fontSize: "14px" }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            marginTop: "10px",
            padding: "14px",
            background: "#173b70",
            color: "white",
            border: 0,
            borderRadius: "9px",
            fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer"
          }}
        >
          {loading
            ? "Please wait..."
            : isRegister
              ? "Create Account"
              : "Login"}
        </button>

        <p
          style={{
            textAlign: "center",
            marginTop: "22px",
            color: "#68778b"
          }}
        >
          {isRegister
            ? "Already have an account? "
            : "New to REVORA? "}

          <Link
            to={isRegister ? "/login" : "/register"}
            style={{ color: "#3478c9", fontWeight: 700 }}
          >
            {isRegister ? "Login" : "Create account"}
          </Link>
        </p>
      </form>
    </div>
  );
}

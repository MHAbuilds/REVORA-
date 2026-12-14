import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Send, ArrowRight } from "lucide-react";

function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [success, setSuccess] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSuccess(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    setSuccess(true);
    setForm({ name: "", email: "", message: "" });
  }

  const details = [
    {
      icon: <Mail size={21} />,
      title: "Email Us",
      value: "hafsaaiman7860@gmail.com",
      href: "mailto:hafsaaiman7860@gmail.com",
    },
    {
      icon: <Phone size={21} />,
      title: "Call Us",
      value: "+91 7624831707",
      href: "tel:+917624831707",
    },
    {
      icon: <MapPin size={21} />,
      title: "Our Location",
      value: "Bengaluru, Karnataka, India",
      href: null,
    },
  ];

  return (
    <main style={{ background: "#f7f9fc", minHeight: "75vh" }}>
      <section
        style={{
          background: "#173B70",
          color: "white",
          textAlign: "center",
          padding: "75px 20px",
        }}
      >
        <span style={{ color: "#D5B36A", letterSpacing: "3px" }}>
          WE'RE HERE TO HELP
        </span>
        <h1 style={{ fontSize: "clamp(35px, 5vw, 52px)", margin: "15px 0" }}>
          Get in Touch
        </h1>
        <p style={{ color: "#dce7f6", maxWidth: "550px", margin: "auto" }}>
          Have a question about your journey? We'd love to hear from you.
          Reach out to the REVORA team.
        </p>
      </section>

      <section
        style={{
          maxWidth: "1100px",
          margin: "auto",
          padding: "65px 20px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "35px",
        }}
      >
        <div>
          <span style={{ color: "#3478C9", letterSpacing: "2px" }}>
            CONTACT INFORMATION
          </span>
          <h2 style={{ color: "#173B70", fontSize: "32px" }}>
            Let's make your next journey memorable.
          </h2>
          <p style={{ color: "#64748b", lineHeight: 1.8 }}>
            Whether you need help choosing a vehicle or have a question
            about a booking, feel free to contact us.
          </p>

          <div style={{ display: "grid", gap: "22px", marginTop: "30px" }}>
            {details.map((item) => (
              <div
                key={item.title}
                style={{ display: "flex", gap: "15px", alignItems: "center" }}
              >
                <div
                  style={{
                    background: "#EAF2FC",
                    color: "#173B70",
                    padding: "13px",
                    borderRadius: "10px",
                  }}
                >
                  {item.icon}
                </div>
                <div>
                  <strong style={{ color: "#173B70" }}>{item.title}</strong>
                  <div style={{ marginTop: "5px" }}>
                    {item.href ? (
                      <a
                        href={item.href}
                        style={{ color: "#64748b", textDecoration: "none" }}
                      >
                        {item.value}
                      </a>
                    ) : (
                      <span style={{ color: "#64748b" }}>{item.value}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            background: "white",
            padding: "30px",
            borderRadius: "14px",
            boxShadow: "0 8px 30px rgba(23,59,112,0.08)",
          }}
        >
          <h2 style={{ color: "#173B70", marginTop: 0 }}>Send Us a Message</h2>
          <p style={{ color: "#64748b" }}>
            Fill in the details below and we'll be happy to help.
          </p>

          <form onSubmit={handleSubmit}>
            <label style={labelStyle}>Your Name</label>
            <input
              style={inputStyle}
              type="text"
              name="name"
              placeholder="Enter your name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <label style={labelStyle}>Email Address</label>
            <input
              style={inputStyle}
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <label style={labelStyle}>Your Message</label>
            <textarea
              style={{ ...inputStyle, minHeight: "125px", resize: "vertical" }}
              name="message"
              placeholder="How can we help you?"
              value={form.message}
              onChange={handleChange}
              required
            />

            <button
              type="submit"
              className="gold-button"
              style={{ border: "none", cursor: "pointer", marginTop: "10px" }}
            >
              Send Message <Send size={17} />
            </button>

            {success && (
              <p style={{ color: "#16834a", marginTop: "18px" }}>
                Thank you! Your message has been received in this demo.
              </p>
            )}
          </form>
        </div>
      </section>

      <div style={{ textAlign: "center", padding: "0 20px 55px" }}>
        <Link to="/fleet" className="outline-button">
          Explore Our Fleet <ArrowRight size={17} />
        </Link>
      </div>
    </main>
  );
}

const labelStyle = {
  display: "block",
  color: "#173B70",
  fontWeight: 600,
  margin: "18px 0 8px",
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "13px 14px",
  border: "1px solid #dbe3ef",
  borderRadius: "8px",
  fontSize: "15px",
  outlineColor: "#3478C9",
  fontFamily: "inherit",
};

export default ContactPage;
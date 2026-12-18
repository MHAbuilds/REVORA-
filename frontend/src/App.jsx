
import { useEffect, useState } from "react";
import axios from "axios";
import ContactPage from "./ContactPage";
import CustomerAuthPage from "./CustomerAuthPage";
import MyBookingsPage from "./MyBookingsPage";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Fuel,
  Gauge,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import "./App.css";
import BookingPage from "./BookingPage";
import AdminDashboard from "./AdminDashboard";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function useVehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    axios
      .get(`${API_URL}/vehicles`)
      .then((response) => {
        if (isMounted) {
          setVehicles(response.data.vehicles || []);
        }
      })
      .catch((err) => {
        console.error("Vehicle fetching error:", err);
        if (isMounted) {
          setError("Unable to load vehicles. Please try again.");
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return { vehicles, loading, error };
}

// NAVBAR
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={closeMenu}>
        <img
          src="/images/revora-logo.png"
          alt="REVORA - Your Journey. Your Choice."
          style={{
            height: "48px",
            width: "auto",
            maxWidth: "210px",
            objectFit: "contain",
            display: "block",
          }}
        />
      </Link>

      <button
        className="mobile-menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        {menuOpen ? <X /> : <Menu />}
      </button>

      <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
        <Link to="/" onClick={closeMenu}>Home</Link>
        <Link to="/fleet" onClick={closeMenu}>Our Fleet</Link>
        <Link to="/#about" onClick={closeMenu}>About Us</Link>
        <Link to="/contact" onClick={closeMenu}>Contact</Link>
        <Link to="/my-bookings" onClick={closeMenu}>My Bookings</Link>
        <Link to="/login" onClick={closeMenu}>Login</Link>
        <Link to="/register" onClick={closeMenu}>Register</Link>

        <Link
          to="/fleet"
          className="nav-login"
          onClick={closeMenu}
        >
          Explore Vehicles <ArrowUpRight size={15} />
        </Link>
      </nav>
    </header>
  );
}

// FOOTER
function Footer() {
  return (
    <footer className="footer" id="contact">
      <Link to="/" className="brand footer-brand">
        <img
          src="/images/revora-logo.png"
          alt="REVORA - Your Journey. Your Choice."
          style={{
            height: "48px",
            width: "auto",
            maxWidth: "210px",
            objectFit: "contain",
            display: "block",
          }}
        />
      </Link>

      <p>Premium journeys. Memorable destinations.</p>

      <div className="footer-bottom">
        <span>© 2026 Revora. All rights reserved.</span>
        <Link to="/">Back to home ↑</Link>
      </div>
    </footer>
  );
}

// VEHICLE CARD
function VehicleCard({ vehicle, bookingQuery = "" }) {
  const bookingLink = `/book/${vehicle._id}${
    bookingQuery ? `?${bookingQuery}` : ""
  }`;

  return (
    <article className="vehicle-card">
      <div className="vehicle-image">
        <img
          src={vehicle.image}
          alt={vehicle.name}
          loading="lazy"
        />

        <span className="vehicle-tag">
          {vehicle.tag || vehicle.category}
        </span>

        <Link
          to={bookingLink}
          className="vehicle-arrow"
          aria-label={`Book ${vehicle.name}`}
        >
          <ArrowUpRight size={20} />
        </Link>
      </div>

      <div className="vehicle-info">
        <span className="vehicle-category">
          {vehicle.category} · {vehicle.vehicleType}
        </span>

        <h3>{vehicle.name}</h3>

        <div className="vehicle-specs">
          <span>
            <Users size={15} /> {vehicle.seats} Seats
          </span>

          <span>
            <Fuel size={15} /> {vehicle.fuelType}
          </span>

          <span>
            <Gauge size={15} /> {vehicle.transmission}
          </span>
        </div>

        <div className="vehicle-bottom">
          <div className="vehicle-price">
            <strong>
              ₹{Number(vehicle.pricePerDay).toLocaleString("en-IN")}
            </strong>
            <span>/ day</span>
          </div>

          <Link to={bookingLink} className="book-button">
            View Details <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}

// HOME PAGE
function HomePage() {
  const navigate = useNavigate();
  const { vehicles, loading, error } = useVehicles();

  const [location, setLocation] = useState("");
  const [pickup, setPickup] = useState("");
  const [returnDate, setReturnDate] = useState("");

  const today = new Date().toISOString().split("T")[0];

  function handleSearch() {
    if (pickup && pickup < today) {
      alert("Pickup date cannot be in the past.");
      return;
    }

    if (pickup && returnDate && returnDate <= pickup) {
      alert("Return date must be after the pickup date.");
      return;
    }

    const params = new URLSearchParams();

    if (location.trim()) {
      params.set("location", location.trim());
    }

    if (pickup) {
      params.set("pickup", pickup);
    }

    if (returnDate) {
      params.set("return", returnDate);
    }

    navigate(`/fleet?${params.toString()}`);
  }

  return (
    <>
      <section className="hero" id="home">
        <div className="hero-overlay" />

        <div className="hero-content">
          <div className="hero-label">
            <span /> PREMIUM CAR & BIKE RENTAL EXPERIENCE
          </div>

          <h1>
            Drive Beyond
            <br />
            <span>Ordinary.</span>
          </h1>

          <p>
            Discover the freedom of the road with a collection of
            exceptional vehicles. Your next journey starts here.
          </p>

          <div className="hero-actions">
            <Link to="/fleet" className="gold-button">
              Explore Our Fleet <ArrowRight size={18} />
            </Link>

            <a href="#about" className="text-button">
              Discover Revora <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="hero-trust">
            <div>
              <ShieldCheck size={18} />
              <span>Trusted Rentals</span>
            </div>

            <div>
              <CheckCircle2 size={18} />
              <span>Easy Booking</span>
            </div>

            <div>
              <CarFront size={18} />
              <span>Premium Fleet</span>
            </div>
          </div>
        </div>

        <div className="hero-bottom-text">
          <span>01 / 03</span>
          <span>THE ART OF DRIVING</span>
        </div>
      </section>

      {/* HOMEPAGE SEARCH */}
      <section className="search-section">
        <div className="search-heading">
          <span className="section-kicker">
            FIND YOUR PERFECT RIDE
          </span>
          <h2>Where will the road take you?</h2>
        </div>

        <div className="search-box">
          <div className="search-field">
            <label>
              <MapPin size={17} /> PICKUP LOCATION
            </label>

            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Enter your location"
            />
          </div>

          <div className="search-divider" />

          <div className="search-field">
            <label>
              <CalendarDays size={17} /> PICKUP DATE
            </label>

            <input
              type="date"
              min={today}
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
            />
          </div>

          <div className="search-divider" />

          <div className="search-field">
            <label>
              <CalendarDays size={17} /> RETURN DATE
            </label>

            <input
              type="date"
              min={pickup || today}
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
            />
          </div>

          <button className="search-button" onClick={handleSearch}>
            <Search size={19} /> Find Vehicles
          </button>
        </div>
      </section>

      {/* FEATURED VEHICLES */}
      <section className="fleet-section home-fleet">
        <div className="section-top">
          <div>
            <span className="section-kicker">OUR COLLECTION</span>
            <h2>Explore Our Fleet</h2>
            <p>
              Find the perfect vehicle for every journey and occasion.
            </p>
          </div>

          <Link to="/fleet" className="outline-button">
            View All Vehicles <ArrowRight size={17} />
          </Link>
        </div>

        <div className="vehicle-grid">
          {loading ? (
            <p>Loading our collection...</p>
          ) : error ? (
            <p>{error}</p>
          ) : vehicles.length > 0 ? (
            vehicles.slice(0, 3).map((vehicle) => (
              <VehicleCard
                key={vehicle._id}
                vehicle={vehicle}
              />
            ))
          ) : (
            <p>No vehicles available right now.</p>
          )}
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about-section" id="about">
        <div className="about-image">
          <img
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85"
            alt="Premium car on the road"
          />

          <div className="about-image-caption">
            <span>MORE THAN A RIDE</span>
            <strong>It's your journey.</strong>
          </div>
        </div>

        <div className="about-content">
          <span className="section-kicker">
            THE REVORA EXPERIENCE
          </span>

          <h2>
            Every journey
            <br />
            deserves <span>something</span>
            <br />
            extraordinary.
          </h2>

          <p>
            At Revora, we believe every journey should be as memorable
            as the destination. Explore a thoughtfully selected fleet
            and enjoy a simple, convenient rental experience.
          </p>

          <div className="about-points">
            <div>
              <CheckCircle2 size={19} />
              <span>Vehicles for every occasion</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Simple and convenient bookings</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Transparent rental pricing</span>
            </div>
          </div>

          <Link to="/fleet" className="gold-button">
            Find Your Ride <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="cta-section">
        <span className="section-kicker">READY WHEN YOU ARE</span>

        <h2>Your journey. Your choice.</h2>

        <p>
          The perfect drive is just a few clicks away. Find your
          vehicle and make every mile count.
        </p>

        <Link to="/fleet" className="gold-button">
          Start Exploring <ArrowRight size={18} />
        </Link>
      </section>
    </>
  );
}

// FLEET PAGE
function FleetPage() {
  const [searchParams] = useSearchParams();
  const { vehicles, loading, error } = useVehicles();

  // Location is a pickup preference, NOT a vehicle search term.
  const pickupLocation = searchParams.get("location") || "";
  const pickup = searchParams.get("pickup") || "";
  const returnDate = searchParams.get("return") || "";

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Vehicles");

  const bookingParams = new URLSearchParams();

  if (pickupLocation) {
    bookingParams.set("location", pickupLocation);
  }

  if (pickup) {
    bookingParams.set("pickup", pickup);
  }

  if (returnDate) {
    bookingParams.set("return", returnDate);
  }

  const bookingQuery = bookingParams.toString();

  const filteredVehicles = vehicles.filter((vehicle) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      vehicle.name?.toLowerCase().includes(searchText) ||
      vehicle.brand?.toLowerCase().includes(searchText) ||
      vehicle.model?.toLowerCase().includes(searchText);

    const matchesCategory =
      category === "All Vehicles" ||
      (category === "Car" && vehicle.vehicleType === "Car") ||
      (category === "Bike" && vehicle.vehicleType === "Bike") ||
      (category !== "Car" &&
        category !== "Bike" &&
        vehicle.category === category);

    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <section className="fleet-hero">
        <span className="section-kicker">
          THE REVORA COLLECTION
        </span>

        <h1>Find Your Perfect Ride.</h1>

        <p>
          Explore our collection and choose the vehicle for your next journey.
        </p>

        <div className="fleet-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <strong>Our Fleet</strong>
        </div>
      </section>

      <section className="fleet-page-section">
        <div className="fleet-toolbar">
          <div>
            <span className="section-kicker">CHOOSE YOUR DRIVE</span>

            <h2>Available Vehicles</h2>

            <p>
              {loading
                ? "Loading vehicles..."
                : `${filteredVehicles.length} vehicles in our collection`}
            </p>
          </div>

          <div className="fleet-controls">
            <div className="fleet-search">
              <Search size={18} />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search vehicles..."
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter vehicles by category"
            >
              <option value="All Vehicles">All Vehicles</option>
              <option value="Car">Cars</option>
              <option value="Bike">Bikes</option>
              <option value="Luxury">Luxury</option>
              <option value="SUV">SUV</option>
              <option value="Hatchback">Hatchback</option>
              <option value="Sedan">Sedan</option>
              <option value="Adventure Bike">Adventure Bikes</option>
              <option value="Roadster">Roadsters</option>
              <option value="Cruiser">Cruisers</option>
              <option value="Premium Roadster">Premium Roadsters</option>
              <option value="Sport Bike">Sport Bikes</option>
            </select>
          </div>
        </div>

        {(pickupLocation || pickup || returnDate) && (
          <div className="selected-dates">
            <MapPin size={17} />

            <span>
              {pickupLocation && (
                <>Pickup location: <strong>{pickupLocation}</strong>. </>
              )}
              {pickup && <>Pickup date: {pickup}. </>}
              {returnDate && <>Return date: {returnDate}.</>}
            </span>
          </div>
        )}

        <div className="vehicle-grid fleet-page-grid">
          {loading ? (
            <p>Loading vehicles...</p>
          ) : error ? (
            <p>{error}</p>
          ) : filteredVehicles.length > 0 ? (
            filteredVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle._id}
                vehicle={vehicle}
                bookingQuery={bookingQuery}
              />
            ))
          ) : (
            <div className="no-vehicles">
              <CarFront size={35} />

              <h3>No vehicles found</h3>

              <p>
                Try another vehicle name or category.
              </p>

              <button
                className="outline-button"
                onClick={() => {
                  setSearch("");
                  setCategory("All Vehicles");
                }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

// MAIN CUSTOMER APP LAYOUT
function AppLayout() {
  return (
    <div className="app">
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/fleet" element={<FleetPage />} />
        <Route path="/book/:vehicleId" element={<BookingPage />} />
        <Route path="/contact" element={<ContactPage />} />

        <Route path="/login" element={<CustomerAuthPage />} />
        <Route path="/register" element={<CustomerAuthPage />} />
        <Route path="/my-bookings" element={<MyBookingsPage />} />

        <Route path="*" element={<HomePage />} />
      </Routes>

      <Footer />
    </div>
  );
}

// APP ENTRY
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/*" element={<AppLayout />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
 

import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const markerIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const DEFAULT_POSITION = [12.9716, 77.5946];

function MapUpdater({ position }) {
  const map = useMap();

  useEffect(() => {
    map.setView(position, 14);
  }, [map, position]);

  return null;
}

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    }
  });

  return null;
}

export default function PickupLocationPicker({
  value,
  onChange,
  initialSearch = ""
}) {
  const [position, setPosition] = useState(
    value ? [value.latitude, value.longitude] : DEFAULT_POSITION
  );

  const [search, setSearch] = useState(initialSearch);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (initialSearch) {
      setSearch(initialSearch);
    }
  }, [initialSearch]);

  async function selectCoordinates(latitude, longitude) {
    setPosition([latitude, longitude]);
    setLoading(true);
    setMessage("Finding the selected address...");

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
      );

      if (!response.ok) {
        throw new Error("Address lookup failed.");
      }

      const data = await response.json();

      onChange({
        address: data.display_name || `${latitude}, ${longitude}`,
        latitude,
        longitude
      });

      setMessage("Pickup location selected successfully.");
    } catch {
      onChange({
        address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
        latitude,
        longitude
      });

      setMessage("Location selected. Address details could not be retrieved.");
    } finally {
      setLoading(false);
    }
  }

  async function searchLocation() {
    if (!search.trim()) {
      setMessage("Please enter an area or landmark.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&limit=1&q=${encodeURIComponent(search.trim())}`
      );

      if (!response.ok) {
        throw new Error("Location search failed.");
      }

      const results = await response.json();

      if (!results.length) {
        setMessage("Location not found. Try another search.");
        return;
      }

      const result = results[0];

      await selectCoordinates(
        Number(result.lat),
        Number(result.lon)
      );
    } catch {
      setMessage("Unable to search right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleSearchKeyDown(event) {
    if (event.key === "Enter") {
      event.preventDefault();
      searchLocation();
    }
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setMessage("Your browser does not support location access.");
      return;
    }

    setLoading(true);
    setMessage("Finding your current location...");

    navigator.geolocation.getCurrentPosition(
      async (result) => {
        await selectCoordinates(
          result.coords.latitude,
          result.coords.longitude
        );
      },
      () => {
        setLoading(false);
        setMessage("Location access denied. Please search manually.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000
      }
    );
  }

  return (
    <section style={styles.container}>
      <h3 style={styles.heading}>
        Where would you like to collect your vehicle?
      </h3>

      <p style={styles.description}>
        Search for an area, landmark or airport, or select a point directly on the map.
      </p>

      <div style={styles.searchRow}>
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={handleSearchKeyDown}
          placeholder="Search area or landmark..."
          style={styles.input}
        />

        <button
          type="button"
          onClick={searchLocation}
          disabled={loading}
          style={styles.searchButton}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      <button
        type="button"
        onClick={useCurrentLocation}
        disabled={loading}
        style={styles.locationButton}
      >
        Use my current location
      </button>

      <div style={styles.map}>
        <MapContainer
          center={position}
          zoom={13}
          scrollWheelZoom
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapUpdater position={position} />

          <MapClickHandler onSelect={selectCoordinates} />

          <Marker position={position} icon={markerIcon} />
        </MapContainer>
      </div>

      {value?.address && (
        <div style={styles.selected}>
          <strong>Selected pickup point</strong>
          <p>{value.address}</p>
        </div>
      )}

      {message && (
        <p style={styles.message} role="status">
          {message}
        </p>
      )}

      <p style={styles.note}>
        Your preferred pickup location will be reviewed and confirmed by REVORA before your booking is finalised.
      </p>
    </section>
  );
}

const styles = {
  container: {
    marginTop: 24,
    padding: 16,
    border: "1px solid #e1e8f1",
    borderRadius: 12,
    background: "#fff"
  },
  heading: {
    color: "#173B70",
    margin: "0 0 8px",
    fontSize: 17
  },
  description: {
    color: "#64748b",
    fontSize: 13,
    lineHeight: 1.6
  },
  searchRow: {
    display: "flex",
    gap: 8,
    marginTop: 14
  },
  input: {
    flex: 1,
    minWidth: 0,
    padding: 12,
    border: "1px solid #d7dfeb",
    borderRadius: 8,
    fontSize: 14
  },
  searchButton: {
    padding: "0 16px",
    border: 0,
    borderRadius: 8,
    background: "#173B70",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer"
  },
  locationButton: {
    marginTop: 10,
    padding: "10px 14px",
    border: "1px solid #3478C9",
    borderRadius: 8,
    background: "#eaf2fc",
    color: "#173B70",
    fontWeight: 700,
    cursor: "pointer"
  },
  map: {
    height: 300,
    marginTop: 14,
    borderRadius: 10,
    overflow: "hidden",
    zIndex: 0
  },
  selected: {
    marginTop: 14,
    padding: 12,
    borderRadius: 8,
    background: "#eaf8ef",
    color: "#176b3a",
    overflowWrap: "anywhere",
    fontSize: 13
  },
  message: {
    color: "#3478C9",
    fontSize: 13
  },
  note: {
    color: "#718096",
    fontSize: 12,         
    lineHeight: 1.6,
    marginBottom: 0
  }
};

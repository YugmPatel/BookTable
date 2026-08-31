import React, { useEffect, useRef } from "react"
import mapboxgl from "mapbox-gl"
import "mapbox-gl/dist/mapbox-gl.css"
import { FiMapPin } from "react-icons/fi"
import "../styles/AdminMapComponent.css"

const MAPBOX_ACCESS_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || ""

const AdminMapComponent = ({ initialLocation, restaurantName }) => {
  const mapContainer = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)

  useEffect(() => {
    if (!MAPBOX_ACCESS_TOKEN) {
      console.warn("Mapbox access token is not configured")
      return
    }

    // Set default location if not provided
    const defaultLocation = {
      longitude: -122.4194,
      latitude: 37.7749,
    } // San Francisco

    // Use provided location or default
    const location = initialLocation || defaultLocation
    const name = restaurantName || "Restaurant Location"

    // Initialize Mapbox
    mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN

    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [location.longitude, location.latitude],
      zoom: 15,
      pitch: 45,
      bearing: 0,
      antialias: true,
    })

    mapRef.current = map

    // Add navigation control (zoom in/out)
    map.addControl(new mapboxgl.NavigationControl(), "bottom-right")

    // Add 3D building layer when map loads
    map.on("load", () => {
      // Find the first symbol layer in the map style
      const layers = map.getStyle().layers
      let firstSymbolId
      for (const layer of layers) {
        if (layer.type === "symbol") {
          firstSymbolId = layer.id
          break
        }
      }

      // Enable 3D buildings
      map.setConfigProperty("3d-buildings", "enabled", true)

      // Add custom 3D building layer
      map.addLayer(
        {
          id: "3d-buildings-custom",
          source: "composite",
          "source-layer": "building",
          filter: ["==", "extrude", "true"],
          type: "fill-extrusion",
          minzoom: 12,
          paint: {
            "fill-extrusion-color": [
              "interpolate",
              ["linear"],
              ["get", "height"],
              0,
              "#e2e6e9",
              50,
              "#c9d0d6",
              100,
              "#aeb7c0",
              150,
              "#939ca6",
              200,
              "#7d8790",
              300,
              "#646e7a",
            ],
            "fill-extrusion-height": [
              "interpolate",
              ["linear"],
              ["zoom"],
              13,
              0,
              16,
              ["get", "height"],
            ],
            "fill-extrusion-base": [
              "interpolate",
              ["linear"],
              ["zoom"],
              13,
              0,
              16,
              ["get", "min_height"],
            ],
            "fill-extrusion-opacity": 0.7,
          },
        },
        firstSymbolId
      )

      // Add restaurant marker
      const markerElement = document.createElement("div")
      markerElement.className = "admin-marker"
      markerElement.innerHTML = `<div class="admin-marker-pin"><span>📍</span></div>`

      // Create popup with restaurant information
      const popup = new mapboxgl.Popup({
        offset: 25,
        closeButton: false,
        closeOnClick: false,
      }).setHTML(`
        <h3>${name}</h3>
        <p>Latitude: ${location.latitude.toFixed(6)}</p>
        <p>Longitude: ${location.longitude.toFixed(6)}</p>
      `)

      // Create marker at restaurant location
      const marker = new mapboxgl.Marker({
        element: markerElement,
        color: "#f44336", // Red color
        scale: 1.2,
      })
        .setLngLat([location.longitude, location.latitude])
        .setPopup(popup)
        .addTo(map)

      // Show popup by default
      marker.togglePopup()

      markerRef.current = marker
    })

    // Cleanup on unmount
    return () => {
      map.remove()
      if (markerRef.current) {
        markerRef.current.remove()
      }
    }
  }, [initialLocation, restaurantName])

  return (
    <div className="admin-map-wrapper">
      <div ref={mapContainer} className="admin-map-container" />
    </div>
  )
}

export default AdminMapComponent

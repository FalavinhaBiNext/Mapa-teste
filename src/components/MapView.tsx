import { MapContainer, TileLayer, Marker, Polyline, Popup } from "react-leaflet";
import { Empresa } from "@/types/empresa";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapClickHandler } from "./MapClickHandler";

// Fix leaflet default marker icon
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Custom icon for manual points
const manualPointIcon = new L.Icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  className: "manual-point-marker",
});

interface MapViewProps {
  empresas: Empresa[];
  rota: [number, number][];
  manualPoints: [number, number][];
  manualClickMode: boolean;
  onEmpresaClick: (empresa: Empresa) => void;
  onMapClick: (lat: number, lng: number) => void;
}

export const MapView = ({ 
  empresas, 
  rota, 
  manualPoints,
  manualClickMode,
  onEmpresaClick,
  onMapClick 
}: MapViewProps) => {
  return (
    <div className="h-[calc(100vh-8rem)] w-full rounded-xl overflow-hidden shadow-lg border border-border">
      <MapContainer
        center={[-25.4284, -49.2733] as L.LatLngExpression}
        zoom={12}
        style={{ height: "100%", width: "100%" }}
        className="z-0"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler enabled={manualClickMode} onMapClick={onMapClick} />

        {empresas.map((empresa) => (
          <Marker
            key={empresa.id}
            position={[empresa.lat, empresa.lng] as L.LatLngExpression}
            eventHandlers={{
              click: () => onEmpresaClick(empresa),
            }}
          >
            <Popup>
              <div className="text-sm">
                <p className="font-semibold text-foreground">{empresa.nome}</p>
                <p className="text-xs text-muted-foreground">{empresa.endereco}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {manualPoints.map((point, index) => (
          <Marker
            key={`manual-${index}`}
            position={point as L.LatLngExpression}
            icon={manualPointIcon}
          >
            <Popup>
              <div className="text-sm">
                <p className="font-semibold text-foreground">
                  {index === 0 ? "Ponto de Origem" : "Ponto de Destino"}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {rota.length > 0 && (
          <Polyline 
            positions={rota as L.LatLngExpression[]} 
            pathOptions={{ 
              color: "#1976D2",
              weight: 4,
              opacity: 0.7 
            }}
          />
        )}
      </MapContainer>
    </div>
  );
};

import React from 'react';
import { DistributionCenter, IssueType } from '../types/portal';

const DC_CORRIDOR_META: Record<
  DistributionCenter,
  { northHwy: string; mainCorridor: string; crossHwy: string; delayLabel: string; dock: string }
> = {
  Houston: {
    northHwy: 'BELTWAY 8 NORTH',
    mainCorridor: 'I-10 WEST CORRIDOR',
    crossHwy: 'HWY 290',
    delayLabel: 'I-10 DELAY',
    dock: 'ORIGIN · DOCK 04',
  },
  Dallas: {
    northHwy: 'I-635 LBJ FREEWAY',
    mainCorridor: 'I-35E NORTH CORRIDOR',
    crossHwy: 'US-75 CENTRAL',
    delayLabel: 'I-635 DELAY',
    dock: 'ORIGIN · BAY 04',
  },
  'Baton Rouge': {
    northHwy: 'AIRLINE HWY (US-61)',
    mainCorridor: 'I-10 / I-12 CORRIDOR',
    crossHwy: 'HWY 73',
    delayLabel: 'I-10 BRIDGE',
    dock: 'ORIGIN · DOCK 02',
  },
  Jackson: {
    northHwy: 'I-220 BYPASS',
    mainCorridor: 'I-55 NORTH CORRIDOR',
    crossHwy: 'I-20 EAST',
    delayLabel: 'I-55 DELAY',
    dock: 'ORIGIN · DOCK 01',
  },
};

export const SamsaraRouteMap: React.FC<{
  dc: DistributionCenter;
  destinationName: string;
  driverName: string;
  truckNumber: string;
  isDelayed: boolean;
  progressPct?: number;
}> = ({ dc, destinationName, driverName, truckNumber, isDelayed, progressPct = 68 }) => {
  const truckX = isDelayed ? 395 : Math.round(115 + (475 - 115) * (progressPct / 100));
  const truckY = isDelayed ? 172 : 165;
  const corridor = DC_CORRIDOR_META[dc];

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
      <svg
        viewBox="0 0 640 310"
        className="w-full h-auto block select-none"
        role="img"
        aria-label={`Live fleet route map from ${dc} Distribution Center to ${destinationName}`}
      >
        <defs>
          <pattern id="grid-pattern" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1e293b" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Map Canvas */}
        <rect width="640" height="310" fill="#0f172a" />
        <rect width="640" height="310" fill="url(#grid-pattern)" />

        {/* Secondary Highway Grid */}
        <path d="M 0 95 L 640 95" stroke="#1e293b" strokeWidth="4" strokeDasharray="6 6" />
        <path d="M 0 235 L 640 235" stroke="#1e293b" strokeWidth="4" />
        <path d="M 220 0 L 220 310" stroke="#1e293b" strokeWidth="4" />
        <path d="M 460 0 L 460 310" stroke="#1e293b" strokeWidth="4" strokeDasharray="6 6" />

        {/* Highway Labels */}
        <text x="24" y="88" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">
          {corridor.northHwy}
        </text>
        <text x="24" y="252" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">
          {corridor.mainCorridor}
        </text>
        <text x="228" y="24" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">
          {corridor.crossHwy}
        </text>

        {/* Destination 12-Mile Geofence */}
        <circle
          cx="525"
          cy="145"
          r="54"
          fill={isDelayed ? 'rgba(220, 38, 38, 0.08)' : 'rgba(217, 119, 6, 0.1)'}
          stroke={isDelayed ? '#ef4444' : '#f59e0b'}
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text x="488" y="213" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">
          30-MIN GEOFENCE
        </text>

        {/* Planned Route Path */}
        <path
          d="M 95 190 C 180 190, 210 165, 295 165 L 430 165 C 470 165, 495 145, 525 145"
          fill="none"
          stroke="#334155"
          strokeWidth="8"
          strokeLinecap="round"
        />

        {/* Completed Route Segment */}
        <path
          d={`M 95 190 C 180 190, 210 165, 295 165 L ${truckX} ${truckY}`}
          fill="none"
          stroke={isDelayed ? '#f59e0b' : '#22c55e'}
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Remaining Route Segment */}
        <path
          d={`M ${truckX} ${truckY} L 430 165 C 470 165, 495 145, 525 145`}
          fill="none"
          stroke={isDelayed ? '#ef4444' : '#f59e0b'}
          strokeWidth="4"
          strokeDasharray="7 5"
          strokeLinecap="round"
        />

        {/* Traffic Congestion Zone when Delayed */}
        {isDelayed && (
          <g>
            <rect x="405" y="138" width="84" height="22" rx="4" fill="#991b1b" stroke="#f87171" strokeWidth="1" />
            <text x="412" y="153" fill="#fef2f2" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              {corridor.delayLabel}
            </text>
          </g>
        )}

        {/* Origin DC Marker */}
        <g transform="translate(95, 190)">
          <circle r="10" fill="#0f172a" stroke="#94a3b8" strokeWidth="3" />
          <rect x="-4" y="-4" width="8" height="8" fill="#e2e8f0" rx="1" />
          <text x="-38" y="26" fill="#e2e8f0" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            {dc} DC
          </text>
          <text x="-38" y="40" fill="#64748b" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            {corridor.dock}
          </text>
        </g>

        {/* Intermediate Stop Marker */}
        <g transform="translate(265, 165)">
          <circle r="6" fill="#16a34a" stroke="#0f172a" strokeWidth="2" />
          <text x="-28" y="-14" fill="#86efac" fontSize="10" fontFamily="JetBrains Mono, monospace">
            STOP 1 · CLEARED
          </text>
        </g>

        {/* Destination Job Site Marker */}
        <g transform="translate(525, 145)">
          <circle r="10" fill="#f59e0b" stroke="#0f172a" strokeWidth="3" />
          <circle r="3.5" fill="#0f172a" />
          <text x="-55" y="-18" fill="#f8fafc" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            {destinationName.split(' - ')[0]}
          </text>
          <text x="-45" y="-6" fill="#fbbf24" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
            STOP 2 · JOB SITE
          </text>
        </g>

        {/* Live Samsara Truck Pin */}
        <g transform={`translate(${truckX}, ${truckY})`}>
          <circle r="20" fill={isDelayed ? 'rgba(239, 68, 68, 0.22)' : 'rgba(245, 158, 11, 0.25)'} />
          <rect
            x="-14"
            y="-14"
            width="28"
            height="28"
            rx="6"
            fill={isDelayed ? '#dc2626' : '#d97706'}
            stroke="#ffffff"
            strokeWidth="2"
          />
          {/* Simple Truck Icon Path */}
          <path
            d="M-8 -4 H2 V4 H-8 Z M2 -1 H7 L9 2 V4 H2 Z"
            fill="#ffffff"
          />
          <circle cx="-5" cy="6" r="2" fill="#0f172a" />
          <circle cx="5" cy="6" r="2" fill="#0f172a" />

          {/* Truck Telemetry Callout */}
          <rect x="-54" y="-44" width="118" height="22" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="1" />
          <text x="-46" y="-29" fill="#f8fafc" fontSize="10" fontWeight="600" fontFamily="JetBrains Mono, monospace">
            {truckNumber} · {driverName.split(' ')[0]}
          </text>
        </g>

        {/* Bottom Map Legend Bar */}
        <rect x="16" y="274" width="608" height="24" rx="4" fill="rgba(15, 23, 42, 0.9)" stroke="#334155" strokeWidth="1" />
        <text x="28" y="290" fill="#cbd5e1" fontSize="10" fontFamily="JetBrains Mono, monospace">
          LIVE FLEET GPS TELEMETRY · 58 MPH AVG · {isDelayed ? 'CONGESTION REROUTE ACTIVE' : 'ON-SCHEDULE CORRIDOR'}
        </text>
      </svg>
    </div>
  );
};

export const JobSiteDropoffIllustration: React.FC<{
  orderId: string;
  gpsCoords: string;
  signedAt: string;
  dropLocation: string;
}> = ({ orderId, gpsCoords, signedAt, dropLocation }) => {
  return (
    <div className="relative w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
      <svg
        viewBox="0 0 480 250"
        className="w-full h-auto block"
        role="img"
        aria-label={`Job site drop-off verification image for ${orderId}`}
      >
        {/* Sky & Job-Site Backdrop */}
        <rect width="480" height="150" fill="#e2e8f0" />
        <rect y="150" width="480" height="100" fill="#cbd5e1" />
        {/* Concrete Pad */}
        <polygon points="40,240 440,240 400,165 80,165" fill="#94a3b8" />
        {/* House Framing Silhouette */}
        <g opacity="0.55">
          <rect x="295" y="70" width="145" height="95" fill="#64748b" />
          <polygon points="285,70 367,25 450,70" fill="#475569" />
          <rect x="315" y="92" width="28" height="42" fill="#cbd5e1" />
          <rect x="365" y="92" width="46" height="28" fill="#cbd5e1" />
        </g>

        {/* Banded Lumber / Material Pallets */}
        <g transform="translate(95, 130)">
          {/* Pallet Base */}
          <rect x="0" y="60" width="140" height="10" fill="#78350f" />
          {/* Lumber Stack */}
          <rect x="4" y="22" width="132" height="38" fill="#d97706" stroke="#92400e" strokeWidth="1.5" />
          <line x1="4" y1="34" x2="136" y2="34" stroke="#b45309" strokeWidth="1" />
          <line x1="4" y1="47" x2="136" y2="47" stroke="#b45309" strokeWidth="1" />
          {/* Steel Strapping Bands */}
          <rect x="28" y="20" width="4" height="44" fill="#0f172a" />
          <rect x="108" y="20" width="4" height="44" fill="#0f172a" />
          {/* Keystone Barcode Tag */}
          <rect x="52" y="30" width="36" height="18" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="1" />
          <line x1="57" y1="35" x2="57" y2="43" stroke="#0f172a" strokeWidth="2" />
          <line x1="61" y1="35" x2="61" y2="43" stroke="#0f172a" strokeWidth="1" />
          <line x1="65" y1="35" x2="65" y2="43" stroke="#0f172a" strokeWidth="2" />
          <line x1="70" y1="35" x2="70" y2="43" stroke="#0f172a" strokeWidth="1" />
          <line x1="74" y1="35" x2="74" y2="43" stroke="#0f172a" strokeWidth="2.5" />
          <line x1="80" y1="35" x2="80" y2="43" stroke="#0f172a" strokeWidth="1" />
        </g>

        {/* Secondary Wrapped Pallet */}
        <g transform="translate(250, 146)">
          <rect x="0" y="44" width="90" height="8" fill="#78350f" />
          <rect x="4" y="10" width="82" height="34" fill="#334155" stroke="#1e293b" strokeWidth="1.5" />
          <rect x="18" y="10" width="4" height="38" fill="#f59e0b" />
          <rect x="68" y="10" width="4" height="38" fill="#f59e0b" />
        </g>

        {/* Timestamp & GPS Verification Strip */}
        <rect x="0" y="208" width="480" height="42" fill="rgba(15, 23, 42, 0.92)" />
        <text x="14" y="225" fill="#fbbf24" fontSize="10.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
          ePoD CAPTURED · {orderId} · GPS {gpsCoords}
        </text>
        <text x="14" y="240" fill="#cbd5e1" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
          {signedAt} · {dropLocation}
        </text>
      </svg>
    </div>
  );
};

export const KeystoneMark: React.FC<{ className?: string }> = ({ className = 'h-6 w-6' }) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M4.5 5.5C4.5 4.67157 5.17157 4 6 4H22C22.8284 4 23.5 4.67157 23.5 5.5L20.4 22.8C20.26 23.5 19.65 24 18.93 24H9.07C8.35 24 7.74 23.5 7.6 22.8L4.5 5.5Z"
      fill="#D97706"
    />
    <path
      d="M9.5 8.5H18.5L17.1 19.5H10.9L9.5 8.5Z"
      fill="#161B22"
    />
    <path
      d="M11.6 11.2H16.4L15.8 14.5H12.2L11.6 11.2Z"
      fill="#F59E0B"
    />
  </svg>
);

export const SignatureVector: React.FC<{ signerName: string }> = ({ signerName }) => {
  return (
    <div className="rounded-lg border border-[#E3DFD5] bg-[#FFFFFF] px-4 py-3">
      <svg viewBox="0 0 320 72" className="w-full h-16" aria-label={`Electronic signature of ${signerName}`}>
        <line x1="12" y1="56" x2="308" y2="56" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
        <path
          d="M 28 46 C 34 16, 48 12, 46 44 C 44 56, 62 24, 74 36 C 84 46, 90 28, 102 38 C 110 44, 124 18, 134 36 C 142 48, 152 32, 166 36 C 180 40, 198 20, 212 38 C 224 52, 246 30, 276 34"
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="14" y="68" fill="#64748b" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          SIGNED BY: {signerName.toUpperCase()}
        </text>
      </svg>
    </div>
  );
};

export const IssuePhotoPreview: React.FC<{ issueType: IssueType }> = ({ issueType }) => {
  const accent =
    issueType === 'Damaged Material'
      ? '#dc2626'
      : issueType === 'Short Shipment'
        ? '#d97706'
        : '#2563eb';

  return (
    <svg
      viewBox="0 0 280 120"
      className="w-full h-28 rounded-lg border border-slate-200 bg-slate-100"
      aria-label={`Attached evidence preview for ${issueType}`}
    >
      <rect width="280" height="120" fill="#f1f5f9" />
      <rect x="20" y="28" width="120" height="64" rx="4" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
      <rect x="28" y="38" width="104" height="14" fill="#d97706" opacity="0.7" />
      <rect x="28" y="56" width="104" height="14" fill="#b45309" opacity="0.65" />
      <circle cx="115" cy="52" r="18" fill="none" stroke={accent} strokeWidth="2.5" strokeDasharray="4 3" />
      <text x="155" y="48" fill="#0f172a" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
        {issueType}
      </text>
      <text x="155" y="66" fill="#64748b" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
        JOB-SITE CAM · AUTO-TAGGED
      </text>
      <text x="155" y="82" fill={accent} fontSize="9.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
        READY TO ATTACH
      </text>
    </svg>
  );
};

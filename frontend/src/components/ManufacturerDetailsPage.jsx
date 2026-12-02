import React from 'react';
import { ArrowLeft, Building2, Factory, MapPin, ShieldCheck } from 'lucide-react';

const MANUFACTURER_UNITS = [
  {
    serialNumber: '1',
    plantCode: 'RSA',
    name: 'RAS Harbal',
    subName: 'RSA Herboceuticals group of (RSA Herbal Pharmaceutical)',
    address: 'Manufacturer in Prahladpura, Rajasthan',
    pincode: '302022',
  },
  {
    serialNumber: '2',
    plantCode: 'MD',
    name: 'MUSCLE DOMINATOR PVT. LTD.',
    subName: '',
    address: 'B-1, Bajrang Vihar, Jaipur (Rajasthan)',
    pincode: '302018',
  },
];

export default function ManufacturerDetailsPage({ onGoBack }) {
  return (
    <div className="manufacturer-page-wrapper">
      {/* Subtle ambient background glow */}
      <div className="manufacturer-ambient-glow" />

      <div className="container manufacturer-container">
        {/* Top Bar: Back Button & Badge */}
        <div className="manufacturer-topbar">
          <button
            type="button"
            onClick={onGoBack}
            className="manufacturer-back-btn"
          >
            <ArrowLeft size={16} /> Back to Store
          </button>

          <div className="manufacturer-badge">
            <Factory size={15} style={{ color: '#d97706', flexShrink: 0 }} />
            <span>Authorized Manufacturing Units</span>
          </div>
        </div>

        {/* Page Heading */}
        <div className="manufacturer-header">
          <h1>
            Manufacturer <span>Details</span>
          </h1>
          <p>
            Official directory of authorized manufacturing facilities and plant codes for EL MEN Nutrition products.
          </p>
        </div>

        {/* Tabular Directory Card */}
        <div className="animate-fade-in manufacturer-table-card">
          <div className="manufacturer-table-scroll">
            <table className="manufacturer-table">
              <thead>
                <tr>
                  <th className="manufacturer-th-serial">Serial Number</th>
                  <th className="manufacturer-th-code">Plant Code</th>
                  <th className="manufacturer-th-details">Manufacturer&apos;s Details</th>
                </tr>
              </thead>
              <tbody>
                {MANUFACTURER_UNITS.map((unit) => (
                  <tr key={unit.plantCode}>
                    <td data-label="Serial Number" className="manufacturer-td-serial">
                      {unit.serialNumber}
                    </td>
                    <td data-label="Plant Code" className="manufacturer-td-code">
                      <span className="manufacturer-plant-badge">{unit.plantCode}</span>
                    </td>
                    <td data-label="Manufacturer's Details" className="manufacturer-td-details">
                      <div className="manufacturer-details-cell">
                        <div className="manufacturer-name-row">
                          <Building2 size={17} style={{ color: '#d97706', flexShrink: 0 }} />
                          <span className="manufacturer-name">{unit.name}</span>
                        </div>
                        {unit.subName && (
                          <div className="manufacturer-subname">{unit.subName}</div>
                        )}
                        {unit.address && (
                          <div className="manufacturer-address-row">
                            <MapPin size={15} style={{ color: '#64748b', flexShrink: 0 }} />
                            <span>{unit.address}</span>
                          </div>
                        )}
                        {unit.pincode && (
                          <div className="manufacturer-pincode-wrap">
                            <span className="manufacturer-pincode-badge">
                              Pincode: {unit.pincode}
                            </span>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Assurances & Standards */}
        <div className="manufacturer-standards-card">
          <div className="manufacturer-standards-header">
            <ShieldCheck size={20} style={{ color: '#16a34a', flexShrink: 0 }} />
            <span>Facility Standards &amp; Quality Control</span>
          </div>
          <ul className="manufacturer-standards-list">
            <li>Formulated and packed under strict GMP and FSSAI certified conditions.</li>
            <li>USA imported premium raw ingredients processed with high precision.</li>
            <li>Every production batch is tested for purity, potency, and safety.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

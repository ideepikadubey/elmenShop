import React from 'react';
import { ArrowLeft, Building2, Factory, FileCheck2, MapPin, ShieldCheck, Store } from 'lucide-react';

const MARKETED_BY_UNITS = [
  {
    id: '1',
    title: '1. EL MEN – PUNE',
    address: 'Plot No. 701, Solicia Phase 2, Baif Road, Wagholi, Pune, Maharashtra – 412207.',
    fssaiLabel: 'FSSAI Lic. No.',
    fssaiNumber: '21526083008295',
  },
  {
    id: '2',
    title: '2. EL MEN – JAIPUR',
    address: 'Plot No. 79, A Block, Shriram Vihar, Jagatpura, Jaipur, Rajasthan – 302017.',
    fssaiLabel: 'FSSAI Reg. No.',
    fssaiNumber: '22226059001109',
  },
];

const MANUFACTURER_UNITS = [
  {
    serialNumber: '1',
    plantCode: 'RSA',
    name: 'RSA Herbal Pharmaceuticals',
    address: 'F-26, RIICO Industrial Area, Prahladpura, Jaipur, Rajasthan – 302022',
    fssaiLicense: '12223999000156',
  },
  {
    serialNumber: '2',
    plantCode: 'MD',
    name: 'Muscle Dominator Pvt. Ltd.',
    address: 'B-1, Bajrang Vihar, Jaipur, Rajasthan – 302018',
    fssaiLicense: '2221027000229',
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
            Official directory of marketing offices, authorized manufacturing facilities, plant codes, and FSSAI license details for EL MEN Nutrition products.
          </p>
        </div>

        {/* Marketed By Section (Above the Table) */}
        <div className="animate-fade-in manufacturer-marketed-section">
          <div className="manufacturer-section-heading">
            <Store size={18} style={{ color: '#d97706', flexShrink: 0 }} />
            <h2>MARKETED BY:</h2>
          </div>

          <div className="manufacturer-marketed-grid">
            {MARKETED_BY_UNITS.map((office) => (
              <div key={office.id} className="manufacturer-marketed-card">
                <h3 className="manufacturer-marketed-title">{office.title}</h3>
                <div className="manufacturer-marketed-address">
                  <MapPin size={15} style={{ color: '#64748b', flexShrink: 0, marginTop: '3px' }} />
                  <span>{office.address}</span>
                </div>
                <div className="manufacturer-fssai-pill">
                  <FileCheck2 size={14} style={{ color: '#b45309', flexShrink: 0 }} />
                  <span>
                    <strong>{office.fssaiLabel}:</strong> {office.fssaiNumber}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Manufactured By Section Heading */}
        <div className="manufacturer-section-heading">
          <Factory size={18} style={{ color: '#d97706', flexShrink: 0 }} />
          <h2>MANUFACTURED BY:</h2>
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
                  <th className="manufacturer-th-fssai">FSSAI License Number</th>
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
                        {unit.address && (
                          <div className="manufacturer-address-row">
                            <MapPin size={15} style={{ color: '#64748b', flexShrink: 0, marginTop: '3px' }} />
                            <span>{unit.address}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td data-label="FSSAI License Number" className="manufacturer-td-fssai">
                      <span className="manufacturer-fssai-badge">{unit.fssaiLicense}</span>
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

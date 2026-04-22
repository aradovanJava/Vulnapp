import React from 'react'

const VULNS = [
  { id: 'A01', name: 'Broken Access Control',     color: '#e63946', items: [
    { vuln: 'IDOR on /api/users/{id}', tool: 'ZAP + Manual', severity: 'HIGH' },
    { vuln: 'No auth on DELETE /api/users/{id}', tool: 'ZAP', severity: 'HIGH' },
    { vuln: 'Path Traversal /api/files/read?filename=../../etc/passwd', tool: 'ZAP + Snyk', severity: 'CRITICAL' },
    { vuln: 'Open Redirect /api/redirect?url=http://evil.com', tool: 'ZAP', severity: 'MEDIUM' },
    { vuln: 'No rate limiting on any endpoint', tool: 'ZAP', severity: 'MEDIUM' },
  ]},
  { id: 'A02', name: 'Security Misconfiguration', color: '#8e44ad', items: [
    { vuln: 'CSRF protection disabled', tool: 'ZAP', severity: 'HIGH' },
    { vuln: 'CORS wildcard (*) on all origins', tool: 'ZAP', severity: 'MEDIUM' },
    { vuln: 'H2 console open (no auth) at /h2-console', tool: 'ZAP + Manual', severity: 'CRITICAL' },
    { vuln: 'All Actuator endpoints exposed (/actuator/**)', tool: 'ZAP', severity: 'HIGH' },
    { vuln: 'Full stack traces returned in error responses', tool: 'ZAP + SonarQube', severity: 'MEDIUM' },
    { vuln: 'No Content-Security-Policy header', tool: 'ZAP', severity: 'MEDIUM' },
    { vuln: 'X-Frame-Options disabled (Clickjacking)', tool: 'ZAP', severity: 'MEDIUM' },
  ]},
  { id: 'A03', name: 'Software Supply Chain Failures',     color: '#16a085', items: [
    { vuln: 'jjwt 0.9.1 — known CVEs', tool: 'Snyk', severity: 'HIGH' },
    { vuln: 'commons-collections 3.2.1 — deserialization RCE gadget', tool: 'Snyk', severity: 'CRITICAL' },
    { vuln: 'commons-text 1.9 — CVE-2022-42889 (Text4Shell)', tool: 'Snyk', severity: 'CRITICAL' },
  ]},
  { id: 'A04', name: 'Cryptographic Failures',    color: '#e67e22', items: [
    { vuln: 'MD5 password hashing (no salt)', tool: 'SonarQube + Snyk Code', severity: 'HIGH' },
    { vuln: 'Plaintext SSN & credit card in DB', tool: 'SonarQube', severity: 'CRITICAL' },
    { vuln: 'Hardcoded JWT secret "secret123"', tool: 'SonarQube + Snyk', severity: 'CRITICAL' },
    { vuln: 'Sensitive data returned in API responses', tool: 'ZAP', severity: 'HIGH' },
    { vuln: 'JWT stored in localStorage (XSS-stealable)', tool: 'Snyk Code', severity: 'HIGH' },
  ]},
  { id: 'A05', name: 'Injection',                 color: '#c0392b', items: [
    { vuln: 'SQL Injection /api/users/search?name=\' OR \'1\'=\'1', tool: 'ZAP (Active Scan)', severity: 'CRITICAL' },
    { vuln: 'Stored XSS via /api/comments (raw HTML stored)', tool: 'ZAP + SonarQube', severity: 'HIGH' },
    { vuln: 'Reflected XSS /api/greet?name=<script>...', tool: 'ZAP', severity: 'HIGH' },
    { vuln: 'XXE /api/xml/parse (external entities enabled)', tool: 'ZAP + SonarQube', severity: 'CRITICAL' },
    { vuln: 'Command Injection /api/ping?host=; cat /etc/passwd', tool: 'ZAP + SonarQube', severity: 'CRITICAL' },
  ]},
  { id: 'A07', name: 'Authentication Failures',   color: '#2980b9', items: [
    { vuln: 'Hardcoded admin credentials in properties', tool: 'SonarQube + Snyk', severity: 'CRITICAL' },
    { vuln: 'No account lockout on brute force', tool: 'ZAP', severity: 'HIGH' },
    { vuln: 'Verbose login error reveals username existence', tool: 'ZAP + Manual', severity: 'MEDIUM' },
    { vuln: 'Role can be set to ADMIN via register endpoint', tool: 'ZAP + Manual', severity: 'CRITICAL' },
    { vuln: 'Weak HS256 JWT with short secret', tool: 'Manual', severity: 'HIGH' },
  ]},
  { id: 'A08', name: 'Software and Data Integrity Failures',        color: '#27ae60', items: [
    { vuln: 'Insecure Java deserialization /api/object/deserialize', tool: 'ZAP + SonarQube', severity: 'CRITICAL' },
    { vuln: 'Mass assignment in PUT /api/users/{id}', tool: 'ZAP + Manual', severity: 'HIGH' },
  ]},
]

const SEV_COLORS = { CRITICAL: '#e63946', HIGH: '#e67e22', MEDIUM: '#f1c40f', LOW: '#3498db' }

export default function VulnMapPage() {
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, marginBottom: 6 }}>🗺 Vulnerability Map</h1>
        <p style={{ color: '#8892a4', fontSize: 13 }}>
          All intentional vulnerabilities catalogued by OWASP category. Use this as a reference while scanning with ZAP, SonarQube, and Snyk.
        </p>
      </div>

      <div style={{ display: 'grid', gap: 16 }}>
        {VULNS.map(cat => (
          <div key={cat.id} className="card" style={{ borderLeft: `3px solid ${cat.color}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span style={{
                background: cat.color + '22', color: cat.color,
                border: `1px solid ${cat.color}55`, borderRadius: 4,
                padding: '2px 8px', fontWeight: 'bold', fontSize: 12
              }}>{cat.id}</span>
              <span style={{ fontWeight: 'bold', fontSize: 14 }}>{cat.name}</span>
              <span style={{ color: '#8892a4', fontSize: 12, marginLeft: 'auto' }}>{cat.items.length} vulnerabilities</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Vulnerability</th>
                  <th style={{ width: 180 }}>Detected By</th>
                  <th style={{ width: 90 }}>Severity</th>
                </tr>
              </thead>
              <tbody>
                {cat.items.map((item, i) => (
                  <tr key={i}>
                    <td style={{ fontFamily: 'Courier New', fontSize: 12 }}>{item.vuln}</td>
                    <td style={{ fontSize: 12, color: '#8892a4' }}>{item.tool}</td>
                    <td>
                      <span style={{
                        background: SEV_COLORS[item.severity] + '22',
                        color: SEV_COLORS[item.severity],
                        border: `1px solid ${SEV_COLORS[item.severity]}55`,
                        padding: '1px 6px', borderRadius: 3, fontSize: 10, fontWeight: 'bold'
                      }}>{item.severity}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  )
}

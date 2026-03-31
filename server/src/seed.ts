import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// SOC 2 Trust Service Criteria
const soc2Controls = [
  // Security (Common Criteria)
  { controlId: 'CC1.1', name: 'Control Environment', description: 'The entity demonstrates a commitment to integrity and ethical values.', category: 'Security' },
  { controlId: 'CC1.2', name: 'Board Oversight', description: 'The board of directors demonstrates independence from management and exercises oversight.', category: 'Security' },
  { controlId: 'CC1.3', name: 'Management Philosophy', description: 'Management establishes structures, reporting lines, and appropriate authorities.', category: 'Security' },
  { controlId: 'CC2.1', name: 'Information Communication', description: 'The entity obtains or generates and uses relevant information to support internal control functioning.', category: 'Security' },
  { controlId: 'CC2.2', name: 'Internal Communication', description: 'The entity communicates internally about objectives and responsibilities.', category: 'Security' },
  { controlId: 'CC3.1', name: 'Risk Assessment', description: 'The entity specifies objectives with sufficient clarity to enable identification of risks.', category: 'Security' },
  { controlId: 'CC3.2', name: 'Risk Identification', description: 'The entity identifies risks to the achievement of objectives and analyzes risks.', category: 'Security' },
  { controlId: 'CC3.3', name: 'Fraud Risk Assessment', description: 'The entity considers the potential for fraud in assessing risks.', category: 'Security' },
  { controlId: 'CC4.1', name: 'Monitoring Activities', description: 'The entity selects and develops ongoing evaluations to ascertain internal control components.', category: 'Security' },
  { controlId: 'CC4.2', name: 'Evaluations and Remediation', description: 'The entity evaluates and communicates deficiencies in a timely manner.', category: 'Security' },
  { controlId: 'CC5.1', name: 'Control Activities', description: 'The entity selects and develops control activities that contribute to mitigation of risks.', category: 'Security' },
  { controlId: 'CC5.2', name: 'Technology Controls', description: 'The entity deploys control activities through policies and procedures over technology.', category: 'Security' },
  { controlId: 'CC6.1', name: 'Logical Access', description: 'The entity implements logical access security software over protected information assets.', category: 'Security' },
  { controlId: 'CC6.2', name: 'Access Provisioning', description: 'Prior to issuing system credentials, the entity registers authorized users.', category: 'Security' },
  { controlId: 'CC6.3', name: 'Access Removal', description: 'The entity removes access to protected information assets when appropriate.', category: 'Security' },
  { controlId: 'CC6.4', name: 'Access Review', description: 'The entity reviews user access rights to protected information assets.', category: 'Security' },
  { controlId: 'CC6.5', name: 'Security Events', description: 'The entity implements controls to prevent or detect unauthorized or malicious software.', category: 'Security' },
  { controlId: 'CC6.6', name: 'Vulnerability Management', description: 'The entity implements controls to prevent or detect unauthorized or malicious mobile code.', category: 'Security' },
  { controlId: 'CC7.1', name: 'Security Incidents', description: 'The entity identifies and develops activities to respond to security incidents.', category: 'Security' },
  { controlId: 'CC7.2', name: 'Incident Response', description: 'The entity responds to identified security incidents by containing, investigating, and resolving.', category: 'Security' },
  { controlId: 'CC8.1', name: 'Change Management', description: 'The entity authorizes, designs, develops, configures, tests, approves, and implements changes.', category: 'Security' },
  // Availability
  { controlId: 'A1.1', name: 'Availability Commitment', description: 'The entity maintains commitments to availability.', category: 'Availability' },
  { controlId: 'A1.2', name: 'Recovery Planning', description: 'The entity has recovery procedures for continuity of processing.', category: 'Availability' },
  // Processing Integrity
  { controlId: 'PI1.1', name: 'Processing Accuracy', description: 'The entity uses and maintains complete and accurate data processing.', category: 'Processing Integrity' },
  // Confidentiality
  { controlId: 'C1.1', name: 'Confidentiality Commitment', description: 'The entity identifies and maintains confidential information.', category: 'Confidentiality' },
  { controlId: 'C1.2', name: 'Data Disposal', description: 'The entity disposes of confidential information securely.', category: 'Confidentiality' },
  // Privacy
  { controlId: 'P1.1', name: 'Privacy Notice', description: 'The entity provides notice about its privacy practices.', category: 'Privacy' },
  { controlId: 'P2.1', name: 'Choice and Consent', description: 'The entity obtains consent for collection, use, and disclosure.', category: 'Privacy' },
  { controlId: 'P3.1', name: 'Data Collection', description: 'The entity collects personal information only as needed.', category: 'Privacy' },
  { controlId: 'P4.1', name: 'Access to Data', description: 'The entity provides access to personal information upon request.', category: 'Privacy' },
  { controlId: 'P5.1', name: 'Data Quality', description: 'The entity maintains accurate and complete personal information.', category: 'Privacy' },
  { controlId: 'P6.1', name: 'Monitoring and Enforcement', description: 'The entity monitors compliance with privacy practices.', category: 'Privacy' },
];

// ISO 27001 Annex A Controls
const iso27001Controls = [
  // A.5 Information Security Policies
  { controlId: 'A.5.1', name: 'Policies for Information Security', description: 'Management direction for information security.', category: 'Organizational' },
  { controlId: 'A.5.2', name: 'Review of Policies', description: 'Policies shall be reviewed at planned intervals.', category: 'Organizational' },
  // A.6 Organization of Information Security
  { controlId: 'A.6.1', name: 'Internal Organization', description: 'All information security responsibilities shall be defined.', category: 'Organizational' },
  { controlId: 'A.6.2', name: 'Mobile Devices and Teleworking', description: 'A policy and security measures for mobile devices.', category: 'Organizational' },
  // A.7 Human Resource Security
  { controlId: 'A.7.1', name: 'Prior to Employment', description: 'Background verification for candidates for employment.', category: 'Human' },
  { controlId: 'A.7.2', name: 'During Employment', description: 'Management requires all employees to apply information security.', category: 'Human' },
  { controlId: 'A.7.3', name: 'Termination of Employment', description: 'Information security responsibilities shall remain valid after termination.', category: 'Human' },
  // A.8 Asset Management
  { controlId: 'A.8.1', name: 'Responsibility for Assets', description: 'Assets associated with information shall be identified.', category: 'Technical' },
  { controlId: 'A.8.2', name: 'Information Classification', description: 'Information shall be classified in terms of legal requirements.', category: 'Technical' },
  { controlId: 'A.8.3', name: 'Media Handling', description: 'Procedures shall exist for media handling.', category: 'Technical' },
  // A.9 Access Control
  { controlId: 'A.9.1', name: 'Access Control Policy', description: 'An access control policy shall be established.', category: 'Technical' },
  { controlId: 'A.9.2', name: 'User Access Management', description: 'A formal user registration process shall exist.', category: 'Technical' },
  { controlId: 'A.9.3', name: 'User Responsibilities', description: 'Users shall be made aware of their responsibilities.', category: 'Technical' },
  { controlId: 'A.9.4', name: 'System and Application Access', description: 'Access to systems shall be controlled by secure authentication.', category: 'Technical' },
  // A.10 Cryptography
  { controlId: 'A.10.1', name: 'Cryptographic Controls', description: 'A policy on cryptographic controls for information protection.', category: 'Technical' },
  // A.11 Physical and Environmental
  { controlId: 'A.11.1', name: 'Secure Areas', description: 'Security perimeters shall be defined and used.', category: 'Physical' },
  { controlId: 'A.11.2', name: 'Equipment Security', description: 'Equipment shall be protected from physical and environmental threats.', category: 'Physical' },
  // A.12 Operations Security
  { controlId: 'A.12.1', name: 'Operational Procedures', description: 'Operating procedures shall be documented and made available.', category: 'Technical' },
  { controlId: 'A.12.2', name: 'Protection from Malware', description: 'Detection, prevention, and recovery controls for malware.', category: 'Technical' },
  { controlId: 'A.12.3', name: 'Backup', description: 'Backup copies of information shall be maintained.', category: 'Technical' },
  { controlId: 'A.12.4', name: 'Logging and Monitoring', description: 'Events shall be logged and reviewed regularly.', category: 'Technical' },
  // A.13 Communications Security
  { controlId: 'A.13.1', name: 'Network Security', description: 'Networks shall be managed and controlled to protect information.', category: 'Technical' },
  // A.14 System Acquisition and Development
  { controlId: 'A.14.1', name: 'Security Requirements', description: 'Information security requirements shall be included in systems.', category: 'Technical' },
  { controlId: 'A.14.2', name: 'Security in Development', description: 'Security shall be designed into development processes.', category: 'Technical' },
  // A.15 Supplier Relationships
  { controlId: 'A.15.1', name: 'Supplier Agreements', description: 'Information security requirements shall be agreed with each supplier.', category: 'Organizational' },
  // A.16 Incident Management
  { controlId: 'A.16.1', name: 'Incident Management', description: 'Management responsibilities and procedures for incidents.', category: 'Organizational' },
  // A.17 Business Continuity
  { controlId: 'A.17.1', name: 'Business Continuity', description: 'Information security continuity shall be embedded in systems.', category: 'Organizational' },
  // A.18 Compliance
  { controlId: 'A.18.1', name: 'Compliance with Legal', description: 'All relevant statutory and regulatory requirements shall be met.', category: 'Organizational' },
  { controlId: 'A.18.2', name: 'Security Reviews', description: 'Security policies and procedures shall be reviewed regularly.', category: 'Organizational' },
];

async function main() {
  console.log('Seeding database...');
  
  // Create SOC 2 Framework
  const soc2 = await prisma.framework.upsert({
    where: { id: 'soc-2' },
    update: {},
    create: {
      id: 'soc-2',
      name: 'SOC 2',
      description: 'Service Organization Control 2 - Trust Service Criteria',
    }
  });
  
  // Create SOC 2 Controls
  for (const control of soc2Controls) {
    await prisma.control.upsert({
      where: { id: `soc-2-${control.controlId}` },
      update: {},
      create: {
        id: `soc-2-${control.controlId}`,
        frameworkId: soc2.id,
        controlId: control.controlId,
        name: control.name,
        description: control.description,
        category: control.category
      }
    });
  }
  
  // Create ISO 27001 Framework
  const iso27001 = await prisma.framework.upsert({
    where: { id: 'iso-27001' },
    update: {},
    create: {
      id: 'iso-27001',
      name: 'ISO 27001',
      description: 'Information Security Management System - Annex A Controls',
    }
  });
  
  // Create ISO 27001 Controls
  for (const control of iso27001Controls) {
    await prisma.control.upsert({
      where: { id: `iso-27001-${control.controlId}` },
      update: {},
      create: {
        id: `iso-27001-${control.controlId}`,
        frameworkId: iso27001.id,
        controlId: control.controlId,
        name: control.name,
        description: control.description,
        category: control.category
      }
    });
  }
  
  // HIPAA Framework
  const hipaa = await prisma.framework.upsert({
    where: { id: 'hipaa' },
    update: {},
    create: {
      id: 'hipaa',
      name: 'HIPAA',
      description: 'Health Insurance Portability and Accountability Act - Privacy & Security Rules',
    }
  });

  // HIPAA Controls (Privacy Rule, Security Rule, Breach Notification)
  const hipaaControls = [
    // Administrative Safeguards (164.308)
    { controlId: '164.308(a)(1)(i)', name: 'Security Management Process', description: 'Implement policies and procedures to prevent security violations.', category: 'Administrative' },
    { controlId: '164.308(a)(1)(ii)(A)', name: 'Risk Analysis', description: 'Conduct accurate and thorough assessment of potential risks.', category: 'Administrative' },
    { controlId: '164.308(a)(1)(ii)(B)', name: 'Risk Management', description: 'Implement security measures to reduce risks.', category: 'Administrative' },
    { controlId: '164.308(a)(1)(ii)(C)', name: 'Sanction Policy', description: 'Apply appropriate sanctions for violations.', category: 'Administrative' },
    { controlId: '164.308(a)(3)(i)', name: 'Workforce Security', description: 'Implement policies to ensure appropriate access.', category: 'Administrative' },
    { controlId: '164.308(a)(4)(i)', name: 'Information Access Management', description: 'Authorize access to ePHI.', category: 'Administrative' },
    { controlId: '164.308(a)(5)(i)', name: 'Security Awareness Training', description: 'Implement security awareness and training program.', category: 'Administrative' },
    { controlId: '164.308(a)(6)(i)', name: 'Security Incident Procedures', description: 'Implement policies for security incidents.', category: 'Administrative' },
    { controlId: '164.308(a)(7)(i)', name: 'Contingency Plan', description: 'Establish contingency plan for emergencies.', category: 'Administrative' },
    // Physical Safeguards (164.310)
    { controlId: '164.310(a)(1)', name: 'Facility Access Controls', description: 'Limit physical access to electronic information systems.', category: 'Physical' },
    { controlId: '164.310(b)', name: 'Workstation Use', description: 'Policies for workstation use and access.', category: 'Physical' },
    { controlId: '164.310(c)', name: 'Device and Media Controls', description: 'Policies for hardware and media disposal.', category: 'Physical' },
    // Technical Safeguards (164.312)
    { controlId: '164.312(a)(1)', name: 'Access Control', description: 'Implement technical policies for access control.', category: 'Technical' },
    { controlId: '164.312(b)', name: 'Audit Controls', description: 'Implement hardware and software procedures to record access.', category: 'Technical' },
    { controlId: '164.312(c)(1)', name: 'Integrity Controls', description: 'Protect ePHI from improper alteration.', category: 'Technical' },
    { controlId: '164.312(d)', name: 'Person or Entity Authentication', description: 'Verify identity of person or entity seeking access.', category: 'Technical' },
    { controlId: '164.312(e)(1)', name: 'Transmission Security', description: 'Implement technical security measures for ePHI transmission.', category: 'Technical' },
    // Breach Notification (164.400-414)
    { controlId: '164.400(a)', name: 'Breach Notification', description: 'Notify individuals of unsecured PHI breaches.', category: 'Breach' },
    { controlId: '164.402', name: 'Breach Definition', description: 'Definition of unsecured PHI breach.', category: 'Breach' },
  ];

  for (const control of hipaaControls) {
    await prisma.control.upsert({
      where: { id: `hipaa-${control.controlId}` },
      update: {},
      create: {
        id: `hipaa-${control.controlId}`,
        frameworkId: hipaa.id,
        controlId: control.controlId,
        name: control.name,
        description: control.description,
        category: control.category
      }
    });
  }

  // Create demo organization
  const demoOrg = await prisma.organization.upsert({
    where: { id: 'demo-org' },
    update: {},
    create: {
      id: 'demo-org',
      name: 'Demo Company',
    }
  });
  
  // Add some sample risks
  await prisma.risk.upsert({
    where: { id: 'risk-1' },
    update: {},
    create: {
      id: 'risk-1',
      organizationId: demoOrg.id,
      title: 'Data Breach Risk',
      description: 'Potential unauthorized access to customer data',
      inherentScore: 4,
      residualScore: 2,
      status: 'MITIGATING',
      category: 'operational'
    }
  });
  
  await prisma.risk.upsert({
    where: { id: 'risk-2' },
    update: {},
    create: {
      id: 'risk-2',
      organizationId: demoOrg.id,
      title: 'Vendor Security',
      description: 'Third-party vendor security gaps',
      inherentScore: 3,
      residualScore: 3,
      status: 'OPEN',
      category: 'compliance'
    }
  });
  
  console.log('Database seeded!');
  console.log(`- SOC 2: ${soc2Controls.length} controls`);
  console.log(`- ISO 27001: ${iso27001Controls.length} controls`);
  console.log(`- HIPAA: ${hipaaControls.length} controls`);
  
  return demoOrg;
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());

// Add more realistic sample data
async function addMoreData(demoOrg: any) {
  // More risks
  const risks = [
    { title: 'Insider Threat Risk', description: 'Potential data exfiltration by employees', inherentScore: 3, residualScore: 2, status: 'MITIGATING', category: 'operational' },
    { title: 'Cloud Vendor Dependence', description: 'Over-reliance on single cloud provider', inherentScore: 3, residualScore: 3, status: 'OPEN', category: 'strategic' },
    { title: 'Regulatory Changes', description: 'New compliance requirements from EU AI Act', inherentScore: 2, residualScore: 2, status: 'OPEN', category: 'compliance' },
    { title: 'Technical Debt', description: 'Legacy systems lacking security updates', inherentScore: 4, residualScore: 3, status: 'MITIGATING', category: 'operational' },
  ]
  
  for (const r of risks) {
    await prisma.risk.upsert({
      where: { id: `risk-${r.title.replace(/\s/g, '-').toLowerCase()}` },
      update: {},
      create: {
        id: `risk-${r.title.replace(/\s/g, '-').toLowerCase()}`,
        organizationId: demoOrg.id,
        ...r
      }
    })
  }
  
  // More findings
  const findings = [
    { title: 'Outdated SSL Certificates', severity: 'HIGH', status: 'OPEN', description: 'Multiple certificates expiring within 30 days' },
    { title: 'Missing Security Training Records', severity: 'MEDIUM', status: 'IN_PROGRESS', description: '15% of employees missing annual training' },
    { title: 'Unencrypted Laptop Found', severity: 'CRITICAL', status: 'RESOLVED', description: 'Lost laptop was found and secured' },
    { title: 'Vulnerability Scan Findings', severity: 'MEDIUM', status: 'IN_PROGRESS', description: '3 medium vulnerabilities need remediation' },
  ]
  
  for (const f of findings) {
    await prisma.finding.upsert({
      where: { id: `finding-${f.title.replace(/\s/g, '-').toLowerCase()}` },
      update: {},
      create: {
        id: `finding-${f.title.replace(/\s/g, '-').toLowerCase()}`,
        organizationId: demoOrg.id,
        ...f
      }
    })
  }
  
  // Sample policies
  const policies = [
    { title: 'Information Security Policy', content: 'This policy outlines the organization\'s commitment to information security. All employees must adhere to security best practices including strong password management, data classification, and incident reporting.' },
    { title: 'Acceptable Use Policy', content: 'Company resources must be used for business purposes. Personal use should be minimal and must not violate security policies or applicable laws.' },
    { title: 'Data Retention Policy', content: 'Customer data must be retained according to legal requirements. PII should be deleted after 7 years unless required for legal compliance.' },
  ]
  
  for (const p of policies) {
    const pid = `policy-${p.title.replace(/\s/g, '-').toLowerCase()}`
    await prisma.policy.upsert({
      where: { id: pid },
      update: {},
      create: {
        id: pid,
        organizationId: demoOrg.id,
        title: p.title,
        content: p.content,
        status: 'ACTIVE'
      }
    })
    await prisma.policyAcknowledgment.create({
      data: {
        policyId: pid,
        userEmail: 'john.smith@company.com'
      }
    })
  }
  
  console.log('Additional sample data created')
}

// Run
main()
  .then((org) => addMoreData(org))
  .catch(console.error)
  .finally(() => prisma.$disconnect())

import express from 'express';
import cors from 'cors';
import path from 'path';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'file:./dev.db'
    }
  }
});
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../client/dist')));
}

// SPA fallback
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../client/dist/index.html'));
  });
}

// Organizations
app.post('/api/organizations', async (req, res) => {
  const org = await prisma.organization.create({
    data: { name: req.body.name }
  });
  res.json(org);
});

app.get('/api/organizations/:id', async (req, res) => {
  const org = await prisma.organization.findUnique({
    where: { id: req.params.id },
    include: {
      risks: true,
      policies: { where: { status: 'ACTIVE' } },
      findings: { where: { status: { not: 'RESOLVED' } } },
      frameworkControls: { include: { control: true } }
    }
  });
  res.json(org);
});

app.get('/api/organizations', async (req, res) => {
  const orgs = await prisma.organization.findMany();
  res.json(orgs);
});

// Risks
app.get('/api/risks', async (req, res) => {
  const orgId = req.query.organizationId as string;
  const risks = await prisma.risk.findMany({
    where: orgId ? { organizationId: orgId } : undefined,
    orderBy: { createdAt: 'desc' }
  });
  res.json(risks);
});

app.post('/api/risks', async (req, res) => {
  const risk = await prisma.risk.create({
    data: {
      organizationId: req.body.organizationId,
      title: req.body.title,
      description: req.body.description,
      inherentScore: req.body.inherentScore || 3,
      residualScore: req.body.residualScore || 3,
      status: req.body.status || 'OPEN',
      category: req.body.category || 'operational'
    }
  });
  res.json(risk);
});

app.put('/api/risks/:id', async (req, res) => {
  const risk = await prisma.risk.update({
    where: { id: req.params.id },
    data: req.body
  });
  res.json(risk);
});

app.delete('/api/risks/:id', async (req, res) => {
  await prisma.risk.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// Frameworks & Controls
app.get('/api/frameworks', async (req, res) => {
  const frameworks = await prisma.framework.findMany({
    include: { controls: true }
  });
  res.json(frameworks);
});

app.get('/api/frameworks/:id/controls', async (req, res) => {
  const controls = await prisma.control.findMany({
    where: { frameworkId: req.params.id }
  });
  res.json(controls);
});

// Organization Controls (Compliance)
app.get('/api/organizations/:id/compliance', async (req, res) => {
  const orgId = req.params.id;
  
  const frameworks = await prisma.framework.findMany({
    include: {
      controls: {
        include: {
          organizationControls: {
            where: { organizationId: orgId }
          }
        }
      }
    }
  });
  
  const result = frameworks.map(fw => {
    const controls = fw.controls.map(c => c.organizationControls[0] || { controlId: c.id, status: 'NOT_APPLICABLE' });
    const compliant = controls.filter((c: any) => c.status === 'COMPLIANT').length;
    const total = controls.filter((c: any) => c.status !== 'NOT_APPLICABLE').length;
    const percentage = total > 0 ? Math.round((compliant / total) * 100) : 0;
    
    return {
      ...fw,
      controls: controls.map((c: any) => ({ ...c, control: fw.controls.find(x => x.id === c.controlId) })),
      compliancePercentage: percentage
    };
  });
  
  res.json(result);
});

app.put('/api/organizations/:orgId/controls/:controlId', async (req, res) => {
  const { orgId, controlId } = req.params;
  
  const existing = await prisma.organizationControl.findUnique({
    where: { organizationId_controlId: { organizationId: orgId, controlId } }
  });
  
  if (existing) {
    const updated = await prisma.organizationControl.update({
      where: { id: existing.id },
      data: {
        status: req.body.status,
        evidence: req.body.evidence,
        notes: req.body.notes
      }
    });
    res.json(updated);
  } else {
    const created = await prisma.organizationControl.create({
      data: {
        organizationId: orgId,
        controlId,
        status: req.body.status,
        evidence: req.body.evidence,
        notes: req.body.notes
      }
    });
    res.json(created);
  }
});

// Policies
app.get('/api/policies', async (req, res) => {
  const orgId = req.query.organizationId as string;
  const policies = await prisma.policy.findMany({
    where: orgId ? { organizationId: orgId } : undefined,
    include: { acknowledgments: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json(policies);
});

app.post('/api/policies', async (req, res) => {
  const policy = await prisma.policy.create({
    data: {
      organizationId: req.body.organizationId,
      title: req.body.title,
      content: req.body.content,
      status: req.body.status || 'DRAFT',
      version: 1
    }
  });
  res.json(policy);
});

app.put('/api/policies/:id', async (req, res) => {
  const policy = await prisma.policy.update({
    where: { id: req.params.id },
    data: req.body
  });
  res.json(policy);
});

app.post('/api/policies/:id/acknowledge', async (req, res) => {
  const ack = await prisma.policyAcknowledgment.create({
    data: {
      policyId: req.params.id,
      userEmail: req.body.userEmail
    }
  });
  res.json(ack);
});

// Findings
app.get('/api/findings', async (req, res) => {
  const orgId = req.query.organizationId as string;
  const findings = await prisma.finding.findMany({
    where: orgId ? { organizationId: orgId } : undefined,
    orderBy: { createdAt: 'desc' }
  });
  res.json(findings);
});

app.post('/api/findings', async (req, res) => {
  const finding = await prisma.finding.create({
    data: {
      organizationId: req.body.organizationId,
      title: req.body.title,
      description: req.body.description,
      severity: req.body.severity || 'MEDIUM',
      status: req.body.status || 'OPEN',
      remediation: req.body.remediation,
      dueDate: req.body.dueDate
    }
  });
  res.json(finding);
});

app.put('/api/findings/:id', async (req, res) => {
  const finding = await prisma.finding.update({
    where: { id: req.params.id },
    data: req.body
  });
  res.json(finding);
});

// Dashboard Stats
app.get('/api/dashboard/:orgId', async (req, res) => {
  const orgId = req.params.orgId;
  
  const [riskCount, openFindings, policies, controls] = await Promise.all([
    prisma.risk.count({ where: { organizationId: orgId } }),
    prisma.finding.count({ where: { organizationId: orgId, status: { not: 'RESOLVED' } } }),
    prisma.policy.count({ where: { organizationId: orgId, status: 'ACTIVE' } }),
    prisma.organizationControl.count({ 
      where: { 
        organizationId: orgId,
        status: { not: 'NOT_APPLICABLE' }
      } 
    }),
    prisma.organizationControl.count({ 
      where: { 
        organizationId: orgId,
        status: 'COMPLIANT'
      } 
    })
  ]);
  
  const nonCompliant = await prisma.organizationControl.count({ 
    where: { 
      organizationId: orgId,
      status: { in: ['NON_COMPLIANT', 'PARTIAL'] }
    }
  });
  const compliancePercentage = controls > 0 ? Math.round((controls / (controls + nonCompliant)) * 100) : 0;
  
  res.json({
    riskCount,
    openFindings,
    policyCount: policies,
    compliancePercentage
  });
});

// Export Endpoints
app.get('/api/export/risks/:orgId', async (req, res) => {
  const risks = await prisma.risk.findMany({
    where: { organizationId: req.params.orgId }
  });
  
  const csv = [
    'ID,Title,Description,Inherent Score,Residual Score,Status,Category,Created',
    ...risks.map(r => `"${r.id}","${r.title}","${r.description || ''}",${r.inherentScore},${r.residualScore},"${r.status}","${r.category}","${r.createdAt}"`)
  ].join('\n');
  
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=risks.csv');
  res.send(csv);
});

app.get('/api/export/findings/:orgId', async (req, res) => {
  const findings = await prisma.finding.findMany({
    where: { organizationId: req.params.orgId }
  });
  
  const csv = [
    'ID,Title,Description,Severity,Status,Remediation,Due Date,Created',
    ...findings.map(f => `"${f.id}","${f.title}","${f.description || ''}","${f.severity}","${f.status}","${f.remediation || ''}","${f.dueDate || ''}","${f.createdAt}"`)
  ].join('\n');
  
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=findings.csv');
  res.send(csv);
});

app.get('/api/export/compliance/:orgId', async (req, res) => {
  const orgId = req.params.orgId;
  
  const frameworks = await prisma.framework.findMany({
    include: {
      controls: {
        include: {
          organizationControls: { where: { organizationId: orgId } }
        }
      }
    }
  });
  
  const rows = ['Framework,Control ID,Control Name,Category,Status,Evidence,Notes'];
  for (const fw of frameworks) {
    for (const c of fw.controls) {
      const oc = c.organizationControls[0];
      rows.push(`"${fw.name}","${c.controlId}","${c.name}","${c.category}","${oc?.status || 'NOT_APPLICABLE'}","${oc?.evidence || ''}","${oc?.notes || ''}"`);
    }
  }
  
  const csv = rows.join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=compliance.csv');
  res.send(csv);
});

// Activity Log endpoint
app.get('/api/activity/:orgId', async (req, res) => {
  const orgId = req.params.orgId;
  
  const [risks, findings, policies] = await Promise.all([
    prisma.risk.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: 'desc' },
      take: 10
    }),
    prisma.finding.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: 'desc' },
      take: 10
    }),
    prisma.policy.findMany({
      where: { organizationId: orgId },
      orderBy: { updatedAt: 'desc' },
      take: 10
    })
  ]);
  
  const activity = [
    ...risks.map(r => ({ type: 'risk', ...r, action: 'created' })),
    ...findings.map(f => ({ type: 'finding', ...f, action: 'created' })),
    ...policies.map(p => ({ type: 'policy', ...p, action: p.updatedAt > p.createdAt ? 'updated' : 'created' }))
  ].sort((a, b) => new Date(b.createdAt || b.updatedAt).getTime() - new Date(a.createdAt || a.updatedAt).getTime()).slice(0, 20);
  
  res.json(activity);
});

app.listen(PORT, () => {
  console.log(`GRC API running on port ${PORT}`);
});

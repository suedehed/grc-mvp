import express from 'express';
import cors from 'cors';
import path from 'path';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'grc-secret-key-change-in-production';

app.use(cors());
app.use(express.json());

// Auth middleware
function auth(req: any, res: any, next: any) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// ============ AUTH ROUTES ============

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, organizationName } = req.body;
    
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create org and user in transaction
    const result = await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: { name: organizationName || 'My Organization' }
      });
      
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          organizationId: org.id,
          role: 'ADMIN'
        }
      });
      
      return { user, org };
    });
    
    const token = jwt.sign({ userId: result.user.id, orgId: result.org.id, role: result.user.role }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      token,
      user: { id: result.user.id, email: result.user.email, name: result.user.name, role: result.user.role },
      organization: { id: result.org.id, name: result.org.name }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Registration failed' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await prisma.user.findUnique({
      where: { email },
      include: { organization: true }
    });
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ userId: user.id, orgId: user.organizationId, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      organization: user.organization ? { id: user.organization.id, name: user.organization.name } : null
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/api/auth/me', auth, async (req: any, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { organization: true }
    });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      organization: user.organization ? { id: user.organization.id, name: user.organization.name } : null
    });
  } catch (e) {
    res.status(500).json({ error: 'Failed to get user' });
  }
});

// ============ ORGANIZATIONS ============

app.get('/api/organizations/:id', auth, async (req, res) => {
  if (req.user.orgId !== req.params.id && req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied' });
  }
  const org = await prisma.organization.findUnique({
    where: { id: req.params.id },
    include: { users: { select: { id: true, email: true, name: true, role: true } } }
  });
  res.json(org);
});

app.put('/api/organizations/:id', auth, async (req, res) => {
  if (req.user.orgId !== req.params.id || req.user.role !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied' });
  }
  const org = await prisma.organization.update({
    where: { id: req.params.id },
    data: { name: req.body.name }
  });
  res.json(org);
});

// ============ RISKS ============

app.get('/api/risks', auth, async (req, res) => {
  const risks = await prisma.risk.findMany({
    where: { organizationId: req.user.orgId },
    orderBy: { createdAt: 'desc' }
  });
  res.json(risks);
});

app.post('/api/risks', auth, async (req, res) => {
  const risk = await prisma.risk.create({
    data: {
      organizationId: req.user.orgId,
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

app.put('/api/risks/:id', auth, async (req, res) => {
  const risk = await prisma.risk.findUnique({ where: { id: req.params.id } });
  if (risk?.organizationId !== req.user.orgId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  const updated = await prisma.risk.update({
    where: { id: req.params.id },
    data: req.body
  });
  res.json(updated);
});

app.delete('/api/risks/:id', auth, async (req, res) => {
  const risk = await prisma.risk.findUnique({ where: { id: req.params.id } });
  if (risk?.organizationId !== req.user.orgId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  await prisma.risk.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// ============ FRAMEWORKS ============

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

// ============ COMPLIANCE ============

app.get('/api/compliance', auth, async (req, res) => {
  const frameworks = await prisma.framework.findMany({
    include: {
      controls: {
        include: {
          organizationControls: {
            where: { organizationId: req.user.orgId }
          }
        }
      }
    }
  });
  
  const result = frameworks.map(fw => {
    const controls = fw.controls.map(c => c.organizationControls[0] || { controlId: c.id, status: 'NOT_APPLICABLE' });
    const applicable = controls.filter((c: any) => c.status !== 'NOT_APPLICABLE');
    const compliant = applicable.filter((c: any) => c.status === 'COMPLIANT').length;
    const percentage = applicable.length > 0 ? Math.round((compliant / applicable.length) * 100) : 0;
    
    return {
      ...fw,
      controls: controls.map((c: any) => ({ ...c, control: fw.controls.find((x: any) => x.id === c.controlId) })),
      compliancePercentage: percentage
    };
  });
  
  res.json(result);
});

app.put('/api/compliance/:frameworkId/controls/:controlId', auth, async (req, res) => {
  const { frameworkId, controlId } = req.params;
  
  // Verify control belongs to framework
  const control = await prisma.control.findFirst({
    where: { id: controlId, frameworkId }
  });
  if (!control) {
    return res.status(404).json({ error: 'Control not found' });
  }
  
  const existing = await prisma.organizationControl.findUnique({
    where: { organizationId_controlId: { organizationId: req.user.orgId, controlId } }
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
        organizationId: req.user.orgId,
        controlId,
        status: req.body.status,
        evidence: req.body.evidence,
        notes: req.body.notes
      }
    });
    res.json(created);
  }
});

// ============ POLICIES ============

app.get('/api/policies', auth, async (req, res) => {
  const policies = await prisma.policy.findMany({
    where: { organizationId: req.user.orgId },
    include: { acknowledgments: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json(policies);
});

app.post('/api/policies', auth, async (req, res) => {
  const policy = await prisma.policy.create({
    data: {
      organizationId: req.user.orgId,
      title: req.body.title,
      content: req.body.content,
      status: req.body.status || 'DRAFT',
      version: 1
    }
  });
  res.json(policy);
});

app.put('/api/policies/:id', auth, async (req, res) => {
  const policy = await prisma.policy.findUnique({ where: { id: req.params.id } });
  if (policy?.organizationId !== req.user.orgId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  const updated = await prisma.policy.update({
    where: { id: req.params.id },
    data: req.body
  });
  res.json(updated);
});

app.post('/api/policies/:id/acknowledge', auth, async (req, res) => {
  const ack = await prisma.policyAcknowledgment.create({
    data: {
      policyId: req.params.id,
      userEmail: req.user.email
    }
  });
  res.json(ack);
});

// ============ FINDINGS ============

app.get('/api/findings', auth, async (req, res) => {
  const findings = await prisma.finding.findMany({
    where: { organizationId: req.user.orgId },
    orderBy: { createdAt: 'desc' }
  });
  res.json(findings);
});

app.post('/api/findings', auth, async (req, res) => {
  const finding = await prisma.finding.create({
    data: {
      organizationId: req.user.orgId,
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

app.put('/api/findings/:id', auth, async (req, res) => {
  const finding = await prisma.finding.findUnique({ where: { id: req.params.id } });
  if (finding?.organizationId !== req.user.orgId) {
    return res.status(403).json({ error: 'Access denied' });
  }
  const updated = await prisma.finding.update({
    where: { id: req.params.id },
    data: req.body
  });
  res.json(updated);
});

// ============ DASHBOARD ============

app.get('/api/dashboard', auth, async (req, res) => {
  const [riskCount, openFindings, policies, controls] = await Promise.all([
    prisma.risk.count({ where: { organizationId: req.user.orgId } }),
    prisma.finding.count({ where: { organizationId: req.user.orgId, status: { not: 'RESOLVED' } } }),
    prisma.policy.count({ where: { organizationId: req.user.orgId, status: 'ACTIVE' } }),
    prisma.organizationControl.count({ where: { organizationId: req.user.orgId, status: { not: 'NOT_APPLICABLE' } } }),
  ]);
  
  const compliant = await prisma.organizationControl.count({
    where: { organizationId: req.user.orgId, status: 'COMPLIANT' }
  });
  
  const nonCompliant = await prisma.organizationControl.count({
    where: { organizationId: req.user.orgId, status: { in: ['NON_COMPLIANT', 'PARTIAL'] } }
  });
  
  const percentage = (controls + nonCompliant) > 0 ? Math.round((compliant / (controls + nonCompliant)) * 100) : 0;
  
  res.json({ riskCount, openFindings, policyCount: policies, compliancePercentage: percentage });
});

// ============ EXPORTS ============

app.get('/api/export/risks', auth, async (req, res) => {
  const risks = await prisma.risk.findMany({
    where: { organizationId: req.user.orgId }
  });
  
  const csv = [
    'ID,Title,Description,Inherent Score,Residual Score,Status,Category,Created',
    ...risks.map(r => `"${r.id}","${r.title}","${r.description || ''}",${r.inherentScore},${r.residualScore},"${r.status}","${r.category}","${r.createdAt}"`)
  ].join('\n');
  
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=risks.csv');
  res.send(csv);
});

app.get('/api/export/findings', auth, async (req, res) => {
  const findings = await prisma.finding.findMany({
    where: { organizationId: req.user.orgId }
  });
  
  const csv = [
    'ID,Title,Description,Severity,Status,Created',
    ...findings.map(f => `"${f.id}","${f.title}","${f.description || ''}","${f.severity}","${f.status}","${f.createdAt}"`)
  ].join('\n');
  
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=findings.csv');
  res.send(csv);
});

// ============ ACTIVITY ============

app.get('/api/activity', auth, async (req, res) => {
  const [risks, findings, policies] = await Promise.all([
    prisma.risk.findMany({
      where: { organizationId: req.user.orgId },
      orderBy: { createdAt: 'desc' },
      take: 10
    }),
    prisma.finding.findMany({
      where: { organizationId: req.user.orgId },
      orderBy: { createdAt: 'desc' },
      take: 10
    }),
    prisma.policy.findMany({
      where: { organizationId: req.user.orgId },
      orderBy: { updatedAt: 'desc' },
      take: 10
    })
  ]);
  
  const activity = [
    ...risks.map(r => ({ type: 'risk', ...r })),
    ...findings.map(f => ({ type: 'finding', ...f })),
    ...policies.map(p => ({ type: 'policy', ...p }))
  ].sort((a, b) => new Date(b.createdAt || b.updatedAt).getTime() - new Date(a.createdAt || a.updatedAt).getTime()).slice(0, 20);
  
  res.json(activity);
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../client/dist/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`GRC API running on port ${PORT}`);
});

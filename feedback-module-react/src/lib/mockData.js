// ============================================================
// MOCK DATA — Realistic demo data for Feedback Survey Platform
// ============================================================

export const npsData = {
  score: 47,
  promoters: 62,
  passives: 23,
  detractors: 15,
  totalResponses: 2841,
  trend: [28,31,35,39,42,44,43,47,50,47,49,47],
  months: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
};

export const csatData = {
  score: 4.3,
  percentage: 86,
  totalResponses: 1402,
  breakdown: [
    { label:'5 Stars', count:720, pct:51 },
    { label:'4 Stars', count:490, pct:35 },
    { label:'3 Stars', count:112, pct:8  },
    { label:'2 Stars', count:56,  pct:4  },
    { label:'1 Star',  count:24,  pct:2  },
  ],
};

export const cesData = { score: 5.7, totalResponses: 986 };

export const feedbackData = [
  {
    id:'fb-001', respondent:'Sarah Mitchell', email:'sarah.m@acmecorp.com', company:'Acme Corp',
    survey:'Q4 Customer Satisfaction', score:9, type:'NPS', sentiment:'positive',
    text:'The onboarding experience was exceptional. The support team was incredibly responsive and the product documentation is world-class.',
    source:'Email', date:'2026-06-24T10:32:00Z', tags:['onboarding','support','documentation'],
    status:'new', aiSummary:'Highly positive experience with onboarding and support quality.',
  },
  {
    id:'fb-002', respondent:'James Patel', email:'jpatel@startupxyz.io', company:'StartupXYZ',
    survey:'Post-Purchase NPS', score:3, type:'NPS', sentiment:'negative',
    text:'The API documentation is outdated and integration took 3x longer than expected. Several endpoints are not documented at all.',
    source:'Widget', date:'2026-06-24T09:15:00Z', tags:['api','documentation','integration'],
    status:'action_required', aiSummary:'Frustrated with API documentation causing integration delays.',
  },
  {
    id:'fb-003', respondent:'Elena Rossi', email:'e.rossi@enterprise.eu', company:'Enterprise EU',
    survey:'Product Feature Survey', score:7, type:'NPS', sentiment:'neutral',
    text:'Good product overall. Would love to see better reporting capabilities and more customization options for the dashboard.',
    source:'Email', date:'2026-06-23T16:45:00Z', tags:['reporting','dashboard','customization'],
    status:'reviewed', aiSummary:'Satisfied but requesting improved reporting and dashboard customization.',
  },
  {
    id:'fb-004', respondent:'Marcus Chen', email:'m.chen@techgiant.com', company:'TechGiant Inc',
    survey:'Q4 Customer Satisfaction', score:10, type:'NPS', sentiment:'positive',
    text:'Absolutely love the product. The new AI features are game-changing for our workflow.',
    source:'SMS', date:'2026-06-23T14:20:00Z', tags:['ai','workflow','product'],
    status:'new', aiSummary:'Extremely positive about AI features and product value.',
  },
  {
    id:'fb-005', respondent:'Priya Sharma', email:'priya@globalfin.com', company:'GlobalFin',
    survey:'Support Ticket Follow-up', score:2, type:'CSAT', sentiment:'negative',
    text:'Support response times have been very slow. Waited 3 days for a critical bug resolution.',
    source:'Email', date:'2026-06-23T11:00:00Z', tags:['support','response-time','bugs'],
    status:'action_required', aiSummary:'Critical issue with slow support response times.',
  },
  {
    id:'fb-006', respondent:'David Kowalski', email:'d.kowalski@retail.pl', company:'RetailPL',
    survey:'Checkout Experience', score:5, type:'CES', sentiment:'neutral',
    text:'The checkout process works but feels a bit clunky on mobile. Some buttons are too small.',
    source:'Widget', date:'2026-06-22T18:30:00Z', tags:['mobile','ux','checkout'],
    status:'reviewed', aiSummary:'Mobile UX concerns with button sizing in checkout flow.',
  },
  {
    id:'fb-007', respondent:'Aisha Johnson', email:'aisha@cloudco.io', company:'CloudCo',
    survey:'Q4 Customer Satisfaction', score:8, type:'NPS', sentiment:'positive',
    text:'Great platform, the analytics dashboard gives us exactly the insights we need.',
    source:'Link', date:'2026-06-22T10:00:00Z', tags:['analytics','dashboard'],
    status:'reviewed', aiSummary:'Happy with analytics capabilities and dashboard quality.',
  },
  {
    id:'fb-008', respondent:'Robert Kim', email:'rkim@fintech.kr', company:'FinTech KR',
    survey:'Post-Purchase NPS', score:2, type:'NPS', sentiment:'negative',
    text:'Pricing is too high for the value we get. Competitors offer more at lower cost.',
    source:'Email', date:'2026-06-21T09:30:00Z', tags:['pricing','value'],
    status:'action_required', aiSummary:'Dissatisfied with pricing relative to perceived value.',
  },
];

export const surveys = [
  { id:'sv-001', name:'Q4 Customer Satisfaction Survey', type:'NPS',  status:'active', responses:842,  completionRate:68, avgScore:7.8, updatedAt:'2026-06-24', channels:['Email','SMS','Widget'], questions:5 },
  { id:'sv-002', name:'Post-Purchase Feedback',          type:'CSAT', status:'active', responses:1240, completionRate:74, avgScore:4.1, updatedAt:'2026-06-23', channels:['Email','Widget'],      questions:3 },
  { id:'sv-003', name:'Support Ticket Follow-up',        type:'CES',  status:'active', responses:380,  completionRate:55, avgScore:5.2, updatedAt:'2026-06-20', channels:['Email'],                questions:4 },
  { id:'sv-004', name:'New Feature Feedback',            type:'NPS',  status:'draft',  responses:0,    completionRate:0,  avgScore:null, updatedAt:'2026-06-24', channels:['Email','Link'],         questions:7 },
  { id:'sv-005', name:'Onboarding Experience',           type:'CSAT', status:'paused', responses:234,  completionRate:62, avgScore:4.6, updatedAt:'2026-06-10', channels:['Email'],                questions:6 },
  { id:'sv-006', name:'Annual Product Survey 2025',      type:'NPS',  status:'closed', responses:3102, completionRate:82, avgScore:7.1, updatedAt:'2025-12-31', channels:['Email','SMS','Widget','Link'], questions:10 },
];

export const actionsData = [
  { id:'ac-001', title:'Update API documentation', description:'Rewrite and expand API docs based on enterprise customer feedback', priority:'high', status:'open', owner:'Amar', ownerAvatar:'A', dueDate:'2026-07-05', feedbackText:'API documentation is outdated', tags:['documentation','api'], createdAt:'2026-06-23' },
  { id:'ac-002', title:'Improve mobile checkout UX', description:'Redesign mobile checkout with larger touch targets', priority:'medium', status:'in_progress', owner:'Maria Garcia', ownerAvatar:'MG', dueDate:'2026-07-15', feedbackText:'Checkout feels clunky on mobile', tags:['mobile','ux'], createdAt:'2026-06-22' },
  { id:'ac-003', title:'Reduce support response SLA', description:'Implement triage system to cut critical ticket response to 4 hours', priority:'critical', status:'in_progress', owner:'Tom Wilson', ownerAvatar:'TW', dueDate:'2026-07-01', feedbackText:'Support response very slow, 3 day wait', tags:['support','sla'], createdAt:'2026-06-23' },
  { id:'ac-004', title:'Add advanced reporting module', description:'Build custom report builder with drag-and-drop widget support', priority:'medium', status:'open', owner:'Lisa Park', ownerAvatar:'LP', dueDate:'2026-08-01', feedbackText:'Would love better reporting capabilities', tags:['reporting','feature'], createdAt:'2026-06-20' },
  { id:'ac-005', title:'Launch referral reward program', description:'Create referral incentive based on promoter NPS insights', priority:'low', status:'resolved', owner:'Chris Lee', ownerAvatar:'CL', dueDate:'2026-06-20', feedbackText:'Product is exceptional, onboarding superb', tags:['growth','referral'], createdAt:'2026-06-10', resolvedAt:'2026-06-22' },
  { id:'ac-006', title:'Address pricing perception gap', description:'Create value-communication materials and ROI calculator', priority:'high', status:'open', owner:'Rachel Kim', ownerAvatar:'RK', dueDate:'2026-07-10', feedbackText:'Pricing too high for the value we get', tags:['pricing','value'], createdAt:'2026-06-21' },
];

export const alertRules = [
  { id:'al-001', name:'Low NPS Alert', condition:'NPS drops below', threshold:'30', channels:['Slack','Email'], status:'active', triggeredCount:2, lastTriggered:'2026-06-18' },
  { id:'al-002', name:'Negative Sentiment Spike', condition:'Negative feedback exceeds', threshold:'20%', channels:['Email'], status:'active', triggeredCount:5, lastTriggered:'2026-06-22' },
  { id:'al-003', name:'Detractor Submitted', condition:'NPS score is', threshold:'0–3', channels:['Slack','Email','Teams'], status:'active', triggeredCount:18, lastTriggered:'2026-06-24' },
  { id:'al-004', name:'Low Response Rate', condition:'Response rate drops below', threshold:'30%', channels:['Email'], status:'paused', triggeredCount:1, lastTriggered:'2026-05-30' },
];

export const alertHistory = [
  { id:'ah-001', rule:'Detractor Submitted', message:'James Patel submitted NPS score of 3', time:'2 hours ago', severity:'high' },
  { id:'ah-002', rule:'Detractor Submitted', message:'Priya Sharma submitted CSAT score of 2', time:'4 hours ago', severity:'high' },
  { id:'ah-003', rule:'Negative Sentiment Spike', message:'Negative feedback reached 23% in last 24h', time:'6 hours ago', severity:'medium' },
  { id:'ah-004', rule:'Detractor Submitted', message:'Robert Kim submitted NPS score of 2', time:'1 day ago', severity:'high' },
  { id:'ah-005', rule:'Low NPS Alert', message:'NPS dropped to 28 for Support segment', time:'6 days ago', severity:'critical' },
];

export const integrations = [
  { id:'int-01', name:'Salesforce', category:'CRM', emoji:'☁️', connected:true,  description:'Sync feedback scores to Salesforce CRM and trigger workflows', color:'#00A1E0' },
  { id:'int-02', name:'HubSpot',    category:'CRM', emoji:'🔶', connected:false, description:'Connect HubSpot contacts and trigger workflows from feedback', color:'#FF7A59' },
  { id:'int-03', name:'Slack',      category:'Notifications', emoji:'💬', connected:true,  description:'Receive real-time alerts and feedback notifications in Slack', color:'#4A154B' },
  { id:'int-04', name:'MS Teams',   category:'Notifications', emoji:'🟦', connected:true,  description:'Get feedback alerts and weekly digests in Microsoft Teams', color:'#6264A7' },
  { id:'int-05', name:'Jira',       category:'Project Mgmt', emoji:'🔷', connected:false, description:'Auto-create Jira tickets from critical feedback and detractors', color:'#0052CC' },
  { id:'int-06', name:'Workday',    category:'HRMS', emoji:'🟠', connected:false, description:'Sync employee feedback data with Workday HCM platform', color:'#E87722' },
  { id:'int-07', name:'Twilio',     category:'Messaging', emoji:'📱', connected:true,  description:'Send SMS surveys and collect feedback via WhatsApp/SMS', color:'#F22F46' },
  { id:'int-08', name:'Power BI',   category:'Analytics', emoji:'📊', connected:false, description:'Connect feedback data to Power BI for custom dashboards', color:'#F2C811' },
  { id:'int-09', name:'Tableau',    category:'Analytics', emoji:'📈', connected:false, description:'Visualize survey trends in Tableau with live data sync', color:'#E97627' },
  { id:'int-10', name:'Zendesk',    category:'Support', emoji:'🎫', connected:false, description:'Trigger feedback surveys after support ticket resolution', color:'#03363D' },
  { id:'int-11', name:'Asana',      category:'Project Mgmt', emoji:'🎯', connected:false, description:'Create Asana tasks from customer feedback action items', color:'#F06A6A' },
  { id:'int-12', name:'Gmail',      category:'Email', emoji:'📧', connected:true,  description:'Send surveys via Gmail and sync email tracking data', color:'#EA4335' },
];

export const teamMembers = [
  { id:'tm-01', name:'Amar',  email:'amar@techeonit.ai',   role:'Admin',   avatar:'A', status:'active',  lastActive:'2 hours ago' },
  { id:'tm-02', name:'Maria Garcia',  email:'maria@company.com',  role:'Manager', avatar:'MG', status:'active',  lastActive:'30 min ago' },
  { id:'tm-03', name:'Tom Wilson',    email:'tom@company.com',    role:'Analyst', avatar:'TW', status:'active',  lastActive:'1 day ago' },
  { id:'tm-04', name:'Lisa Park',     email:'lisa@company.com',   role:'Analyst', avatar:'LP', status:'active',  lastActive:'3 hours ago' },
  { id:'tm-05', name:'Chris Lee',     email:'chris@company.com',  role:'Viewer',  avatar:'CL', status:'invited', lastActive:'Never' },
  { id:'tm-06', name:'Rachel Kim',    email:'rachel@company.com', role:'Manager', avatar:'RK', status:'active',  lastActive:'45 min ago' },
];

export const savedReports = [
  { id:'rp-01', name:'Monthly NPS Executive Summary', type:'NPS',    lastRun:'2026-06-23', schedule:'Monthly',   format:'PDF' },
  { id:'rp-02', name:'Weekly CSAT Breakdown',         type:'CSAT',   lastRun:'2026-06-21', schedule:'Weekly',    format:'Excel' },
  { id:'rp-03', name:'Q2 Feedback Theme Analysis',    type:'Custom', lastRun:'2026-06-01', schedule:'Quarterly', format:'PDF' },
  { id:'rp-04', name:'Detractor Follow-up List',      type:'NPS',    lastRun:'2026-06-24', schedule:'Daily',     format:'CSV' },
  { id:'rp-05', name:'Integration Performance Report',type:'Custom', lastRun:'2026-06-15', schedule:'Monthly',   format:'Excel' },
];

export const analyticsData = {
  themes: [
    { theme:'Customer Support', count:342, sentiment:0.62 },
    { theme:'Onboarding',       count:287, sentiment:0.78 },
    { theme:'API/Integration',  count:241, sentiment:0.41 },
    { theme:'Pricing',          count:198, sentiment:0.55 },
    { theme:'Mobile Experience',count:176, sentiment:0.49 },
    { theme:'Reporting',        count:154, sentiment:0.68 },
    { theme:'Documentation',    count:132, sentiment:0.45 },
    { theme:'Performance',      count:118, sentiment:0.72 },
  ],
  segments: [
    { segment:'Enterprise', score:54, responses:680 },
    { segment:'SMB',        score:42, responses:1240 },
    { segment:'Startup',    score:38, responses:921 },
  ],
  channels: [
    { channel:'Email',  count:1842, pct:65 },
    { channel:'Widget', count:624,  pct:22 },
    { channel:'SMS',    count:284,  pct:10 },
    { channel:'Link',   count:91,   pct:3  },
  ],
  weekly: [124,187,203,176,245,298,231],
  weekdays: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
};

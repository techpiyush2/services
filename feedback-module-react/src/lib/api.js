const getApiBase = (moduleName) => {
  const PORTS = {
    auth: 9081,
    tenant: 9081,
    superadmin: 9081,
    surveys: 9082,
    templates: 9082,
    feedback: 9082,
    projects: 9082,
    analytics: 9083,
    alerts: 9083,
    integrations: 9083
  };
  const port = PORTS[moduleName] || 8080;
  return `http://localhost:${port}/api`;
};

export default getApiBase;

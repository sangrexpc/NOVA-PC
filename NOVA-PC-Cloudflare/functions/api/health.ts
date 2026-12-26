interface Env { }
export const onRequestGet: PagesFunction<Env> = async () => {
  return Response.json({
    name: 'NOVA PC',
    status: 'online',
    version: '0.1.0',
    timestamp: new Date().toISOString()
  }, {
    headers: { 'Cache-Control': 'no-store' }
  });
};

interface Env {}

export const onRequestGet: PagesFunction<Env> = async () => {
  return Response.json({
    name: 'SANGREX PC',
    status: 'online',
    version: '1.0.0',
    message: 'SANGREX PC Control Station is online.',
    timestamp: new Date().toISOString()
  }, {
    headers: { 'Cache-Control': 'no-store' }
  });
};

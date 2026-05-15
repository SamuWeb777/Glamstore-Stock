const http = require('http');

const data = JSON.stringify({
  nombre: 'Test Producto',
  descripcion: 'Producto de prueba',
  precioCosto: 100,
  precioVenta: 200,
  stockActual: 10,
  stockMinimo: 5
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/productos',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length,
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwicm9sIjoiYWRtaW4iLCJpYXQiOjE3Nzg3ODA3NDksImV4cCI6MTc3OTM4NTU0OX0.gEyZ7aFS356JfpNIaa2l9yDQcwf3w8PGbDrDUI986M0'
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => { body += chunk; });
  res.on('end', () => { console.log('Status:', res.statusCode); console.log('Response:', body); });
});

req.on('error', (e) => { console.error('Error:', e.message); });
req.write(data);
req.end();
import { createServer, type IncomingMessage } from 'node:http';
import { nameLimit, type Catalog, type Product } from '../src/catalog.ts';

function initialCatalog(): Catalog {
  return {
    products: [
      { id: 1, name: 'Britannia Whole Wheat Brown Bread', price: 50, description: '', photo: 'wheat', isPublic: true },
      { id: 2, name: 'Britannia Brown Bread', price: 40, description: '250 g', photo: 'brown', isPublic: true },
      { id: 3, name: 'Britannia Atta Bread', price: 40, description: 'Soft and fresh whole wheat bread', photo: 'atta', isPublic: true },
      { id: 4, name: 'Britannia Atta Bread', price: 40, description: 'Family pack, 400 g', photo: null, isPublic: true },
    ],
    suggestions: ['Potato 1 kg', 'Potato chips', 'Sweet potato', 'Brown bread', 'White bread', 'Wheat flour', 'Whole milk', 'Oat milk'],
  };
}

async function readBody(request: IncomingMessage) {
  let data = '';
  request.setEncoding('utf8');
  for await (const chunk of request) {
    data += chunk;
    if (data.length > 2048) throw new Error('Request too large');
  }
  return JSON.parse(data);
}

export function createProductServer() {
  const catalog = initialCatalog();
  return createServer(async (request, response) => {
    response.setHeader('Access-Control-Allow-Origin', process.env.WEB_ORIGIN ?? 'http://localhost:8081');
    response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, OPTIONS');
    response.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    function send(status: number, data?: object) {
      response.writeHead(status, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify(data));
    }

    const { method, url = '' } = request;
    if (method === 'OPTIONS') return send(204);
    if (method === 'GET' && url === '/products') return send(200, catalog);

    const item = /^\/products\/(\d+)$/.exec(url);
    if (!(method === 'POST' && url === '/products') && !(method === 'PATCH' && item)) {
      return send(404, { error: 'Not found' });
    }

    let body;
    try {
      body = await readBody(request);
    } catch {
      return send(400, { error: 'Invalid request' });
    }

    if (item) {
      const product = catalog.products.find(p => p.id === Number(item[1]));
      if (!product) return send(404, { error: 'Product not found' });
      if (typeof body?.isPublic !== 'boolean') return send(400, { error: 'Invalid visibility' });
      product.isPublic = body.isPublic;
      return send(200, product);
    }

    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    if (!name || name.length > nameLimit) {
      return send(400, { error: 'Enter a product name of up to ' + nameLimit + ' characters.' });
    }
    const product: Product = {
      id: catalog.products.length + 1,
      name, price: null, description: '', photo: null, isPublic: true,
    };
    catalog.products.unshift(product);
    send(201, product);
  });
}

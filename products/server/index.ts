import { createProductServer } from './products.ts';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';
createProductServer().listen(port, host, () => {
  console.log('Products API listening at http://' + host + ':' + port + '/products');
});

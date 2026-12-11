import { SharedArray } from 'k6/data';

// Carrega o catálogo CSV uma única vez e compartilha os dados entre os VUs.
export const catalog = new SharedArray('catalog', function () {
  const content = open('../data/catalog.csv');

  const lines = content.trim().split('\n');

  // Ignora o cabeçalho e transforma cada linha em um objeto.
  return lines.slice(1).map((line) => {
    const [productId, quantity] = line.split(',');

    return {
      productId: Number(productId),
      quantity: Number(quantity),
    };
  });
});

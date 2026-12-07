// Local stand-in for catalog-service, which owns products. Serves the two endpoints CatalogClient calls:
//   GET /products/:id       one product, 404 if unknown
//   GET /products?ids=1,4   several products in one response (every product without `ids`)
const http = require('http')

const products = require('./products.json')

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(body))
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://catalog')
  if (req.method !== 'GET') {
    send(res, 405, { error: 'METHOD_NOT_ALLOWED' })
    return
  }
  if (url.pathname === '/products') {
    const ids = url.searchParams.get('ids')
    const wanted = ids ? ids.split(',').map(Number) : null
    send(res, 200, wanted ? products.filter(product => wanted.includes(product.id)) : products)
    return
  }
  const match = url.pathname.match(/^\/products\/(\d+)$/)
  const product = match && products.find(candidate => candidate.id === Number(match[1]))
  if (!product) {
    send(res, 404, { error: 'PRODUCT_NOT_FOUND' })
    return
  }
  send(res, 200, product)
})

const port = Number(process.env.PORT || 3002)
server.listen(port, () => console.log(`[catalog] listening on ${port}`))

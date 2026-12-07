# cart-service

The cart of a hosting company's shop. Customers put hosting plans and add-ons into a cart, each for a billing
term in months. Products and their rules live in catalog-service.

## Run

```sh
docker compose up
```

- Service: http://localhost:3100
- MySQL: `localhost:3307`, user `root`, password `root`, database `cart`. Seed data: `db/init/02-seed.sql`.
- Catalog stand-in: http://localhost:3102/products
- Debugger: port 9229 (VS Code: Run and Debug → "Attach to cart-service").
- Logs: `docker compose logs -f cart-service`. Fresh data: `docker compose down -v`, then `up` again.

## Caller

The API gateway authenticates the customer and passes their account in the `x-account-id` header. There is no
gateway locally: a request without the header acts as account 1001.
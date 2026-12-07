-- Seed data. Products and their prices come from catalog-stub/products.json:
--   1 shared-starter 599/mo   2 shared-unlimited 1099/mo   3 vps-basic 1500/mo   4 mailbox 199/mo   5 ssl-cert 125/mo
-- Line totals follow CartPricingService: 10% off from 12 months, 25% off from 36 months, rounded to whole cents.
--
-- Account 1001: the account local requests act as when they send no x-account-id header.
--   cart 1  open         shared-unlimited x1 12 mo, mailbox x3 12 mo, ssl-cert x1 12 mo
--   cart 2  checked_out  an earlier order, can no longer be changed
-- Account 1002: another customer.
--   cart 3  open         vps-basic x2 24 mo, mailbox x10 1 mo
-- Account 1003 has no cart yet. GET /carts/current creates one.

INSERT INTO carts (id, accountId, status, subtotalCents) VALUES
  (1, 1001, 'open',        19667),
  (2, 1001, 'checked_out', 16173),
  (3, 1002, 'open',        66790);

INSERT INTO cart_items (id, cartId, productId, quantity, termMonths, unitPriceCents, lineTotalCents) VALUES
  (1, 1, 2,  1, 12, 1099, 11869),
  (2, 1, 4,  3, 12,  199,  6448),
  (3, 1, 5,  1, 12,  125,  1350),
  (4, 2, 1,  1, 36,  599, 16173),
  (5, 3, 3,  2, 24, 1500, 64800),
  (6, 3, 4, 10,  1,  199,  1990);

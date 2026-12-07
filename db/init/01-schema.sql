-- Matches src/entities/Cart.ts and src/entities/CartItem.ts.

CREATE TABLE carts (
  id            INT          NOT NULL AUTO_INCREMENT,
  accountId     INT          NOT NULL,
  status        VARCHAR(16)  NOT NULL DEFAULT 'open',
  subtotalCents INT          NOT NULL DEFAULT 0,
  updatedAt     DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
  PRIMARY KEY (id),
  INDEX idx_carts_account (accountId)
);

CREATE TABLE cart_items (
  id             INT NOT NULL AUTO_INCREMENT,
  cartId         INT NOT NULL,
  productId      INT NOT NULL,
  quantity       INT NOT NULL,
  termMonths     INT NOT NULL,
  unitPriceCents INT NOT NULL,
  lineTotalCents INT NOT NULL,
  PRIMARY KEY (id),
  INDEX idx_cart_items_cart (cartId),
  CONSTRAINT fk_cart_items_cart FOREIGN KEY (cartId) REFERENCES carts (id) ON DELETE CASCADE
);

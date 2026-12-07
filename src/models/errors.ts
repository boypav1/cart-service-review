export class AppError extends Error {
  constructor(public readonly status: number, public readonly code: string, message: string) {
    super(message)
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(404, 'NOT_FOUND', message)
  }
}

export class InvalidCartItemError extends AppError {
  constructor(message: string) {
    super(422, 'INVALID_CART_ITEM', message)
  }
}

export class UpstreamError extends AppError {
  constructor(service: string) {
    super(502, 'UPSTREAM_ERROR', `${service} is unavailable`)
  }
}

export class CartClosedError extends AppError {
  constructor() {
    super(409, 'CART_CLOSED', 'This cart can no longer be changed')
  }
}

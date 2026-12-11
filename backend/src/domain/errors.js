export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class StockError extends Error {
  constructor(message) {
    super(message);
    this.name = 'StockError';
  }
}

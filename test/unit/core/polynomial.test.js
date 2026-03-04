const test = require('node:test').test
const Poly = require('#core/polynomial.js')

test('Generator polynomial', function (t) {
  const result = Poly.generateECPolynomial(0)
  t.assert.ok(result instanceof Uint8Array, 'Should return an Uint8Array')
  t.assert.deepStrictEqual(result, new Uint8Array([1]), 'Should return coeff [1] for polynomial of degree 0')

  for (let e = 2; e <= 68; e++) {
    t.assert.strictEqual(Poly.generateECPolynomial(e).length, e + 1, 'Should return a number of coefficients equal to (degree + 1)')
  }
})

test('Polynomial', function (t) {
  const p1 = [0, 1, 2, 3, 4]
  const p2 = [5, 6]

  let result = Poly.mul(p1, p2)
  t.assert.ok(result instanceof Uint8Array, 'Should return an Uint8Array')
  t.assert.strictEqual(result.length, 6, 'Should return correct number of coefficients')

  result = Poly.mod(p1, Poly.generateECPolynomial(2))
  t.assert.ok(result instanceof Uint8Array, 'Should return an Uint8Array')
  t.assert.strictEqual(result.length, 2, 'Should return correct number of coefficients')
})

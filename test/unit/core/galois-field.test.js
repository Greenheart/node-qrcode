const test = require('node:test').test
const GF = require('#core/galois-field.js')

test('Galois Field', function (t) {
  t.assert.throws(function () { GF.log(0) }, 'Should throw for log(n) with n < 1')

  for (let i = 1; i < 255; i++) {
    t.assert.strictEqual(GF.log(GF.exp(i)), i, 'log and exp should be one the inverse of the other')
    t.assert.strictEqual(GF.exp(GF.log(i)), i, 'exp and log should be one the inverse of the other')
  }

  t.assert.strictEqual(GF.mul(0, 1), 0, 'Should return 0 if first param is 0')
  t.assert.strictEqual(GF.mul(1, 0), 0, 'Should return 0 if second param is 0')
  t.assert.strictEqual(GF.mul(0, 0), 0, 'Should return 0 if both params are 0')

  for (let j = 1; j < 255; j++) {
    t.assert.strictEqual(GF.mul(j, 255 - j), GF.mul(255 - j, j), 'Multiplication should be commutative')
  }
})

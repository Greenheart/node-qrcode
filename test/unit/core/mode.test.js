const test = require('node:test').test
const Mode = require('#core/mode.js')

test('Mode bits', function (t) {
  const EXPECTED_BITS = {
    numeric: 1,
    alphanumeric: 2,
    byte: 4,
    kanji: 8,
    mixed: -1
  }

  t.assert.strictEqual(Mode.NUMERIC.bit, EXPECTED_BITS.numeric)
  t.assert.strictEqual(Mode.ALPHANUMERIC.bit, EXPECTED_BITS.alphanumeric)
  t.assert.strictEqual(Mode.BYTE.bit, EXPECTED_BITS.byte)
  t.assert.strictEqual(Mode.KANJI.bit, EXPECTED_BITS.kanji)
  t.assert.strictEqual(Mode.MIXED.bit, EXPECTED_BITS.mixed)
})

test('Char count bits', function (t) {
  const EXPECTED_BITS = {
    numeric: [10, 12, 14],
    alphanumeric: [9, 11, 13],
    byte: [8, 16, 16],
    kanji: [8, 10, 12]
  }

  let v
  for (v = 1; v < 10; v++) {
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.NUMERIC, v), EXPECTED_BITS.numeric[0])
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.ALPHANUMERIC, v), EXPECTED_BITS.alphanumeric[0])
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.BYTE, v), EXPECTED_BITS.byte[0])
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.KANJI, v), EXPECTED_BITS.kanji[0])
  }

  for (v = 10; v < 27; v++) {
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.NUMERIC, v), EXPECTED_BITS.numeric[1])
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.ALPHANUMERIC, v), EXPECTED_BITS.alphanumeric[1])
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.BYTE, v), EXPECTED_BITS.byte[1])
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.KANJI, v), EXPECTED_BITS.kanji[1])
  }

  for (v = 27; v <= 40; v++) {
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.NUMERIC, v), EXPECTED_BITS.numeric[2])
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.ALPHANUMERIC, v), EXPECTED_BITS.alphanumeric[2])
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.BYTE, v), EXPECTED_BITS.byte[2])
    t.assert.strictEqual(Mode.getCharCountIndicator(Mode.KANJI, v), EXPECTED_BITS.kanji[2])
  }

  t.assert.throws(function () { Mode.getCharCountIndicator({}, 1) },
    'Should throw if mode is invalid')

  t.assert.throws(function () { Mode.getCharCountIndicator(Mode.BYTE, 0) },
    'Should throw if version is invalid')
})

test('Best mode', function (t) {
  /* eslint-disable quote-props */
  const EXPECTED_MODE = {
    '12345': Mode.NUMERIC,
    'abcde': Mode.BYTE,
    '1234a': Mode.BYTE,
    'ABCDa': Mode.BYTE,
    'ABCDE': Mode.ALPHANUMERIC,
    '12ABC': Mode.ALPHANUMERIC,
    '乂ЁЖぞβ': Mode.KANJI,
    'ΑΒΓψωЮЯабв': Mode.KANJI,
    '皿a晒三': Mode.BYTE
  }

  Object.keys(EXPECTED_MODE).forEach(function (data) {
    t.assert.strictEqual(Mode.getBestModeForData(data), EXPECTED_MODE[data],
      'Should return mode ' + Mode.toString(EXPECTED_MODE[data]) + ' for data: ' + data)
  })
})

test('Is valid', function (t) {
  t.assert.ok(Mode.isValid(Mode.NUMERIC))
  t.assert.ok(Mode.isValid(Mode.ALPHANUMERIC))
  t.assert.ok(Mode.isValid(Mode.BYTE))
  t.assert.ok(Mode.isValid(Mode.KANJI))

  t.assert.ok(!Mode.isValid(undefined))
  t.assert.ok(!Mode.isValid({ bit: 1 }))
  t.assert.ok(!Mode.isValid({ ccBits: [] }))
})

test('From value', function (t) {
  const modes = [
    { name: 'numeric', mode: Mode.NUMERIC },
    { name: 'alphanumeric', mode: Mode.ALPHANUMERIC },
    { name: 'kanji', mode: Mode.KANJI },
    { name: 'byte', mode: Mode.BYTE }
  ]

  for (let m = 0; m < modes.length; m++) {
    t.assert.strictEqual(Mode.from(modes[m].name), modes[m].mode)
    t.assert.strictEqual(Mode.from(modes[m].name.toUpperCase()), modes[m].mode)
    t.assert.strictEqual(Mode.from(modes[m].mode), modes[m].mode)
  }

  t.assert.strictEqual(Mode.from('', Mode.NUMERIC), Mode.NUMERIC,
    'Should return default value if mode is invalid')

  t.assert.strictEqual(Mode.from(null, Mode.NUMERIC), Mode.NUMERIC,
    'Should return default value if mode undefined')
})

test('To string', function (t) {
  t.assert.strictEqual(Mode.toString(Mode.NUMERIC), 'Numeric')
  t.assert.strictEqual(Mode.toString(Mode.ALPHANUMERIC), 'Alphanumeric')
  t.assert.strictEqual(Mode.toString(Mode.BYTE), 'Byte')
  t.assert.strictEqual(Mode.toString(Mode.KANJI), 'Kanji')

  t.assert.throws(function () { Mode.toString({}) }, 'Should throw if mode is invalid')
})

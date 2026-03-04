const test = require('node:test').test
import type { TestContext } from "node:test" with { "resolution-mode": "import" }
const Mode = require('#core/mode.js')
const Segments = require('#core/segments.js')
const NumericData = require('#core/numeric-data.js')
const AlphanumericData = require('#core/alphanumeric-data.js')
const ByteData = require('#core/byte-data.js')

test('Segments from array', function (t: TestContext) {
  t.assert.strictEqual(
    Segments.fromArray(['abcdef', '12345']),
    [new ByteData('abcdef'), new NumericData('12345')],
    'Should return correct segment from array of string')

  t.assert.strictEqual(
    Segments.fromArray([{ data: 'abcdef', mode: Mode.BYTE }, { data: '12345', mode: Mode.NUMERIC }]),
    [new ByteData('abcdef'), new NumericData('12345')],
    'Should return correct segment from array of objects')

  t.assert.strictEqual(
    Segments.fromArray([{ data: 'abcdef', mode: 'byte' }, { data: '12345', mode: 'numeric' }]),
    [new ByteData('abcdef'), new NumericData('12345')],
    'Should return correct segment from array of objects if mode is specified as string')

  t.assert.strictEqual(
    Segments.fromArray([{ data: 'abcdef' }, { data: '12345' }]),
    [new ByteData('abcdef'), new NumericData('12345')],
    'Should return correct segment from array of objects if mode is not specified')

  t.assert.deepStrictEqual(Segments.fromArray([{}]), [],
    'Should return an empty array')

  t.assert.throws(function () { Segments.fromArray([{ data: 'ABCDE', mode: 'numeric' }]) },
    'Should throw if segment cannot be encoded with specified mode')

  t.assert.strictEqual(
    Segments.fromArray([{ data: '０１２３', mode: Mode.KANJI }]), [new ByteData('０１２３')],
    'Should use Byte mode if kanji support is disabled')
})

test('Segments raw split', function (t: TestContext) {
  const splitted = [
    new ByteData('abc'),
    new AlphanumericData('DEF'),
    new NumericData('123')
  ]

  t.assert.deepStrictEqual(Segments.rawSplit('abcDEF123'), splitted)
})

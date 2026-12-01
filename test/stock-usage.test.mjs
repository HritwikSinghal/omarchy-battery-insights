// Run with: node --test test/
// StockUsage.js and PowerModel.js are QML `.pragma library` scripts, so they
// are evaluated in vm contexts here rather than imported. Objects they return
// belong to those contexts, so results are compared as plain JSON.
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import vm from "node:vm"

function load(file) {
  const source = readFileSync(new URL(`../${file}`, import.meta.url), "utf8").replace(/^\.pragma library\s*$/m, "")
  const context = vm.createContext({})
  vm.runInContext(source, context)
  return context
}

const StockUsage = load("StockUsage.js")
const PowerModel = load("PowerModel.js")
const plain = (value) => JSON.parse(JSON.stringify(value))

// Shaped like the file Omarchy's battery service writes: hour starts in epoch
// seconds, each with screen-on and plugged-in seconds, % used and the last level.
const SAMPLE = '{"1796158800":{"screen":342,"plugged":342,"used":0,"level":100},' +
  '"1796162400":{"screen":540,"plugged":540,"used":1.5,"level":98}}\n'

test("parse returns no hours for a missing, empty or malformed file", () => {
  for (const text of ["", "not json", "null", "[]", "42", '"text"', "{", "true"]) {
    assert.deepEqual(plain(StockUsage.parse(text)), {}, `input ${JSON.stringify(text)}`)
  }
  assert.deepEqual(plain(StockUsage.parse(null)), {}, "null input")
  assert.deepEqual(plain(StockUsage.parse(undefined)), {}, "undefined input")
})

test("parse keeps the service's hourly tallies as written", () => {
  assert.deepEqual(plain(StockUsage.parse(SAMPLE)), {
    1796158800: { screen: 342, plugged: 342, used: 0, level: 100 },
    1796162400: { screen: 540, plugged: 540, used: 1.5, level: 98 }
  })
})

test("parse drops keys that are not hour starts", () => {
  const text = JSON.stringify({
    abc: { screen: 1 }, "1796158801": { screen: 1 }, "-3600": { screen: 1 }, "1.5": { screen: 1 },
    constructor: { screen: 1 }, "1796158800": { screen: 7 }
  })
  assert.deepEqual(plain(StockUsage.parse(text)), { 1796158800: { screen: 7 } })
  assert.deepEqual(plain(StockUsage.parse('{"__proto__":{"screen":1}}')), {})
})

test("parse drops entries that are not objects", () => {
  const text = '{"3600":5,"7200":[1],"10800":null,"14400":"x","18000":{"level":50}}'
  assert.deepEqual(plain(StockUsage.parse(text)), { 18000: { level: 50 } })
})

test("parse keeps only finite, in-range numbers in an entry", () => {
  const text = '{"3600":{"screen":"342","plugged":-5,"used":2,"level":101,"extra":1},' +
    '"7200":{"screen":4000,"plugged":0,"level":0}}'
  assert.deepEqual(plain(StockUsage.parse(text)), {
    3600: { used: 2 },
    7200: { screen: 4000, plugged: 0, level: 0 }
  })
})

test("the stock 24-hour chart reads parsed tallies", () => {
  const now = 1796162400 + 600
  const chart = PowerModel.usageChart(StockUsage.parse(SAMPLE), now)
  assert.equal(chart.screen, 882)
  assert.equal(chart.used, 1.5)
  const last = chart.columns[chart.columns.length - 1]
  assert.equal(last.level, 98)
  assert.equal(last.measured, true)
})

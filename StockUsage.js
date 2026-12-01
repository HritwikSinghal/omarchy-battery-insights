.pragma library

// Omarchy's battery service keeps the stock 24-hour chart's hourly tallies in
// ~/.local/state/omarchy/battery/usage.json, but the shell hands that service
// only to Omarchy's own plugins, so this panel reads the file instead. The
// file is the service's private format, not an API: anything that does not
// look like it is dropped, so a format change empties the chart rather than
// drawing NaN bars.
//
// Shape: { "<hour start, epoch seconds>": { screen, plugged, used, level } },
// screen and plugged in seconds, used and level in percent.

var FIELDS = ["screen", "plugged", "used", "level"]

function isHourStart(key) {
  return /^[0-9]+$/.test(key) && Number(key) % 3600 === 0
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value)
}

function validField(name, value) {
  if (typeof value !== "number" || !isFinite(value) || value < 0) return false
  return name !== "level" || value <= 100
}

function parse(text) {
  var parsed
  try {
    parsed = JSON.parse(text)
  } catch (e) {
    return {}
  }
  if (!isPlainObject(parsed)) return {}

  var hours = {}
  var keys = Object.keys(parsed)
  for (var i = 0; i < keys.length; i++) {
    var key = keys[i]
    var entry = parsed[key]
    if (!isHourStart(key) || !isPlainObject(entry)) continue
    var hour = {}
    for (var f = 0; f < FIELDS.length; f++) {
      var name = FIELDS[f]
      if (validField(name, entry[name])) hour[name] = entry[name]
    }
    hours[key] = hour
  }
  return hours
}

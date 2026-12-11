// Dark theme in hex, for renderers that cannot read CSS variables (Mermaid, OG images).
// Kept in step with css/tailwind.css: signal is --color-primary-350, signalDeep --color-primary-600.
const palette = {
  bg: '#0c0f0e',
  surface: '#111513',
  fg: '#e7ece8',
  muted: '#a2aaa6',
  line: '#1f2623',
  quiet: '#1b221f',
  quietLine: '#2e3733',
  signal: '#fdbe45',
  signalDeep: '#a96a19',
}

export default palette

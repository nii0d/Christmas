// Used by both the build script and the website.
// Everything about a friend is encrypted with their name and answer, so it can't be read in the page source.
globalThis.Gift = (() => {
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = u => { let s = ''; for (const b of new Uint8Array(u)) s += String.fromCharCode(b); return btoa(s); };
  const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const plain = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/&/g, 'and');
  const squash = s => plain(s).replace(/[^\p{L}\p{N}]/gu, '');
  const answer = s => squash(plain(s).trim().replace(/^(the|a|an)\s+/, ''));
  const aes = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

  // Slow on purpose, so guessing takes effort. Returns a lookup id and a key.
  async function derive(text, salt) {
    const base = await crypto.subtle.importKey('raw', enc.encode(text), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: un64(salt), iterations: 250000 }, base, 512));
    return { id: b64(bits.slice(0, 16)), key: bits.slice(32) };
  }
  async function lock(value, raw) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(raw), enc.encode(JSON.stringify(value)));
    return b64(iv) + '.' + b64(data);
  }
  async function unlock(text, raw) {
    const [iv, data] = text.split('.').map(un64);
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await aes(raw), data)));
  }
  return { b64, squash, answer, derive, lock, unlock };
})();

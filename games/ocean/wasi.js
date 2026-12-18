// The few WASI calls the C Lua library (wasi-libc) makes in the browser: clock, random numbers and console output.
// Files are not served here: the engine reads them from memory (ruste_vfs::fs), so every file call answers "bad descriptor".
let mem = null;
export const setMemory = (m) => { mem = m; };
const dv = () => new DataView(mem.buffer);
const ENOSYS = 52, EBADF = 8;
export function clock_time_get(id, _prec, out) {
  const ns = id === 0 ? BigInt(Date.now()) * 1000000n : BigInt(Math.round(performance.now() * 1e6));
  dv().setBigUint64(out, ns, true); return 0;
}
export function random_get(ptr, len) { crypto.getRandomValues(new Uint8Array(mem.buffer, ptr, len)); return 0; }
let line = "";
export function fd_write(fd, iovs, n, written) {
  const d = dv(); let total = 0;
  for (let i = 0; i < n; i++) {
    const p = d.getUint32(iovs + i * 8, true), l = d.getUint32(iovs + i * 8 + 4, true);
    line += new TextDecoder().decode(new Uint8Array(mem.buffer, p, l)); total += l;
  }
  const parts = line.split("\n"); line = parts.pop();
  for (const s of parts) (fd === 2 ? console.warn : console.log)(s);
  d.setUint32(written, total, true); return 0;
}
export function environ_sizes_get(c, s) { dv().setUint32(c, 0, true); dv().setUint32(s, 0, true); return 0; }
export function environ_get() { return 0; }
export function fd_prestat_get() { return EBADF; }
export function fd_fdstat_get() { return EBADF; }
export function proc_exit(code) { throw new Error("proc_exit(" + code + ")"); }
export function fd_close() { return EBADF; }
export function fd_fdstat_set_flags() { return ENOSYS; }
export function fd_prestat_dir_name() { return EBADF; }
export function fd_read() { return EBADF; }
export function fd_renumber() { return ENOSYS; }
export function fd_seek() { return EBADF; }
export function path_open() { return ENOSYS; }
export function path_remove_directory() { return ENOSYS; }
export function path_rename() { return ENOSYS; }
export function path_unlink_file() { return ENOSYS; }
export function poll_oneoff() { return ENOSYS; }

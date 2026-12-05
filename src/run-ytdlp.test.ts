import { expect, it } from 'vitest';
import { runYtDlp } from './run-ytdlp.ts';

const run = async (script: string, signal = new AbortController().signal) => {
  const lines: string[] = [];
  const result = await runYtDlp(
    ['sh', '-c', script],
    (line) => {
      lines.push(line);
    },
    signal
  );
  return { ...result, lines };
};

it('passes stdout lines and the exit code', async () => {
  const result = await run('echo one; echo two; exit 0');
  expect(result).toMatchObject({ exitCode: 0, lines: ['one', 'two'], aborted: false });
});

it('keeps the last 10 stderr lines on failure', async () => {
  const result = await run('for i in $(seq 1 15); do echo err$i >&2; done; exit 3');
  expect(result.exitCode).toBe(3);
  expect(result.stderrTail).toHaveLength(10);
  expect(result.stderrTail.at(-1)).toBe('err15');
});

it('does not hang when stderr exceeds a pipe buffer', async () => {
  const result = await run('head -c 300000 /dev/zero | tr "\\0" "x" >&2; echo done');
  expect(result).toMatchObject({ exitCode: 0, lines: ['done'] });
}, 10_000);

it('reports failure with an empty stderr', async () => {
  expect(await run('exit 4')).toMatchObject({ exitCode: 4, stderrTail: [] });
});

it('stops the command when aborted', async () => {
  const controller = new AbortController();
  setTimeout(() => {
    controller.abort();
  }, 100);
  const started = Date.now();
  const result = await run('sleep 5', controller.signal);
  expect(result.aborted).toBe(true);
  expect(Date.now() - started).toBeLessThan(2000);
});

it('reports a missing command', async () => {
  const result = await runYtDlp(['ryt-no-such-command'], () => {}, new AbortController().signal);
  expect(result.exitCode).toBe(127);
  expect(result.stderrTail.join(' ')).toMatch(/ENOENT/u);
});

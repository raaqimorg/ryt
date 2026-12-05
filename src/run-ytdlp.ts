import { spawn } from 'node:child_process';
import type { EventEmitter } from 'node:events';
import { createInterface } from 'node:readline';

const STDERR_TAIL_LINES = 10;
const COMMAND_NOT_FOUND = 127;

export const EXIT_CANCELLED = 130;

export type RunResult = { exitCode: number; stderrTail: string[]; aborted: boolean };

export function runYtDlp(
  command: readonly string[],
  onStdoutLine: (line: string) => void,
  signal: AbortSignal
): Promise<RunResult> {
  const [program, ...args] = command;
  if (program === undefined) {
    return Promise.resolve({
      exitCode: COMMAND_NOT_FOUND,
      stderrTail: ['No command given'],
      aborted: false,
    });
  }

  return new Promise((resolve) => {
    const stderrTail: string[] = [];
    let settled = false;
    const finish = (result: RunResult) => {
      if (!settled) {
        settled = true;
        resolve(result);
      }
    };

    const child = spawn(program, args, { signal, stdio: ['ignore', 'pipe', 'pipe'] });

    createInterface({ input: child.stdout }).on('line', onStdoutLine);
    createInterface({ input: child.stderr }).on('line', (line) => {
      if (line.trim() !== '') {
        stderrTail.push(line);
        if (stderrTail.length > STDERR_TAIL_LINES) {
          stderrTail.shift();
        }
      }
    });

    child.on('error', (error) => {
      if (!signal.aborted) {
        finish({ exitCode: COMMAND_NOT_FOUND, stderrTail: [error.message], aborted: false });
      }
    });
    child.on('close', (code) => {
      finish({ exitCode: code ?? 1, stderrTail, aborted: signal.aborted });
    });
  });
}

/**
 * clack's spinner reads Ctrl+C as a keypress and calls process.exit(0) itself,
 * so the spinner's onCancel never runs. Stop yt-dlp on the way out instead.
 */
export function abortOnExit(
  controller: AbortController,
  events: Pick<EventEmitter, 'on' | 'off'> = process
): () => void {
  const onExit = () => {
    controller.abort();
    process.exitCode = EXIT_CANCELLED;
  };
  events.on('exit', onExit);
  return () => {
    events.off('exit', onExit);
  };
}

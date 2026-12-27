// Terminal questions: pick one, pick many, yes or no. Plain characters, so old Windows consoles show them too.
import readline from 'node:readline';

export class Cancelled extends Error {}

const useColor = () => !process.env.NO_COLOR && process.stdout.isTTY;
const paint = (code) => (text) => (useColor() ? `\x1b[${code}m${text}\x1b[0m` : text);
export const bold = paint('1');
export const dim = paint('2');
export const green = paint('32');
export const yellow = paint('33');
export const red = paint('31');
export const cyan = paint('36');

/** Draw lines, listen for keys, and redraw until onKey returns a value. */
function interact(draw, onKey) {
  const { stdin, stdout } = process;
  return new Promise((resolve, reject) => {
    let height = 0;
    const clear = () => {
      if (height) stdout.write(`\x1b[${height}A\r\x1b[J`);
      height = 0;
    };
    const render = () => {
      const width = (stdout.columns || 80) - 1;
      const lines = draw().map(([text, style = (t) => t]) => style(text.slice(0, width)));
      clear();
      stdout.write(`${lines.join('\n')}\n`);
      height = lines.length;
    };
    const finish = (settle, value) => {
      stdin.off('keypress', listener);
      stdin.off('end', cancel);
      stdin.setRawMode(false);
      stdin.pause();
      clear();
      stdout.write('\x1b[?25h');
      settle(value);
    };
    const cancel = () => finish(reject, new Cancelled());
    const listener = (text, key = {}) => {
      if (key.ctrl && (key.name === 'c' || key.name === 'd')) return cancel();
      const answer = onKey(text, key);
      return answer === undefined ? render() : finish(resolve, answer);
    };
    readline.emitKeypressEvents(stdin);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on('keypress', listener);
    stdin.on('end', cancel);
    stdout.write('\x1b[?25l');
    render();
  });
}

const answered = (title, answer) => console.log(`${green('*')} ${title} ${dim(answer)}`);

export async function selectMany({ title, items, selected, noun }) {
  const chosen = new Set(selected);
  let filter = '';
  let cursor = 0;
  let warning = '';
  const visible = () => items.filter((item) => `${item.label} ${item.value}`.toLowerCase().includes(filter.toLowerCase()));
  const labelWidth = Math.max(...items.map((item) => item.label.length));

  const draw = () => {
    const shown = visible();
    const size = Math.max(3, Math.min(14, (process.stdout.rows || 24) - 7));
    const start = Math.max(0, Math.min(cursor - Math.floor(size / 2), shown.length - size));
    const rows = shown.slice(start, start + size).map((item, i) => {
      const active = start + i === cursor;
      const box = chosen.has(item.value) ? '[x]' : '[ ]';
      return [`${active ? '>' : ' '} ${box} ${item.label.padEnd(labelWidth)}  ${item.hint ?? ''}`, active ? cyan : undefined];
    });
    const hidden = shown.length - rows.length;
    return [
      [`? ${title}`, bold],
      [`  Search: ${filter || '(type to search)'}`, filter ? undefined : dim],
      ...(rows.length ? rows : [['  Nothing matches. Press backspace to change the search.', yellow]]),
      [`  ${chosen.size} of ${items.length} ${noun} selected${hidden > 0 ? `, ${hidden} more to scroll` : ''}`, dim],
      warning ? [`  ${warning}`, yellow] : ['  up/down move, space select, ctrl+a all or none, enter continue', dim],
    ];
  };

  const answer = await interact(draw, (text, key) => {
    const shown = visible();
    warning = '';
    if (key.name === 'up') cursor = shown.length ? (cursor - 1 + shown.length) % shown.length : 0;
    else if (key.name === 'down') cursor = shown.length ? (cursor + 1) % shown.length : 0;
    else if (key.name === 'space') {
      const value = shown[cursor]?.value;
      if (value && !chosen.delete(value)) chosen.add(value);
    } else if (key.ctrl && key.name === 'a') {
      const all = shown.every((item) => chosen.has(item.value));
      for (const item of shown) all ? chosen.delete(item.value) : chosen.add(item.value);
    } else if (key.name === 'return' || key.name === 'enter') {
      if (chosen.size) return items.filter((item) => chosen.has(item.value));
      warning = 'Select at least one with the space bar.';
    } else if (key.name === 'backspace' || key.name === 'escape') {
      filter = key.name === 'escape' ? '' : filter.slice(0, -1);
      cursor = 0;
    } else if (text && !key.ctrl && !key.meta && /^[\w .-]$/.test(text)) {
      filter += text;
      cursor = 0;
    }
    return undefined;
  });
  const names = answer.map((item) => item.label);
  answered(title, answer.length === items.length ? `all ${items.length}` : names.length > 4 ? `${names.slice(0, 4).join(', ')} and ${names.length - 4} more` : names.join(', '));
  return answer.map((item) => item.value);
}

export async function selectOne({ title, items }) {
  let cursor = 0;
  const answer = await interact(
    () => [
      [`? ${title}`, bold],
      ...items.map((item, i) => [`${i === cursor ? '>' : ' '} ${item.label}  ${item.hint ?? ''}`, i === cursor ? cyan : undefined]),
      ['  up/down move, enter continue', dim],
    ],
    (_, key) => {
      if (key.name === 'up') cursor = (cursor - 1 + items.length) % items.length;
      else if (key.name === 'down') cursor = (cursor + 1) % items.length;
      else if (key.name === 'return' || key.name === 'enter') return items[cursor];
      return undefined;
    },
  );
  answered(title, answer.label);
  return answer.value;
}

export async function confirm(title) {
  const answer = await interact(
    () => [[`? ${title} (Y/n)`, bold]],
    (text, key) => {
      if (key.name === 'return' || key.name === 'enter' || text?.toLowerCase() === 'y') return 'yes';
      return text?.toLowerCase() === 'n' || key.name === 'escape' ? 'no' : undefined;
    },
  );
  answered(title, answer);
  return answer === 'yes';
}

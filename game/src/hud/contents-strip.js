// One line along the foot of the picture: how much game there is, as numbers with a word after each.

/** Fills the foot of the race panels with `contents`, a list of [number, what of], and lifts the gauges clear of it. */
export function showContents(hud, contents) {
  const foot = hud.footer;
  foot.replaceChildren(...contents.map(([number, what]) => {
    const entry = document.createElement('span');
    const count = document.createElement('b');
    count.textContent = number;
    entry.append(count, ` ${what}`);
    return entry;
  }));
  hud.root.classList.add('with-contents');
}

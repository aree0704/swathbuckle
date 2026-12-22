// A cup: four fields, points for every place, one table.

export const POINTS = [10, 8, 6, 5, 4, 3, 2, 1];

export class Cup {
  constructor(plan, mowerIds) {
    this.plan = plan;
    this.round = 0;
    this.points = Object.fromEntries(mowerIds.map((id) => [id, 0]));
  }

  get fieldId() { return this.plan.fields[this.round]; }
  get last() { return this.round === this.plan.fields.length - 1; }

  /** order: mower ids from first to last. Returns the table, best first, with what each earned today. */
  score(order) {
    this.earned = Object.fromEntries(order.map((id, i) => [id, POINTS[i] ?? 0]));
    for (const id of order) this.points[id] += this.earned[id];
    return this.table();
  }

  table() {
    return Object.entries(this.points).map(([id, points]) => ({ id, points, earned: this.earned?.[id] ?? 0 })).sort((a, b) => b.points - a.points || b.earned - a.earned);
  }

  next() {
    this.round++;
  }

  placeOf(id) {
    return this.table().findIndex((row) => row.id === id) + 1;
  }
}

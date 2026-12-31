// The Intl features newer than Chromium 53 that the app uses, for its two languages.

type Unit = 'minute' | 'hour' | 'day';

/** Intl.RelativeTimeFormat (Chromium 71), short style, past times only: what agoText asks for. */
export class ShortRelativeTime {
  private readonly german: boolean;

  constructor(lang: string) {
    this.german = lang.startsWith('de');
  }

  format(value: number, unit: Unit): string {
    const count = Math.abs(value);
    const one = count === 1;
    if (this.german) {
      const words = { minute: 'Min.', hour: 'Std.', day: one ? 'Tag' : 'Tagen' };
      return `vor ${count} ${words[unit]}`;
    }
    const words = { minute: 'min.', hour: 'hr.', day: one ? 'day' : 'days' };
    return `${count} ${words[unit]} ago`;
  }
}

/** formatToParts (Chromium 57) of an en-US date with numeric year, month and day: "MM/DD/YYYY". */
export function usDateParts(text: string): Intl.DateTimeFormatPart[] {
  const [month = '', day = '', year = ''] = text.match(/\d+/g) ?? [];
  return [
    { type: 'month', value: month },
    { type: 'literal', value: '/' },
    { type: 'day', value: day },
    { type: 'literal', value: '/' },
    { type: 'year', value: year },
  ];
}

export function installIntl() {
  const intl = Intl as unknown as { RelativeTimeFormat?: unknown };
  intl.RelativeTimeFormat ??= ShortRelativeTime;
  const proto = Intl.DateTimeFormat.prototype as unknown as {
    formatToParts?: (this: Intl.DateTimeFormat, date?: Date) => Intl.DateTimeFormatPart[];
    formatRange?: (this: Intl.DateTimeFormat, from: Date, to: Date) => string;
  };
  proto.formatToParts ??= function (date) {
    return usDateParts(this.format(date));
  };
  // formatRange (Chromium 76), the calendar's week: both ends in full, nothing folded together.
  proto.formatRange ??= function (from, to) {
    return `${this.format(from)} – ${this.format(to)}`;
  };
}

/** A refusal the website knows how to explain, with the words of another service if there are any. Anything else is reported only as "failed". */
export class Problem extends Error {
  constructor(code, detail) {
    super(code);
    this.code = code;
    this.detail = detail;
  }
}

/** A refusal the website knows how to explain. Anything else is reported only as "failed". */
export class Problem extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

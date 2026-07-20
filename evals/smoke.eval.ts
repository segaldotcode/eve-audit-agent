import { defineEval } from "eve/evals";

export default defineEval({
  description: "A plain greeting with no event framing should not trigger any tool.",
  async test(t) {
    await t.send("Hello, are you there?");
    t.succeeded();
    t.usedNoTools();
  },
});

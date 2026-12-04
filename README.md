# Stepwise

Tutorials on recurrent neural networks: how an RNN step works, how it's trained through time (BPTT), and how the LSTM keeps its gradients alive.

## Run it

There's no build step. Serve the folder and open the landing page, `index.html`, which lists every tutorial:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

Fonts load from Google Fonts. Everything else is local.

## Interactive explorations

The standalone pages at the root are interactive deep dives, linked from the landing page under their topic: `bptt-by-hand.html`, `gradient-flow.html` and `rnn-vanishing-gradients.html` (BPTT), and `lstm-gradient-flow.html`, `lstm-toy.html` and `lstm-vanishing-gradients.html` (LSTM).

## Written tutorials

`tutorials/` holds four static, long-form pages, one per line of the RNN step function:

1. `tutorial-1.html`: `input_part = self.W_xh @ x`, matrices as geometry warpers and as neural filters
2. `tutorial-2.html`: `memory_part = self.W_hh @ self.h`, and adding memory to input (recurrence)
3. `tutorial-3.html`: `np.maximum(0, …)`, what the nonlinearity buys us
4. `tutorial-4.html`: `y = self.W_hy @ self.h`, output filters as word directions in memory space

A second group covers backpropagation through time:

1. `bptt-1.html`: the unrolled computational graph, with buttons that highlight every copy of a matrix or the path a loss backpropagates through
2. `bptt-2.html`: how far back gradients flow with no BPTT, one graph across all steps, and truncated BPTT, each with a gradient-reach chart

A third group walks through one LSTM step, gate by gate:

1. `lstm-1.html`: the forget gate
2. `lstm-2.html`: the proposed (candidate) LTM update
3. `lstm-3.html`: the input gate, and the new LTM
4. `lstm-4.html`: the output gate, and the new STM
5. `lstm-5.html`: worked examples, each traced token by token through one LTM slot

All of these pages share `tutorials/tutorial.css` and `tutorials/tutorial.js` (the nav, the highlighted source, and a small SVG plotter for the vector diagrams). Tutorial 1 also embeds `tutorials/filters20.js`, an animated version of the filter calculation with 10 inputs and 20 filters, ported from `applying-20-filters.html`. The LSTM pages also use `tutorials/lstm.js`, which draws the gate equations and computes every value from the pre-activations, so each step's output is exactly the next step's input.

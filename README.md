# Stepwise

An interactive, step-through tutorial on recurrent neural networks (RNNs). Code sits on the left, and a dark animated stage on the right shows what each line does to the vectors and matrices. Narration and step controls sit under the stage.

## Run it

It's a single self-contained HTML file with no build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000
```

Fonts load from Google Fonts. Everything else is inline.

## Written tutorials

`tutorials/` holds four static, long-form pages, one per line of the RNN step function:

1. `tutorial-1.html`: `input_part = self.W_xh @ x`, matrices as geometry warpers and as neural filters
2. `tutorial-2.html`: `memory_part = self.W_hh @ self.h`, and adding memory to input (recurrence)
3. `tutorial-3.html`: `np.maximum(0, …)`, what the nonlinearity buys us
4. `tutorial-4.html`: `y = self.W_hy @ self.h`, output filters as word directions in memory space

They share `tutorials/tutorial.css` and `tutorials/tutorial.js` (the nav, the highlighted source, and a small SVG plotter for the vector diagrams).

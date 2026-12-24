---
title: "How Neural Networks Learn"
pubDate: "2026-04-15"
updatedDate: "2026-12-24"
category: "Software"
description: "Illustrated notes on Andrej Karpathy's micrograd video: derivatives, the chain rule, backpropagation, and training, in simple language with runnable Python."
---

<style>
.prose { --fw: #0a5cff; --bk: #d81f18; --ink: rgb(var(--gray-dark)); --line: #c9d0dc; }
.prose h2 { margin-top: 1.4em; font-size: 1.8em; text-wrap: balance; scroll-margin-top: 80px; }
.prose h3 { margin-top: 1.4em; font-size: 1.25em; }
.prose p { margin-bottom: 1em; }
.prose figure { margin: 1.5em 0; }
.prose figcaption { margin-top: 0.5em; font-size: 0.85em; line-height: 1.5; color: rgb(var(--gray-dark)); }
.prose svg { display: block; width: 100%; max-width: 520px; height: auto; margin: auto; color: var(--ink); }
.prose svg text { fill: currentColor; font-weight: 700; font-size: 15px; }
.prose svg .b { font-size: 18px; }
.prose svg .fw { fill: var(--fw); }
.prose svg .bk { fill: var(--bk); }
.prose svg .dim { fill: #565c68; }
.prose .wide { overflow-x: auto; }
.prose .wide svg { min-width: 540px; max-width: 700px; }
.prose .trio { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr)); gap: 0 1.5em; }
.prose .f { color: var(--fw); font-weight: 700; }
.prose .r { color: var(--bk); font-weight: 700; }
.prose .watch { font-size: 0.85em; }
.prose details { border-bottom: 1px solid var(--line); }
.prose summary { padding: 0.6em 0; font-weight: 700; cursor: pointer; }
.prose button { min-height: 44px; padding: 0 1em; border: 0; border-radius: 8px; background: var(--fw); color: #fff; font: inherit; font-size: 0.85em; cursor: pointer; }
.prose button:disabled { opacity: 0.45; cursor: not-allowed; }
.prose button.plain { background: rgb(var(--gray-light)); color: var(--ink); }
.prose .demo { margin: 1.5em 0; padding: 1em; border-radius: 8px; background: rgb(var(--gray-light), 0.6); }
.prose .demo label { display: block; margin-top: 0.75em; font-weight: 700; }
.prose .demo input { display: block; width: 100%; min-height: 44px; margin: 0; accent-color: var(--fw); }
.prose .demo .readout { display: block; min-height: 3.4em; margin: 0.5em 0 0; }
.prose #sections { position: sticky; top: 0; z-index: 1; display: flex; justify-content: space-between; gap: 0.9em; overflow-x: auto; scrollbar-width: none; white-space: nowrap; background: #f9f9f9; border-bottom: 1px solid var(--line); font-size: 0.8em; }
.prose #sections a { padding: 0.7em 0; border-bottom: 3px solid transparent; color: var(--ink); font-weight: 700; text-decoration: none; }
.prose #sections a:hover, .prose #sections a[aria-current] { border-color: var(--fw); color: var(--fw); }
.prose #slope-svg { touch-action: pan-y; cursor: grab; }
</style>

A neural network is a big math formula with numbers you can change, called **weights**. Training means: see how wrong it is, find out which way to move each weight, move it a little, repeat.

Notes on [Andrej Karpathy's micrograd video](https://www.youtube.com/watch?v=VMj-3S1tku0) (2h 25m). Time links jump to that part.

<figure>
<svg viewBox="0 0 420 330" role="img" aria-label="Training loop: predict and measure the loss, reset gradients, go backward, update weights, repeat">
<g stroke="currentColor" stroke-width="4" fill="none"><path d="M178 56H236" marker-end="url(#ar)"/><path d="M328 110V214" marker-end="url(#ar)"/><path d="M242 272H184" marker-end="url(#ar)"/><path d="M92 220V116" marker-end="url(#ar)"/></g>
<g fill="#fff" stroke="currentColor" stroke-width="2.5"><rect x="6" y="6" width="172" height="102"/><rect x="242" y="6" width="172" height="102"/><rect x="6" y="222" width="172" height="102"/></g><rect x="242" y="222" width="172" height="102" fill="#c91a13"/>
<g text-anchor="middle"><text class="b" x="92" y="48">1. Predict</text><text x="92" y="76">get the loss</text><text class="b" x="328" y="48">2. Reset</text><text x="328" y="76">gradients to 0</text><text class="b" x="92" y="264">4. Update</text><text x="92" y="292">nudge weights</text><text class="b" x="210" y="160">Repeat:</text><text class="b" x="210" y="184">loss goes down</text></g>
<g text-anchor="middle" style="color:#fff"><text class="b" x="328" y="264">3. Backward</text><text x="328" y="292">find gradients</text></g>
</svg>
</figure>

<nav id="sections" aria-label="Sections"><a href="#slope">Slope</a><a href="#chain">Chain rule</a><a href="#backprop">Backprop</a><a href="#network">Network</a><a href="#training">Training</a><a href="#mistakes">Mistakes</a><a href="#real">Real tools</a><a href="#test">Self-test</a><a href="#code">Full code</a></nav>

<h2 id="slope">A derivative says what a tiny nudge does</h2>
<p class="watch"><a href="https://www.youtube.com/watch?v=VMj-3S1tku0&amp;t=488s">Watch from 8:08</a></p>

Move the input by a tiny `h` and see how much the output moves:

**`slope = (f(x + h) − f(x)) / h`**

- **Positive:** input up, output up.
- **Negative:** input up, output down.
- **Zero:** a tiny nudge changes nothing.

A bigger number means a stronger reaction. You can also use this nudge to check that your gradients are right.

<figure class="demo">
<svg id="slope-svg" viewBox="0 0 420 280" role="img" aria-label="Curve with slope minus 22 at x = minus 3, slope 0 at the bottom, and slope 14 at x = 3">
<path d="M20 43Q200 421 380 70" fill="none" stroke="currentColor" stroke-width="3"/>
<g stroke="var(--bk)" stroke-width="5" stroke-linecap="round"><path d="M28 65L92 171"/><path d="M160 239H254"/><path d="M260 232L340 148"/></g>
<g fill="var(--bk)"><circle cx="60" cy="118" r="7"/><circle cx="207" cy="239" r="7"/><circle cx="300" cy="190" r="7"/></g>
<text class="b" x="84" y="112">slope −22</text><text class="dim" x="84" y="132">at x = −3, going down</text>
<text class="b" x="207" y="268" text-anchor="middle">slope 0</text><text class="b" x="322" y="204">slope 14</text><text class="dim" x="322" y="224">at x = 3</text>
<g id="slope-point" transform="translate(140 214)"><path id="slope-line" d="M-36 -27L36 27" stroke="var(--fw)" stroke-width="5" stroke-linecap="round"/><circle r="11" fill="var(--fw)" stroke="#fff" stroke-width="3"/></g>
</svg>
<label for="slope-x">Try it: drag the blue point or this slider</label>
<input id="slope-x" type="range" min="-28" max="26" value="-10">
<p class="readout" id="slope-out"></p>
<figcaption>f(x) = 3x² − 4x + 5. The red lines show the slope at three points.</figcaption>
</figure>

<h2 id="chain">The chain rule: multiply the effects along the path</h2>
<p class="watch"><a href="https://www.youtube.com/watch?v=VMj-3S1tku0&amp;t=2487s">Watch from 41:27</a></p>

<figure>
<svg viewBox="0 0 420 170" role="img" aria-label="The car is 8 times as fast as the walker."><g fill="none" stroke="currentColor" stroke-width="2.5"><path d="M86 112H164" marker-end="url(#ar)"/><path d="M256 112H334" marker-end="url(#ar)"/><circle cx="46" cy="112" r="38"/><circle cx="210" cy="112" r="38"/><circle cx="374" cy="112" r="38"/></g><path d="M50 70C110 22 310 22 368 68" fill="none" stroke="var(--bk)" stroke-width="4" marker-end="url(#ab)"/><g text-anchor="middle"><text class="b" x="46" y="118">walker</text><text class="b" x="210" y="118">bike</text><text class="b" x="374" y="118">car</text><text x="128" y="98" style="font-size:14px">4× faster</text><text x="292" y="98" style="font-size:14px">2× faster</text><text class="b bk" x="210" y="24">4 × 2 = 8× faster</text></g></svg>
<figcaption>The car is 8 times as fast as the walker.</figcaption>
</figure>
<figure>
<svg viewBox="0 0 420 170" role="img" aria-label="c moves d, and d moves L. So c moves L by −2."><g fill="none" stroke="currentColor" stroke-width="2.5"><path d="M86 112H164" marker-end="url(#ar)"/><path d="M256 112H334" marker-end="url(#ar)"/><circle cx="46" cy="112" r="38"/><circle cx="210" cy="112" r="38"/><circle cx="374" cy="112" r="38"/></g><path d="M50 70C110 22 310 22 368 68" fill="none" stroke="var(--bk)" stroke-width="4" marker-end="url(#ab)"/><g text-anchor="middle"><text class="b" x="46" y="118">c</text><text class="b" x="210" y="118">d</text><text class="b" x="374" y="118">L</text><text x="128" y="98" style="font-size:14px">× 1</text><text x="292" y="98" style="font-size:14px">× −2</text><text class="b bk" x="210" y="24">1 × −2 = −2</text></g></svg>
<figcaption>c moves d, and d moves L. So c moves L by −2.</figcaption>
</figure>

Each step only needs its **own** small effect, called the **local derivative**. Multiply it by what you already know from further along the path.

<h2 id="backprop">Backpropagation is the chain rule, from the end to the start</h2>
<p class="watch"><a href="https://www.youtube.com/watch?v=VMj-3S1tku0&amp;t=1930s">Watch from 32:10</a></p>

<figure>
<div class="wide" tabindex="0" role="group" aria-label="Backpropagation diagram, scrolls sideways on small screens">
<svg viewBox="0 0 700 300" role="img" aria-label="Graph of L = (a times b + c) times f, with the value and gradient of every node">
<path d="M114 51L146 85" stroke="currentColor" stroke-width="2.5" marker-end="url(#ar)"/>
<path d="M114 141L146 107" stroke="currentColor" stroke-width="2.5" marker-end="url(#ar)"/>
<path d="M174 96L196 96" stroke="currentColor" stroke-width="2.5" marker-end="url(#ar)"/>
<path d="M304 96L336 135" stroke="currentColor" stroke-width="2.5" marker-end="url(#ar)"/>
<path d="M304 196L336 157" stroke="currentColor" stroke-width="2.5" marker-end="url(#ar)"/>
<path d="M364 146L386 146" stroke="currentColor" stroke-width="2.5" marker-end="url(#ar)"/>
<path d="M494 146L526 185" stroke="currentColor" stroke-width="2.5" marker-end="url(#ar)"/>
<path d="M494 246L526 207" stroke="currentColor" stroke-width="2.5" marker-end="url(#ar)"/>
<path d="M554 196L576 196" stroke="currentColor" stroke-width="2.5" marker-end="url(#ar)"/>
<circle cx="160" cy="96" r="15" fill="none" stroke="currentColor" stroke-width="2.5"/><text class="b" x="160" y="102" text-anchor="middle">×</text>
<circle cx="350" cy="146" r="15" fill="none" stroke="currentColor" stroke-width="2.5"/><text class="b" x="350" y="152" text-anchor="middle">+</text>
<circle cx="540" cy="196" r="15" fill="none" stroke="currentColor" stroke-width="2.5"/><text class="b" x="540" y="202" text-anchor="middle">×</text>
<rect x="10" y="20" width="104" height="62" fill="#edf3ff" stroke="currentColor" stroke-width="2"/><g text-anchor="middle"><text class="b" x="62" y="44">a</text><text class="b fw" x="38" y="70">2</text><text class="b bk" x="86" y="70">6</text></g>
<rect x="10" y="110" width="104" height="62" fill="#edf3ff" stroke="currentColor" stroke-width="2"/><g text-anchor="middle"><text class="b" x="62" y="134">b</text><text class="b fw" x="38" y="160">−3</text><text class="b bk" x="86" y="160">−4</text></g>
<rect x="200" y="65" width="104" height="62" fill="#edf3ff" stroke="currentColor" stroke-width="2"/><g text-anchor="middle"><text class="b" x="252" y="89">a·b</text><text class="b fw" x="228" y="115">−6</text><text class="b bk" x="276" y="115">−2</text></g>
<rect x="200" y="165" width="104" height="62" fill="#edf3ff" stroke="currentColor" stroke-width="2"/><g text-anchor="middle"><text class="b" x="252" y="189">c</text><text class="b fw" x="228" y="215">10</text><text class="b bk" x="276" y="215">−2</text></g>
<rect x="390" y="115" width="104" height="62" fill="#edf3ff" stroke="currentColor" stroke-width="2"/><g text-anchor="middle"><text class="b" x="442" y="139">d</text><text class="b fw" x="418" y="165">4</text><text class="b bk" x="466" y="165">−2</text></g>
<rect x="390" y="215" width="104" height="62" fill="#edf3ff" stroke="currentColor" stroke-width="2"/><g text-anchor="middle"><text class="b" x="442" y="239">f</text><text class="b fw" x="418" y="265">−2</text><text class="b bk" x="466" y="265">4</text></g>
<rect x="580" y="165" width="104" height="62" fill="#edf3ff" stroke="currentColor" stroke-width="2"/><g text-anchor="middle"><text class="b" x="632" y="189">L</text><text class="b fw" x="608" y="215">−8</text><text class="b bk" x="656" y="215">1</text></g>
<path d="M400 58H684" stroke="var(--fw)" stroke-width="5" marker-end="url(#af)"/><text class="b fw" x="400" y="42">Forward: values</text><path d="M340 280H16" stroke="var(--bk)" stroke-width="5" marker-end="url(#ab)"/><text class="b bk" x="16" y="262">Backward: gradients</text>
</svg>
</div>
<figcaption>L = (a·b + c) · f. In each box: <span class="f">value</span> on the left, <span class="r">gradient</span> on the right. Read it: a has gradient 6, so nudging a up by 0.001 moves L up by about 0.006.</figcaption>
</figure>

1. <b class="f">Forward:</b> compute the values, left to right.
2. Give the output a gradient of 1.
3. <b class="r">Backward:</b> go right to left. At each operation, multiply by its local derivative.

A value may pass its gradient back only after it has received all of it. So the code first sorts the graph (*topological sort*).

An operation can be as small or as big as you like. You only need its output and its local derivative.

| Operation | Gradient on the way back |
| --- | --- |
| `a + b` | Copied to both |
| `a * b` | a gets gradient × b<br>b gets gradient × a |
| `tanh(x)` | gradient × (1 − output²) |
| `e^x` | gradient × output |
| `x^n` | gradient × n · x^(n−1) |

<h2 id="network">Neurons make layers, layers make a network</h2>
<p class="watch"><a href="https://www.youtube.com/watch?v=VMj-3S1tku0&amp;t=3172s">One neuron: 52:52</a> · <a href="https://www.youtube.com/watch?v=VMj-3S1tku0&amp;t=6235s">Full network: 1:43:55</a></p>

### One neuron

<figure>
<div class="wide" tabindex="0" role="group" aria-label="Neuron diagram, scrolls sideways on small screens">
<svg viewBox="0 0 540 250" role="img" aria-label="Neuron: inputs times weights, plus bias, then tanh, gives the output">
<g stroke="currentColor" stroke-width="2.5" fill="none"><path d="M62 52L208 112" marker-end="url(#ar)"/><path d="M62 125H204" marker-end="url(#ar)"/><path d="M62 198L208 138" marker-end="url(#ar)"/><path d="M262 125H324" marker-end="url(#ar)"/><path d="M420 125H468" marker-end="url(#ar)"/><circle cx="234" cy="125" r="27"/><rect x="330" y="85" width="90" height="80"/></g>
<path d="M340 153C385 153 365 97 410 97" fill="none" stroke="var(--fw)" stroke-width="4"/>
<g text-anchor="middle"><text class="b" x="36" y="46">x₁</text><text class="fw" x="36" y="66">2</text><text class="b" x="36" y="119">x₂</text><text class="fw" x="36" y="139">0</text><text class="b" x="36" y="192">bias</text><text class="fw" x="36" y="212">6.88</text>
<text x="146" y="66">× w₁ (−3)</text><text x="128" y="116">× w₂ (1)</text><text class="b" x="234" y="131">sum</text><text class="fw" x="292" y="112">0.88</text><text class="b" x="375" y="76">tanh</text><text class="dim" x="375" y="188">squash to −1…1</text><text class="b" x="504" y="119">out</text><text class="fw" x="504" y="139">0.71</text></g>
</svg>
</div>
</figure>

- **Weight:** how much an input matters.
- **Bias:** how easily the neuron fires, whatever the input.
- **tanh:** squashes the result to between −1 and 1.

### A network (MLP, multi-layer perceptron)

<figure>
<svg viewBox="0 0 420 250" role="img" aria-label="Network with 3 inputs, two layers of 4 neurons, 1 output">
<path d="M45,55L155,30M45,105L155,30M45,155L155,30M45,55L155,80M45,105L155,80M45,155L155,80M45,55L155,130M45,105L155,130M45,155L155,130M45,55L155,180M45,105L155,180M45,155L155,180M155,30L265,30M155,80L265,30M155,130L265,30M155,180L265,30M155,30L265,80M155,80L265,80M155,130L265,80M155,180L265,80M155,30L265,130M155,80L265,130M155,130L265,130M155,180L265,130M155,30L265,180M155,80L265,180M155,130L265,180M155,180L265,180M265,30L375,105M265,80L375,105M265,130L375,105M265,180L375,105" stroke="var(--line)" stroke-width="2"/>
<circle cx="45" cy="55" r="17" fill="#fff" stroke="currentColor" stroke-width="2.5"/>
<circle cx="45" cy="105" r="17" fill="#fff" stroke="currentColor" stroke-width="2.5"/>
<circle cx="45" cy="155" r="17" fill="#fff" stroke="currentColor" stroke-width="2.5"/>
<circle cx="155" cy="30" r="17" fill="var(--fw)" stroke="none" stroke-width="2.5"/>
<circle cx="155" cy="80" r="17" fill="var(--fw)" stroke="none" stroke-width="2.5"/>
<circle cx="155" cy="130" r="17" fill="var(--fw)" stroke="none" stroke-width="2.5"/>
<circle cx="155" cy="180" r="17" fill="var(--fw)" stroke="none" stroke-width="2.5"/>
<circle cx="265" cy="30" r="17" fill="var(--fw)" stroke="none" stroke-width="2.5"/>
<circle cx="265" cy="80" r="17" fill="var(--fw)" stroke="none" stroke-width="2.5"/>
<circle cx="265" cy="130" r="17" fill="var(--fw)" stroke="none" stroke-width="2.5"/>
<circle cx="265" cy="180" r="17" fill="var(--fw)" stroke="none" stroke-width="2.5"/>
<circle cx="375" cy="105" r="17" fill="var(--fw)" stroke="none" stroke-width="2.5"/>
<text x="45" y="232" text-anchor="middle">3 inputs</text><text x="155" y="232" text-anchor="middle">4 neurons</text><text x="265" y="232" text-anchor="middle">4 neurons</text><text x="375" y="232" text-anchor="middle">1 output</text>
</svg>
</figure>

Neurons in one layer are not connected to each other. Each one sees everything from the layer before. This network has **41 parameters** (weights + biases).

<h2 id="training">Training: step against the gradient, many times</h2>
<p class="watch"><a href="https://www.youtube.com/watch?v=VMj-3S1tku0&amp;t=6664s">Loss: 1:51:04</a> · <a href="https://www.youtube.com/watch?v=VMj-3S1tku0&amp;t=7272s">Training: 2:01:12</a></p>

**Loss** is one number for how wrong the network is. Here: (prediction − answer)², added up. Zero is perfect.

The gradient points to where the loss goes **up**. You want down, so the update has a **minus**. The step size is called the **learning rate**:

<div class="trio">
<figure>
<svg viewBox="0 0 200 145" role="img" aria-label="Too small: Safe, but very slow." style="max-width:260px"><path d="M20 20Q100 240 180 20" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M26.4,36.9L31.2,48.6L36,59.6L40,68.1L44,76.1" fill="none" stroke="var(--bk)" stroke-width="2"/><circle cx="26.4" cy="36.9" r="5" fill="var(--bk)"/><circle cx="31.2" cy="48.6" r="5" fill="var(--bk)"/><circle cx="36" cy="59.6" r="5" fill="var(--bk)"/><circle cx="40" cy="68.1" r="5" fill="var(--bk)"/><circle cx="44" cy="76.1" r="5" fill="var(--bk)"/></svg>
<figcaption><b>Too small.</b> Safe, but very slow.</figcaption>
</figure>
<figure>
<svg viewBox="0 0 200 145" role="img" aria-label="Just right: Reaches the bottom." style="max-width:260px"><path d="M20 20Q100 240 180 20" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M26.4,36.9L56,96.7L77.6,121.4L92,128.9L100,130" fill="none" stroke="var(--bk)" stroke-width="2"/><circle cx="26.4" cy="36.9" r="5" fill="var(--bk)"/><circle cx="56" cy="96.7" r="5" fill="var(--bk)"/><circle cx="77.6" cy="121.4" r="5" fill="var(--bk)"/><circle cx="92" cy="128.9" r="5" fill="var(--bk)"/><circle cx="100" cy="130" r="5" fill="var(--bk)"/></svg>
<figcaption><b>Just right.</b> Reaches the bottom.</figcaption>
</figure>
<figure>
<svg viewBox="0 0 200 145" role="img" aria-label="Too big: Jumps over the bottom, loss can explode." style="max-width:260px"><path d="M20 20Q100 240 180 20" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M76,120.1L136,107.7L48,83.5L174.4,34.9" fill="none" stroke="var(--bk)" stroke-width="2"/><circle cx="76" cy="120.1" r="5" fill="var(--bk)"/><circle cx="136" cy="107.7" r="5" fill="var(--bk)"/><circle cx="48" cy="83.5" r="5" fill="var(--bk)"/><circle cx="174.4" cy="34.9" r="5" fill="var(--bk)"/></svg>
<figcaption><b>Too big.</b> Jumps over the bottom, loss can explode.</figcaption>
</figure>
</div>

<div class="demo">
<svg viewBox="0 0 420 220" role="img" aria-label="Loss curve with a ball that moves one training step at a time">
<path d="M30 -16Q210 416 390 -16" fill="none" stroke="currentColor" stroke-width="3"/>
<path id="rate-trail" fill="none" stroke="var(--bk)" stroke-width="2"/>
<circle id="rate-ball" cx="75" cy="78.5" r="11" fill="var(--fw)" stroke="#fff" stroke-width="3"/>
</svg>
<label for="rate">Try it: learning rate <span id="rate-value">0.10</span></label>
<input id="rate" type="range" min="0.05" max="1.1" step="0.05" value="0.1">
<button id="rate-step" type="button">Step</button> <button id="rate-reset" class="plain" type="button">Start again</button>
<output class="readout" id="rate-out" for="rate"></output>
</div>

<div id="loop">

```python
for step in range(100):
    # 1. predict, then measure how wrong we are
    loss = Value(0.0)
    for x, y in zip(xs, ys):
        diff = net(x) + (-y)
        loss = loss + diff * diff

    # 2. reset old gradients
    for p in net.parameters():
        p.grad = 0.0

    # 3. backward: get new gradients
    loss.backward()

    # 4. update: small step AGAINST the gradient
    for p in net.parameters():
        p.data += -0.05 * p.grad
```

</div>

Only weights and biases change. The input data stays fixed.

<h2 id="mistakes">Two mistakes that are easy to miss</h2>
<p class="watch"><a href="https://www.youtube.com/watch?v=VMj-3S1tku0&amp;t=4948s">First: 1:22:28</a> · <a href="https://www.youtube.com/watch?v=VMj-3S1tku0&amp;t=7800s">Second: 2:10:00</a></p>

### Writing = instead of += for gradients

If a value is used twice, a gradient comes back along each path. With `=`, the second overwrites the first. They must be **added**.

<figure>
<svg viewBox="0 0 420 200" role="img" aria-label="b = a + a. Two gradients of 1 come back to a and add up to 2">
<g fill="none" stroke="var(--bk)" stroke-width="4"><path d="M318 82C260 22 170 22 112 78" marker-end="url(#ab)"/><path d="M318 118C260 178 170 178 112 122" marker-end="url(#ab)"/></g>
<g fill="#fff" stroke="currentColor" stroke-width="2.5"><rect x="14" y="68" width="92" height="64"/><rect x="314" y="68" width="92" height="64"/></g>
<g text-anchor="middle"><text class="b" x="60" y="106">a</text><text class="b" x="360" y="106">a + a</text><text class="bk b" x="215" y="28">gradient 1</text><text class="bk b" x="215" y="190">gradient 1</text><text class="b" x="212" y="98">1 + 1 = 2, correct</text><text class="dim" x="212" y="120">with “=” you get 1</text></g>
</svg>
</figure>

### Not resetting gradients to 0

Because of `+=`, gradients from the last round stay and pile up. Reset them before every backward pass. On a simple problem the network can still seem to learn, so you may not notice.

<h2 id="real">Real tools do the same thing, faster</h2>
<p class="watch"><a href="https://www.youtube.com/watch?v=VMj-3S1tku0&amp;t=5971s">PyTorch: 1:39:31</a> · <a href="https://www.youtube.com/watch?v=VMj-3S1tku0&amp;t=8043s">Summary: 2:14:03</a></p>

- **PyTorch** also has `.data`, `.grad` and `.backward()`. It works on **tensors**: arrays of numbers processed in parallel. Same math.
- **GPT-style models** train the same way with hundreds of billions of parameters. They predict the next word and use another loss (*cross-entropy*).
- **Batch:** with lots of data, use a small random part for each step.
- **Learning rate decay:** big steps early, smaller steps near the end.
- **ReLU, sigmoid:** other functions that do the same job as tanh.

<h2 id="test">Test yourself</h2>

Answer from memory, then open.

<details><summary>A weight has gradient −3. Raise it or lower it?</summary><p>Raise it. The loss falls when this weight goes up.</p></details>
<details><summary>What does a plus do to the gradient on the way back?</summary><p>Copies it to both inputs.</p></details>
<details><summary>In a * b, a is 0. What gradient does b get?</summary><p>0. Changing b does nothing while it is multiplied by 0.</p></details>
<details><summary>What are the four steps of training?</summary><p>Predict and get the loss, reset gradients, backward, update.</p></details>
<details><summary>Why += for gradients?</summary><p>A value can affect the output through several paths. The effects add up.</p></details>

<h2 id="code">Full code, ready to run</h2>

Plain Python, nothing to install. The button copies this and the training loop above. It is a shortened version of the video's code.

<button id="copy" type="button">Copy all code</button>

<div id="full">

```python
import math, random

class Value:                          # a number that remembers how it was made
    def __init__(self, data, children=()):
        self.data, self.grad = data, 0.0
        self._prev = set(children)
        self._backward = lambda: None

    def __add__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data + other.data, (self, other))
        def _backward():
            self.grad += out.grad
            other.grad += out.grad
        out._backward = _backward
        return out

    def __mul__(self, other):
        other = other if isinstance(other, Value) else Value(other)
        out = Value(self.data * other.data, (self, other))
        def _backward():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = _backward
        return out

    def tanh(self):
        out = Value(math.tanh(self.data), (self,))
        def _backward():
            self.grad += (1 - out.data**2) * out.grad
        out._backward = _backward
        return out

    def backward(self):
        order, seen = [], set()
        def visit(v):                 # sort: inputs first, output last
            if v not in seen:
                seen.add(v)
                for child in v._prev:
                    visit(child)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            v._backward()

class Neuron:
    def __init__(self, n_in):
        self.w = [Value(random.uniform(-1, 1)) for _ in range(n_in)]
        self.b = Value(random.uniform(-1, 1))
    def __call__(self, x):
        return sum((w * xi for w, xi in zip(self.w, x)), self.b).tanh()
    def parameters(self):
        return self.w + [self.b]

class Layer:
    def __init__(self, n_in, n_out):
        self.neurons = [Neuron(n_in) for _ in range(n_out)]
    def __call__(self, x):
        out = [n(x) for n in self.neurons]
        return out[0] if len(out) == 1 else out
    def parameters(self):
        return [p for n in self.neurons for p in n.parameters()]

class MLP:
    def __init__(self, n_in, sizes):
        dims = [n_in] + sizes
        self.layers = [Layer(a, b) for a, b in zip(dims, dims[1:])]
    def __call__(self, x):
        for layer in self.layers:
            x = layer(x)
        return x
    def parameters(self):
        return [p for l in self.layers for p in l.parameters()]

xs = [[2.0, 3.0, -1.0], [3.0, -1.0, 0.5], [0.5, 1.0, 1.0], [1.0, 1.0, -1.0]]
ys = [1.0, -1.0, -1.0, 1.0]           # the answers we want
net = MLP(3, [4, 4, 1])
```

</div>

<div aria-hidden="true">
<svg width="0" height="0" style="position:absolute;width:0"><defs>
<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker>
<marker id="ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--bk)"/></marker>
<marker id="af" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--fw)"/></marker>
</defs></svg>
</div>

<script>
{
	const $ = (id) => document.getElementById(id);
	const show = (n, digits) => n.toFixed(digits).replace('-', '−');

	// Highlight the section being read, and keep its link visible when the bar scrolls sideways.
	const nav = $('sections');
	const links = [...nav.children];
	let current;
	const markSection = () => {
		const link = links.findLast((a) => $(a.hash.slice(1)).getBoundingClientRect().top < 100);
		if (link === current) return;
		current?.removeAttribute('aria-current');
		link?.setAttribute('aria-current', 'true');
		current = link;
		nav.scrollLeft = link ? link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2 : 0;
	};
	addEventListener('scroll', markSection, { passive: true });
	markSection();

	// The slider holds the slope itself (6x − 4), so the exact bottom, slope 0, is reachable.
	const slider = $('slope-x');
	const drawSlope = () => {
		const slope = Number(slider.value);
		const x = (slope + 4) / 6;
		const y = 3 * x * x - 4 * x + 5;
		const tilt = -0.075 * slope; // 40px per x, 3px per y
		const dx = 45 / Math.hypot(1, tilt);
		$('slope-point').setAttribute('transform', `translate(${180 + 40 * x} ${250 - 3 * y})`);
		$('slope-line').setAttribute('d', `M${-dx} ${-dx * tilt}L${dx} ${dx * tilt}`);
		const effect = slope === 0 ? 'A tiny nudge changes nothing: this is the bottom.' : `Move x up a little and the output goes ${slope > 0 ? 'up' : 'down'}.`;
		$('slope-out').innerHTML = `At x = ${show(x, 2)} the slope is <b class="f">${show(slope, 0)}</b>. ${effect}`;
		slider.setAttribute('aria-valuetext', `x ${show(x, 2)}, slope ${show(slope, 0)}`);
	};
	const svg = $('slope-svg');
	const drag = (e) => {
		const x = (new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x - 180) / 40;
		slider.value = Math.round(6 * x - 4);
		drawSlope();
	};
	svg.onpointerdown = (e) => {
		svg.setPointerCapture(e.pointerId);
		drag(e);
	};
	svg.onpointermove = (e) => svg.hasPointerCapture(e.pointerId) && drag(e);
	slider.oninput = drawSlope;
	drawSlope();

	// Loss is w², so its gradient is 2w.
	const rate = $('rate');
	let path;
	const drawRate = (message) => {
		const points = path.map((w) => [210 + 150 * w, 200 - 150 * w * w]);
		const [cx, cy] = points.at(-1);
		$('rate-trail').setAttribute('d', `M${points.join('L')}`);
		$('rate-ball').setAttribute('cx', cx);
		$('rate-ball').setAttribute('cy', cy);
		$('rate-out').textContent = `Step ${path.length - 1}, loss ${(path.at(-1) ** 2).toFixed(3)}. ${message}`;
	};
	const reset = () => {
		path = [-0.9];
		$('rate-step').disabled = false;
		drawRate('Press Step to move the ball.');
	};
	$('rate-step').onclick = () => {
		const before = path.at(-1);
		const w = before - Number(rate.value) * 2 * before;
		path.push(w);
		const gone = Math.abs(w) > 1.15;
		const done = w * w < 0.001;
		$('rate-step').disabled = gone || done;
		drawRate(
			gone ? 'Too big: the ball flew out and the loss explodes.'
			: done ? 'The ball reached the bottom.'
			: w * before < 0 ? 'It jumped over the bottom.'
			: 'It moved down.',
		);
	};
	$('rate-reset').onclick = reset;
	rate.oninput = () => ($('rate-value').textContent = Number(rate.value).toFixed(2));
	rate.oninput();
	reset();
}

document.getElementById('copy').onclick = async ({ target }) => {
	const code = (id) => document.querySelector(`#${id} pre`).textContent.trimEnd();
	try {
		await navigator.clipboard.writeText(`${code('full')}\n\n${code('loop')}\n\nprint(loss.data)\n`);
		target.textContent = 'Copied';
	} catch {
		target.textContent = 'Copy failed: select the code by hand';
	}
	setTimeout(() => (target.textContent = 'Copy all code'), 2500);
};
</script>

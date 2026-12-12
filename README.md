# Amer Karim · Periodic Trends and Ionisation

Successive ionisation energies and the jump that gives the group, the relative atomic mass from isotopes, and the effective nuclear charge. In Arabic.

**Live:** https://amerkarim09.github.io/Amer-Karim-Periodic-Trends-and-Ionisation/

## What it does

1. **Successive ionisation energies.** The ratio between each pair is printed and the biggest one is named: for sodium the first ratio is 9.198, so one electron came off the outer shell before the jump and the element is in group 1. Magnesium gives two.
2. **The relative atomic mass.** `Σ(mass × abundance)/100` with the abundance sum checked: chlorine at 35 and 37 with 75% and 25% gives 35.5.
3. **The effective nuclear charge.** `Z_eff = Z - S`, with the fraction of the nuclear charge an outer electron actually feels: sodium is 11 − 10 = 1.

Refused in Arabic: fewer than three ionisation energies, a non-positive energy, mismatched lists, fewer than two isotopes, abundances that do not sum to 100 (with the sum printed), a shielding larger than the nuclear charge, a proton count that is not a positive whole number, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Trends.successiveIonisation(energies).valenceElectrons  // 1 for sodium
Trends.relativeAtomicMass([35, 37], [75, 25]).relativeAtomicMass  // 35.5
Trends.effectiveCharge(11, 10).effective                // 1
```

## Tests

```bash
npm test
```

The 11 tests cover sodium's single valence electron, magnesium's two, the ratio count, chlorine's 35.5, a single isotope refused, three isotopes adding up, sodium's effective charge, a bigger nucleus pulling harder, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without dividing by a hundred itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim

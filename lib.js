(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Trends = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function positive(v, name) {
    num(v, name);
    if (v <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return v;
  }

  // successive ionisation energies: the biggest jump marks the electrons of the outer shell
  function successiveIonisation(energies) {
    if (!Array.isArray(energies) || energies.length < 3) {
      throw new Error('لازم تدخل ثلاثة طاقات تأين على الأقل');
    }
    var i, ratios = [];
    for (i = 0; i < energies.length; i++) positive(energies[i], 'الطاقة رقم ' + (i + 1));
    for (i = 0; i < energies.length - 1; i++) ratios.push(energies[i + 1] / energies[i]);
    var biggest = 0;
    for (i = 1; i < ratios.length; i++) if (ratios[i] > ratios[biggest]) biggest = i;
    return {
      ratios: ratios,
      biggestIndex: biggest,
      biggestRatio: ratios[biggest],
      valenceElectrons: biggest + 1,
      jumpBetween: [energies[biggest], energies[biggest + 1]],
      outerElectrons: energies.length - (biggest + 1)
    };
  }

  // the relative atomic mass from isotope masses and their abundances
  function relativeAtomicMass(masses, abundances) {
    if (!Array.isArray(masses) || !Array.isArray(abundances)) throw new Error('لازم تدخل الكتل والنسب');
    if (masses.length !== abundances.length) throw new Error('عدد الكتل لازم يساوي عدد النسب');
    if (masses.length < 2) throw new Error('لازم تدخل نظيرين على الأقل');
    var total = 0, sum = 0, i;
    for (i = 0; i < masses.length; i++) {
      positive(masses[i], 'كتلة النظير رقم ' + (i + 1));
      num(abundances[i], 'نسبة النظير رقم ' + (i + 1));
      if (abundances[i] < 0) throw new Error('النسبة لازم تكون موجبة أو صفر');
      sum += abundances[i];
      total += masses[i] * abundances[i];
    }
    if (Math.abs(sum - 100) > 1e-9) {
      throw new Error('مجموع النسب لازم يساوي 100، ومجموعه الحالي ' + Number(sum.toPrecision(6)));
    }
    return { relativeAtomicMass: total / 100, abundanceSum: sum, isotopes: masses.length };
  }

  // the charge an outer electron feels: the nuclear charge less the shielding
  function effectiveCharge(protons, shielding) {
    num(protons, 'عدد البروتونات');
    num(shielding, 'الحجب');
    if (protons < 1 || !Number.isInteger(protons)) throw new Error('عدد البروتونات لازم يكون عدد صحيح أكبر من صفر');
    if (shielding < 0) throw new Error('الحجب لازم يكون موجب أو صفر');
    if (shielding >= protons) throw new Error('الحجب لازم يكون أقل من عدد البروتونات');
    var zeff = protons - shielding;
    return { effective: zeff, protons: protons, shielding: shielding, fraction: zeff / protons };
  }

  return {
    successiveIonisation: successiveIonisation,
    relativeAtomicMass: relativeAtomicMass,
    effectiveCharge: effectiveCharge
  };
}));

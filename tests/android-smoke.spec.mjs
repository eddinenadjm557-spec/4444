// Android smoke-test contract for SOVARION.
// Run this in a browser test harness after the game scripts have loaded.
// The current repository exposes window.SOVARION and window.SOVARION_MAP_CAMERA;
// this suite deliberately reports missing engine capabilities instead of
// pretending that an unimplemented API has passed.

function assert(condition, message, failures) {
  if (!condition) failures.push(message);
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

export async function runAndroidSmokeSuite(gameApi, options = {}) {
  const failures = [];
  const unsupported = [];
  const camera = options.camera ?? globalThis.window?.SOVARION_MAP_CAMERA ?? null;

  if (!gameApi || typeof gameApi !== "object") {
    throw new Error("واجهة اللعبة الفعلية غير متاحة؛ مرّر window.SOVARION إلى الاختبار.");
  }

  // 1. State and numeric invariants.
  let state = null;
  if (typeof gameApi.getState === "function") {
    state = gameApi.getState();
  } else if (gameApi.state && typeof gameApi.state === "object") {
    state = gameApi.state;
  } else {
    unsupported.push("getState/state: المحرك الحالي لا يصدّر لقطة حالة موحدة.");
  }

  if (state) {
    assert(typeof state === "object", "حالة اللعبة ليست كائناً صالحاً.", failures);
    for (const key of [
      "treasury",
      "production_points",
      "public_stability",
      "security_index",
      "intelligence_level"
    ]) {
      if (key in state) {
        assert(isFiniteNumber(state[key]), key + " يجب أن تكون قيمة رقمية منتهية.", failures);
        assert(state[key] >= 0, key + " لا يجوز أن تكون سالبة.", failures);
      }
    }
  } else if (typeof gameApi.getBudget === "function") {
    const budget = gameApi.getBudget();
    assert(isFiniteNumber(budget), "getBudget() أعادت قيمة غير صالحة.", failures);
    assert(budget >= 0, "الميزانية لا يجوز أن تكون سالبة.", failures);
  } else {
    failures.push("تعذرت قراءة حالة اللعبة أو مؤشر الميزانية.");
  }

  // 2. Camera API: current SOVARION exposes zoomIn/zoomOut/reset/getScale.
  if (!camera) {
    unsupported.push("SOVARION_MAP_CAMERA: واجهة الكاميرا غير متاحة وقت الاختبار.");
  } else {
    for (const method of ["zoomIn", "zoomOut", "reset", "getScale"]) {
      assert(typeof camera[method] === "function", "دالة الكاميرا مفقودة: " + method, failures);
    }
    if (typeof camera.getScale === "function") {
      const scale = camera.getScale();
      assert(isFiniteNumber(scale), "قيمة تكبير الكاميرا غير منتهية.", failures);
      assert(scale >= 1 && scale <= 8, "تكبير الكاميرا خارج الحدود الآمنة [1, 8].", failures);
    }
    if (typeof camera.setCamera !== "function") {
      unsupported.push("setCamera: الكاميرا الحالية لا تصدّر setCamera؛ المتاح هو zoomIn/zoomOut/reset.");
    }
  }

  // 3. Verify the current public API without permanently changing the budget.
  if (typeof gameApi.getBudget === "function") {
    const before = gameApi.getBudget();
    if (isFiniteNumber(before) && before >= 0 &&
        typeof gameApi.charge === "function" &&
        typeof gameApi.credit === "function") {
      const probe = Math.min(0.01, before);
      if (probe > 0) {
        const charged = gameApi.charge(probe);
        const credited = charged && gameApi.credit(probe);
        const after = gameApi.getBudget();
        assert(charged === true && credited === true, "اختبار charge/credit فشل.", failures);
        assert(isFiniteNumber(after) && Math.abs(after - before) < 1e-8,
          "لم تعد الميزانية إلى قيمتها الأصلية بعد اختبار charge/credit.", failures);
      } else {
        unsupported.push("اختبار charge/credit: الميزانية صفر؛ لم تُنفّذ عملية التعديل.");
      }
    } else {
      unsupported.push("اختبار charge/credit: الدوال المطلوبة غير متاحة.");
    }
  }

  // 4. News, sound queue, and persistence capabilities.
  if (typeof gameApi.consumeSounds === "function") {
    const firstBatch = gameApi.consumeSounds();
    const secondBatch = gameApi.consumeSounds();
    assert(Array.isArray(firstBatch), "consumeSounds() يجب أن تعيد مصفوفة.", failures);
    assert(Array.isArray(secondBatch), "الاستدعاء الثاني لـ consumeSounds() يجب أن يعيد مصفوفة.", failures);
    if (Array.isArray(secondBatch)) {
      assert(secondBatch.length === 0, "طابور الأصوات لم يُفرّغ بعد الاستهلاك.", failures);
    }
  } else {
    unsupported.push("consumeSounds: لا توجد واجهة عامة لطابور الأصوات في المحرك الحالي.");
  }

  if (typeof gameApi.getSnapshot !== "function" && typeof gameApi.get_ui_snapshot !== "function") {
    unsupported.push("لقطة الواجهة: لا توجد getSnapshot/get_ui_snapshot عامة.");
  }
  if (typeof gameApi.save === "function" && typeof gameApi.load === "function") {
    // Persistence round-trip should be exercised by the platform integration test,
    // because invoking load/save may overwrite a user's local save.
  } else {
    unsupported.push("حفظ/استعادة: لا توجد واجهتا save/load عامتان قابلتان للاختبار بأمان.");
  }

  const result = {
    ok: failures.length === 0 && unsupported.length === 0,
    failures,
    unsupported,
    turn: state?.turn ?? null
  };

  if (failures.length) {
    throw new Error("فشل Android smoke suite: " + failures.join(" | "));
  }

  return result;
}

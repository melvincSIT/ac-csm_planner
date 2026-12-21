let data, plan, intakeKey, startYear, programId;
    let creditsWereComplete = false;
    let catalogView = 'available';
    let programSelectEl = null;
    let monthWheelApi = null;
    let yearWheelApi = null;

    const INTAKE_ORDER = ['sep', 'jan', 'may'];
    const INTAKE_LABELS = { sep: 'September', jan: 'January', may: 'May' };
    const PROGRAM_KEY = 'csm-planner-program';
    let showAdvancedRowsPref = false;

    function getYearOptions() {
      const years = [];
      const minYear = CSMPlanner.getMinCohortYear ? CSMPlanner.getMinCohortYear() : 2023;
      const endYear = new Date().getFullYear() + 4;
      for (let y = minYear; y <= endYear; y++) years.push(y);
      return years;
    }

    function defaultStartYear() {
      if (CSMPlanner.getDefaultCohortYear) return CSMPlanner.getDefaultCohortYear();
      return 2026;
    }

    function defaultIntake() {
      if (CSMPlanner.getDefaultIntakeKey) return CSMPlanner.getDefaultIntakeKey();
      return INTAKE_ORDER.find((k) => data?.intakes?.[k]) || 'sep';
    }

    function pulseWheelSegment(el, direction) {
      if (!el) return;
      el.classList.remove('wheel-anim-up', 'wheel-anim-down');
      void el.offsetWidth;
      el.classList.add(direction > 0 ? 'wheel-anim-down' : 'wheel-anim-up');
    }

    function setIntakeMonth(nextKey, animDir) {
      if (!INTAKE_ORDER.includes(nextKey) || nextKey === intakeKey) return;
      intakeKey = nextKey;
      plan = CSMPlanner.emptyPlan();
      creditsWereComplete = false;
      if (monthWheelApi) monthWheelApi.setValue(nextKey);
      render();
      if (animDir) pulseWheelSegment(document.getElementById('cohortDisplayMonth'), animDir);
    }

    function setStartYear(nextYear, animDir) {
      const y = parseInt(nextYear, 10);
      if (!getYearOptions().includes(y) || y === startYear) return;
      startYear = y;
      if (yearWheelApi) yearWheelApi.setValue(String(y));
      render();
      if (animDir) pulseWheelSegment(document.getElementById('cohortDisplayYear'), animDir);
    }

    function cycleIntakeMonth(direction) {
      const idx = INTAKE_ORDER.indexOf(intakeKey);
      let next = idx + direction;
      if (next < 0) next = INTAKE_ORDER.length - 1;
      if (next >= INTAKE_ORDER.length) next = 0;
      setIntakeMonth(INTAKE_ORDER[next], direction);
    }

    function cycleStartYear(direction) {
      const years = getYearOptions();
      const idx = years.indexOf(startYear);
      let next = idx + direction;
      if (next < 0) next = 0;
      if (next >= years.length) next = years.length - 1;
      setStartYear(years[next], direction);
    }

    function buildWheelPicker(container, items, initialValue, onSelect, opts = {}) {
      container.innerHTML = '';
      container.classList.add('wheel-picker');
      const list = document.createElement('div');
      list.className = 'wheel-list';
      list.setAttribute('role', 'listbox');

      const itemHeight = opts.itemHeight || null;

      const topPad = document.createElement('div');
      topPad.className = 'wheel-pad';
      list.appendChild(topPad);

      const itemEls = [];
      items.forEach((item) => {
        const el = document.createElement('div');
        el.className = 'wheel-item';
        el.dataset.value = String(item.value);
        el.textContent = item.label;
        el.setAttribute('role', 'option');
        if (itemHeight) el.style.height = itemHeight;
        list.appendChild(el);
        itemEls.push(el);
      });

      const bottomPad = document.createElement('div');
      bottomPad.className = 'wheel-pad';
      list.appendChild(bottomPad);
      container.appendChild(list);

      if (itemHeight) {
        topPad.style.height = `calc((100% - ${itemHeight}) / 2)`;
        bottomPad.style.height = `calc((100% - ${itemHeight}) / 2)`;
      }

      let scrollTimer = null;
      let selecting = false;
      let ready = false;
      let currentValue = String(initialValue);

      function scrollToValue(value, smooth) {
        const el = itemEls.find((node) => node.dataset.value === String(value));
        if (!el) return;
        const offset = el.offsetTop - (list.clientHeight - el.offsetHeight) / 2;
        list.scrollTo({ top: Math.max(0, offset), behavior: smooth ? 'smooth' : 'auto' });
      }

      function nearestValue() {
        const center = list.scrollTop + list.clientHeight / 2;
        let best = null;
        let bestDist = Infinity;
        itemEls.forEach((el) => {
          const elCenter = el.offsetTop + el.offsetHeight / 2;
          const dist = Math.abs(elCenter - center);
          if (dist < bestDist) {
            bestDist = dist;
            best = el.dataset.value;
          }
        });
        return best;
      }

      function markActive(value) {
        itemEls.forEach((el) => {
          el.classList.toggle('wheel-item-active', el.dataset.value === String(value));
        });
      }

      function applySelection(value) {
        if (value == null) return;
        markActive(value);
        if (String(value) === currentValue) return;
        currentValue = String(value);
        onSelect(value);
      }

      function snapSelect() {
        if (!ready) return;
        const val = nearestValue();
        selecting = true;
        scrollToValue(val, true);
        applySelection(val);
        setTimeout(() => { selecting = false; }, 120);
      }

      list.addEventListener('scroll', () => {
        if (!ready || selecting) return;
        const val = nearestValue();
        markActive(val);
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(snapSelect, 90);
      });

      list.addEventListener('wheel', (e) => {
        e.preventDefault();
        list.scrollTop += e.deltaY;
      }, { passive: false });

      itemEls.forEach((el) => {
        el.addEventListener('click', () => {
          selecting = true;
          scrollToValue(el.dataset.value, true);
          applySelection(el.dataset.value);
          setTimeout(() => { selecting = false; }, 120);
        });
      });

      markActive(initialValue);
      requestAnimationFrame(() => {
        scrollToValue(initialValue, false);
        markActive(initialValue);
        requestAnimationFrame(() => {
          scrollToValue(initialValue, false);
          markActive(initialValue);
          ready = true;
        });
      });

      return {
        setValue(value) {
          selecting = true;
          currentValue = String(value);
          scrollToValue(value, false);
          markActive(value);
          setTimeout(() => { selecting = false; }, 50);
        },
      };
    }

    function initCohortWheels() {
      const monthItems = INTAKE_ORDER.map((key) => ({
        value: key,
        label: INTAKE_LABELS[key] || data.intakes[key].label,
      }));
      const yearItems = getYearOptions().map((y) => ({ value: String(y), label: String(y) }));

      monthWheelApi = buildWheelPicker(
        document.getElementById('monthWheel'),
        monthItems,
        intakeKey,
        (value) => setIntakeMonth(value, 0)
      );
      yearWheelApi = buildWheelPicker(
        document.getElementById('yearWheel'),
        yearItems,
        String(startYear),
        (value) => setStartYear(value, 0)
      );
    }

    function syncCohortWheels() {
      if (monthWheelApi) monthWheelApi.setValue(intakeKey);
      if (yearWheelApi) yearWheelApi.setValue(String(startYear));
    }

    function populateYearOptions() {
      startYear = defaultStartYear();
    }

    function ensurePlanShape() {
      if (!plan.leave) {
        plan.leave = new Array(data.maxTotalTrimesters).fill(false);
      }
      if (!plan.reattempt) {
        plan.reattempt = new Array(data.maxTotalTrimesters).fill(false);
      }
      if (!plan.remodule) {
        plan.remodule = new Array(data.maxTotalTrimesters).fill(false);
      }
      while (plan.mc.length < data.maxTotalTrimesters) {
        plan.mc.push(CSMPlanner.EMPTY);
      }
      while (plan.leave.length < data.maxTotalTrimesters) {
        plan.leave.push(false);
      }
      while (plan.reattempt.length < data.maxTotalTrimesters) {
        plan.reattempt.push(false);
      }
      while (plan.remodule.length < data.maxTotalTrimesters) {
        plan.remodule.push(false);
      }
      if (!plan.rplCredits) {
        plan.rplCredits = new Array(data.maxTotalTrimesters).fill(0);
      }
      if (!plan.rplMc) {
        plan.rplMc = new Array(data.maxTotalTrimesters).fill(null);
      }
      while (plan.rplCredits.length < data.maxTotalTrimesters) {
        plan.rplCredits.push(0);
      }
      while (plan.rplMc.length < data.maxTotalTrimesters) {
        plan.rplMc.push(null);
      }
      if (!plan.reattemptMc) {
        plan.reattemptMc = new Array(data.maxTotalTrimesters).fill(CSMPlanner.EMPTY);
      }
      if (!plan.remoduleMc) {
        plan.remoduleMc = new Array(data.maxTotalTrimesters).fill(CSMPlanner.EMPTY);
      }
      if (!plan.rplWfe) {
        plan.rplWfe = new Array(data.maxTotalTrimesters).fill(0);
      }
      while (plan.reattemptMc.length < data.maxTotalTrimesters) {
        plan.reattemptMc.push(CSMPlanner.EMPTY);
      }
      while (plan.remoduleMc.length < data.maxTotalTrimesters) {
        plan.remoduleMc.push(CSMPlanner.EMPTY);
      }
      while (plan.rplWfe.length < data.maxTotalTrimesters) {
        plan.rplWfe.push(0);
      }
      if (!plan.rplSelections) {
        plan.rplSelections = new Array(data.maxTotalTrimesters).fill(null).map(() => []);
      }
      while (plan.rplSelections.length < data.maxTotalTrimesters) {
        plan.rplSelections.push([]);
      }
      if (plan.capstoneAt === undefined) plan.capstoneAt = null;
      if (!plan.mcFail) plan.mcFail = new Array(data.maxTotalTrimesters).fill(false);
      if (!plan.reattemptFail) plan.reattemptFail = new Array(data.maxTotalTrimesters).fill(false);
      if (!plan.remoduleFail) plan.remoduleFail = new Array(data.maxTotalTrimesters).fill(false);
      while (plan.mcFail.length < data.maxTotalTrimesters) plan.mcFail.push(false);
      while (plan.reattemptFail.length < data.maxTotalTrimesters) plan.reattemptFail.push(false);
      while (plan.remoduleFail.length < data.maxTotalTrimesters) plan.remoduleFail.push(false);
      if (CSMPlanner.migrateRplShape) CSMPlanner.migrateRplShape(plan);
    }

    function applyAutoExtension() {
      const sel = document.getElementById('programmeDuration');
      if (!sel) return;
      const needed = CSMPlanner.suggestedExtensionTrimesters(plan, intakeKey);
      const current = parseInt(sel.value, 10);
      if (needed > current) {
        sel.value = String(needed);
      }
    }

    function timelineRowLabel(label, hint) {
      const main = escapeHtml(CSMPlanner.rowLabelText(label));
      if (!hint) return `<span class="row-label-text">${main}</span>`;
      return `<span class="row-label-text">${main}</span><span class="row-label-hint">${escapeHtml(hint)}</span>`;
    }

    function clearTrimesterModes(idx, keep) {
      if (keep !== 'leave') plan.leave[idx] = false;
      if (keep !== 'reattempt') plan.reattempt[idx] = false;
      if (keep !== 'remodule') plan.remodule[idx] = false;
    }

    function clearTrimesterAssignments(trimester) {
      const idx = trimester - 1;
      plan.mc[idx] = CSMPlanner.EMPTY;
      if (plan.reattemptMc) plan.reattemptMc[idx] = CSMPlanner.EMPTY;
      if (plan.remoduleMc) plan.remoduleMc[idx] = CSMPlanner.EMPTY;
      if (plan.mcFail) plan.mcFail[idx] = false;
      if (plan.reattemptFail) plan.reattemptFail[idx] = false;
      if (plan.remoduleFail) plan.remoduleFail[idx] = false;
      if (plan.careerCatalystAt === trimester) plan.careerCatalystAt = null;
      if (plan.riweAt != null && CSMPlanner.isRiweActiveTrimester(plan, intakeKey, trimester)) {
        plan.riweAt = null;
      }
      if (plan.rplCredits && plan.rplCredits[idx]) {
        plan.rplCredits[idx] = 0;
        plan.rplMc[idx] = null;
      }
      if (plan.rplSelections) plan.rplSelections[idx] = [];
      if (plan.rplWfe) plan.rplWfe[idx] = 0;
    }

    function maxTrimestersVisible() {
      const ext = parseInt(document.getElementById('programmeDuration').value, 10);
      return data.maxCoreTrimesters + ext;
    }

    function formatTotalDuration(extensionTrimesters) {
      const totalTri = data.maxCoreTrimesters + extensionTrimesters;
      const maxExt = data.maxTotalTrimesters - data.maxCoreTrimesters;
      if (extensionTrimesters >= maxExt && data.maxCandidatureDuration) {
        return `${totalTri} trimesters · ${data.maxCandidatureDuration}`;
      }
      const totalMonths = totalTri * 4;
      const years = Math.floor(totalMonths / 12);
      const months = totalMonths % 12;
      const parts = [];
      if (years > 0) parts.push(`${years} year${years === 1 ? '' : 's'}`);
      if (months > 0) parts.push(`${months} month${months === 1 ? '' : 's'}`);
      return `${totalTri} trimesters · ${parts.join(' ')}`;
    }

    function populateProgrammeDuration() {
      const sel = document.getElementById('programmeDuration');
      sel.innerHTML = '';
      const maxExt = data.maxTotalTrimesters - data.maxCoreTrimesters;
      for (let n = 0; n <= maxExt; n++) {
        const o = document.createElement('option');
        o.value = String(n);
        o.textContent = formatTotalDuration(n);
        sel.appendChild(o);
      }
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function getPageStyles() {
      return Array.from(document.querySelectorAll('style'))
        .map((s) => s.textContent)
        .join('\n');
    }

    function exportStyleOverrides() {
      return `
        @page { size: A3 landscape; margin: 6mm; }
        html, body {
          margin: 0;
          padding: 0;
          background: #fff;
          scroll-snap-type: none;
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .export-doc {
          padding: 10px 12px 14px;
          max-width: none;
        }
        .export-meta {
          margin-bottom: 10px;
          padding-bottom: 8px;
          border-bottom: 1px solid #cfd6df;
        }
        .export-meta h1 {
          margin: 0 0 6px;
          font-size: 1.15rem;
          font-weight: 700;
          color: #1a2332;
        }
        .export-meta-grid {
          display: flex;
          flex-wrap: wrap;
          gap: 0.35rem 1.5rem;
          font-size: 0.82rem;
          color: #5c6b7a;
        }
        .export-meta-grid strong { color: #1a2332; }
        .export-meta-status { font-weight: 600; }
        .export-meta-status.ready { color: #0d7a4e; }
        .export-meta-status.pending { color: #9a6700; }
        .timeline-wrap,
        .catalog,
        .issues {
          overflow: visible !important;
          box-shadow: none;
          margin-bottom: 10px;
          page-break-inside: avoid;
        }
        .timeline-wrap { padding: 0.75rem 0.85rem; }
        .timeline-title { margin-top: 0; }
        table.timeline {
          min-width: 100%;
          width: max-content;
          font-size: 0.68rem;
        }
        .timeline th.corner,
        .timeline td.row-label {
          position: static !important;
        }
        .timeline th.ay-header.fade-start,
        .timeline th.ay-header.fade-end,
        .timeline th.col-fade-start,
        .timeline th.col-fade-end {
          mask-image: none !important;
          -webkit-mask-image: none !important;
        }
        .timeline th.col-fade-start::before,
        .timeline th.col-fade-end::after,
        .timeline td.col-fade-start::before,
        .timeline td.col-fade-end::after {
          display: none !important;
        }
        .tile.option,
        .toolbar-btn { display: none !important; }
        .tile, .stat-badge, .catalog-card, .timeline th.ay-header,
        .timeline td.col-tint, .month-tab, .break-month-tab {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
        .catalog-matrix { gap: 0.5rem 0.65rem; }
        .catalog-card { page-break-inside: avoid; }
      `;
    }

    function buildExportMetaHtml() {
      const analysis = CSMPlanner.analyze(plan, intakeKey);
      const cohort = CSMPlanner.cohortLabel(intakeKey, startYear);
      const durationSel = document.getElementById('programmeDuration');
      const duration = durationSel.options[durationSel.selectedIndex].textContent;
      const statusClass = analysis.ready ? 'ready' : 'pending';
      const statusText = analysis.ready
        ? 'Meets graduation requirements'
        : 'Incomplete or has validation issues';
      return `
        <div class="export-meta">
          <h1>${escapeHtml(data.degreeTitle || data.title || 'CSM Candidature Plan')}</h1>
          <div class="export-meta-grid">
            <span><strong>Programme:</strong> ${escapeHtml(data.degreeTitle || data.title)}</span>
            <span><strong>Cohort:</strong> ${escapeHtml(cohort)}</span>
            <span><strong>Duration:</strong> ${escapeHtml(duration)}</span>
            <span><strong>Credits:</strong> ${escapeHtml(analysis.breakdown.total)} / ${escapeHtml(data.totalCredits)}</span>
            <span class="export-meta-status ${statusClass}">${escapeHtml(statusText)}</span>
          </div>
        </div>`;
    }

    function cloneExportContent() {
      const container = document.createElement('div');
      container.className = 'export-doc';
      container.innerHTML = buildExportMetaHtml();

      const timelineWrap = document.createElement('div');
      timelineWrap.className = 'timeline-wrap';
      document.querySelectorAll('.timeline-wrap').forEach((part) => {
        const clone = part.cloneNode(true);
        clone.querySelectorAll('.toolbar-btn').forEach((el) => el.remove());
        clone.querySelectorAll('.tile.option').forEach((el) => el.remove());
        timelineWrap.appendChild(clone);
      });
      container.appendChild(timelineWrap);

      const issues = document.querySelector('.issues').cloneNode(true);
      container.appendChild(issues);

      return container.outerHTML;
    }

    function buildExportHtml() {
      return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
  <title>${escapeHtml(data.degreeTitle || 'CSM Candidature Plan')}</title>
  <style>
${getPageStyles()}
${exportStyleOverrides()}
  </style>
</head>
<body>
${cloneExportContent()}
</body>
</html>`;
    }

    function exportFilename() {
      return `csm-plan-${startYear}-${intakeKey}.html`;
    }

    function downloadExportHtml() {
      const html = buildExportHtml();
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = exportFilename();
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      return a.download;
    }

    function openExportWindow(triggerPrint) {
      const html = buildExportHtml();
      const w = window.open('', '_blank');
      if (!w) {
        alert('Please allow pop-ups to export your plan.');
        return null;
      }
      w.document.open();
      w.document.write(html);
      w.document.close();
      if (triggerPrint) {
        const printWhenReady = () => {
          w.focus();
          w.print();
        };
        if (w.document.readyState === 'complete') {
          setTimeout(printWhenReady, 300);
        } else {
          w.addEventListener('load', () => setTimeout(printWhenReady, 300));
        }
      }
      return w;
    }

    function buildPlanSummary() {
      const analysis = CSMPlanner.analyze(plan, intakeKey);
      const bd = analysis.breakdown;
      const cohort = CSMPlanner.cohortLabel(intakeKey, startYear);
      const ext = parseInt(document.getElementById('programmeDuration').value, 10);
      const maxT = maxTrimestersVisible();
      const lines = [
        'CSM Candidature Plan',
        cohort,
        `Duration: ${formatTotalDuration(ext)}`,
        `Credits: ${bd.total}/${data.totalCredits}`,
        '',
      ];
      for (let t = 1; t <= maxT; t++) {
        const parts = [];
        const mc = plan.mc[t - 1];
        if (mc) {
          const info = CSMPlanner.selectionLabel(mc);
          parts.push(info.name);
        }
        const ra = plan.reattemptMc && plan.reattemptMc[t - 1];
        if (ra && plan.reattempt && plan.reattempt[t - 1]) {
          parts.push(`Reattempt: ${CSMPlanner.selectionLabel(ra)?.name || ra}`);
        }
        const rm = plan.remoduleMc && plan.remoduleMc[t - 1];
        if (rm && plan.remodule && plan.remodule[t - 1]) {
          parts.push(`Remodule: ${CSMPlanner.selectionLabel(rm)?.name || rm}`);
        }
        if (plan.careerCatalystAt === t && CSMPlanner.hasFeature('wfeCc')) {
          parts.push(CSMPlanner.componentName('wfe_cc'));
        }
        if (
          CSMPlanner.hasFeature('riwe') &&
          CSMPlanner.isRiweActiveTrimester(plan, intakeKey, t)
        ) {
          parts.push(CSMPlanner.componentName('riwe'));
        }
        if (plan.capstone && CSMPlanner.capstoneTrimestersFor(plan, intakeKey, maxT).includes(t)) {
          parts.push(CSMPlanner.componentName('capstone'));
        }
        const rplCr = CSMPlanner.rplCreditsAt(plan, t);
        if (rplCr > 0) {
          const rplId = CSMPlanner.rplMcAt(plan, t);
          const rplLabel = rplId
            ? `RPL ${CSMPlanner.selectionLabel(rplId)?.name || 'MC'} (${rplCr} cr)`
            : `RPL (${rplCr} cr)`;
          parts.push(rplLabel);
        }
        if (CSMPlanner.isOnLeave(plan, t)) parts.push('Leave');
        if (parts.length) {
          lines.push(`${CSMPlanner.trimesterLabel(intakeKey, t, startYear)}: ${parts.join(', ')}`);
        }
      }
      if (analysis.issues.length) {
        lines.push('', 'Validation:');
        analysis.issues.forEach((i) => lines.push(`- ${i.msg}`));
      }
      return lines.join('\n');
    }

    let pendingLandscapeExport = null;

    function showLandscapePrintHint(mode) {
      pendingLandscapeExport = mode;
      const dlg = document.getElementById('printHelpDialog');
      document.getElementById('printHelpPdfHint').hidden = mode !== 'pdf';
      dlg.showModal();
    }

    function runPendingLandscapeExport() {
      const mode = pendingLandscapeExport;
      pendingLandscapeExport = null;
      if (mode === 'print') {
        openExportWindow(true);
      } else if (mode === 'pdf') {
        downloadExportHtml();
        openExportWindow(true);
      }
    }

    function exportPrint() {
      showLandscapePrintHint('print');
    }

    function exportPdf() {
      showLandscapePrintHint('pdf');
    }

    function exportEmail() {
      const filename = downloadExportHtml();
      const analysis = CSMPlanner.analyze(plan, intakeKey);
      const cohort = CSMPlanner.cohortLabel(intakeKey, startYear);
      const subject = encodeURIComponent(`CSM Candidature Plan — ${data.degreeTitle || data.title}`);
      const body = encodeURIComponent(
        'CSM Candidature Plan\n\n' +
          `Cohort: ${cohort}\n` +
          `Credits: ${analysis.breakdown.total}/${data.totalCredits}\n` +
          `Status: ${analysis.ready ? 'Ready for graduation' : 'See validation notes in export'}\n\n` +
          `A graphical copy of your plan has been downloaded as "${filename}". ` +
          'Please attach that file to this email.\n\n' +
          'To save as PDF: open the attachment in your browser and choose Print → Save as PDF (landscape).'
      );
      window.location.href = `mailto:?subject=${subject}&body=${body}`;
    }

    function updateCohortBtn(monthAnim, yearAnim) {
      const cohort = CSMPlanner.cohortParts(intakeKey, startYear);
      const monthEl = document.getElementById('cohortDisplayMonth');
      const yearEl = document.getElementById('cohortDisplayYear');
      monthEl.textContent = cohort.month;
      yearEl.textContent = cohort.year;
      if (monthAnim) pulseWheelSegment(monthEl, monthAnim);
      if (yearAnim) pulseWheelSegment(yearEl, yearAnim);
    }

    function toggleLeave(trimester) {
      const idx = trimester - 1;
      const next = !plan.leave[idx];
      if (next) {
        plan.leave[idx] = true;
        plan.reattempt[idx] = false;
        plan.remodule[idx] = false;
        clearTrimesterAssignments(trimester);
      } else {
        plan.leave[idx] = false;
      }
      render();
    }

    function appendCourseOptionTiles(grid, courses, extraClass, titlePrefix, onPick) {
      courses.forEach((c) => {
        const tile = makeTile(c.name, c.category, false);
        tile.classList.add('option', 'tile-compact');
        if (extraClass) tile.classList.add(extraClass);
        tile.title = `${titlePrefix}: ${c.name}`;
        tile.addEventListener('click', () => onPick(c.id));
        grid.appendChild(tile);
      });
    }

    function toggleReattempt(trimester) {
      const idx = trimester - 1;
      if (CSMPlanner.isOnLeave(plan, trimester)) return;
      plan.reattempt[idx] = !plan.reattempt[idx];
      if (plan.reattempt[idx]) {
        if (plan.remodule) plan.remodule[idx] = false;
        if (plan.remoduleMc) plan.remoduleMc[idx] = CSMPlanner.EMPTY;
        if (plan.remoduleFail) plan.remoduleFail[idx] = false;
        CSMPlanner.ensureReattemptCourse(plan, trimester, intakeKey);
      } else if (plan.reattemptMc) {
        plan.reattemptMc[idx] = CSMPlanner.EMPTY;
        if (plan.reattemptFail) plan.reattemptFail[idx] = false;
      }
      render();
    }

    function toggleRemodule(trimester) {
      const idx = trimester - 1;
      if (CSMPlanner.isOnLeave(plan, trimester)) return;
      const next = !plan.remodule[idx];
      plan.remodule[idx] = next;
      if (!next && plan.remoduleMc) {
        plan.remoduleMc[idx] = CSMPlanner.EMPTY;
        if (plan.remoduleFail) plan.remoduleFail[idx] = false;
      }
      render();
    }

    const THEME_KEY = 'csm-planner-theme';
    const FULLSCREEN_KEY = 'csm-planner-fullscreen';

    function isFullscreenLayout() {
      return document.documentElement.getAttribute('data-fullscreen') === 'true';
    }

    function updateFullscreenBtn() {
      const btn = document.getElementById('fullscreenBtn');
      if (!btn) return;
      const label = btn.querySelector('.fullscreen-label');
      const on = isFullscreenLayout();
      const text = on ? 'Exit full screen' : 'Full screen';
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.title = text;
      btn.setAttribute('aria-label', text);
      if (label) label.textContent = text;
    }

    function setFullscreenLayout(on, persist) {
      document.documentElement.setAttribute('data-fullscreen', on ? 'true' : 'false');
      if (persist) {
        if (on) localStorage.setItem(FULLSCREEN_KEY, 'true');
        else localStorage.removeItem(FULLSCREEN_KEY);
      }
      updateFullscreenBtn();
    }

    async function enterFullscreen() {
      setFullscreenLayout(true, true);
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } catch (_) {
        /* enlarged layout still applies without browser fullscreen */
      }
    }

    async function exitFullscreen() {
      setFullscreenLayout(false, true);
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch (_) {}
    }

    async function toggleFullscreen() {
      if (isFullscreenLayout()) await exitFullscreen();
      else await enterFullscreen();
    }

    function initProgramHeader() {
      programSelectEl = document.getElementById('programSelect');
      if (!programSelectEl) return;
      const programs = CSMPlanner.listPrograms();
      programSelectEl.innerHTML = programs
        .map(
          (p) =>
            `<option value="${escapeHtml(p.id)}"${p.id === programId ? ' selected' : ''}>${escapeHtml(p.degreeTitle)}</option>`
        )
        .join('');
      programSelectEl.value = programId;
      if (!programSelectEl.dataset.wired) {
        programSelectEl.dataset.wired = '1';
        programSelectEl.addEventListener('change', () => setProgram(programSelectEl.value));
      }
    }

    function updateTimelineScrollHints() {
      const shell = document.getElementById('timelineTableScroll');
      const hints = document.getElementById('timelineScrollHints');
      if (!shell || !hints) return;

      const maxT = maxTrimestersVisible();
      if (maxT <= 9) {
        hints.hidden = true;
        return;
      }

      const overflow = shell.scrollWidth > shell.clientWidth + 2;
      hints.hidden = !overflow;
      if (!overflow) return;

      const left = hints.querySelector('.timeline-scroll-hint.left');
      const right = hints.querySelector('.timeline-scroll-hint.right');
      if (left) left.classList.toggle('is-hidden', shell.scrollLeft <= 2);
      if (right) right.classList.toggle('is-hidden', shell.scrollLeft + shell.clientWidth >= shell.scrollWidth - 2);
    }

    function setProgram(nextId, opts = {}) {
      if (!nextId || nextId === programId) return;
      if (!CSMPlanner.getRegistry()?.programs[nextId]) return;
      programId = nextId;
      localStorage.setItem(PROGRAM_KEY, programId);
      CSMPlanner.applyProgram(programId);
      data = CSMPlanner.getData();
      plan = CSMPlanner.emptyPlan();
      creditsWereComplete = false;
      catalogView = 'available';
      intakeKey = defaultIntake();
      populateProgrammeDuration();
      const durationSel = document.getElementById('programmeDuration');
      if (durationSel) durationSel.value = '0';
      populateYearOptions();
      initCohortWheels();
      if (programSelectEl) programSelectEl.value = programId;
      initProgramHeader();
      updateProgramCopy();
      render();
    }

    function updateProgramBanner() {
      const banner = document.getElementById('headerBanner');
      if (!banner) return;
      const src = data?.bannerImage || '';
      const position = data?.bannerPosition || 'center';
      if (!src) {
        banner.style.backgroundImage = '';
        return;
      }
      banner.style.backgroundImage = `url('${src}')`;
      banner.style.backgroundPosition = position;
    }

    function updateProgramCopy() {
      document.title = `CSM Candidature Planner | ${data.degreeTitle || data.title || 'SIT'}`;
      updateProgramBanner();
      const lead = document.getElementById('timelineLead');
      if (lead && data.timelineLead) lead.textContent = data.timelineLead;
      const intro = document.getElementById('planHelpIntro');
      const list = document.getElementById('planHelpList');
      if (!data.planHelp || !list) return;
      if (intro) intro.textContent = data.planHelp[0] || '';
      list.innerHTML = data.planHelp.slice(1).map((line) => {
        const sep = line.indexOf(' — ');
        if (sep > 0) {
          return `<li><strong>${escapeHtml(line.slice(0, sep))}</strong> — ${escapeHtml(line.slice(sep + 3))}</li>`;
        }
        return `<li>${escapeHtml(line)}</li>`;
      }).join('');
    }

    function initFullscreen() {
      if (localStorage.getItem(FULLSCREEN_KEY) === 'true') {
        setFullscreenLayout(true, false);
      } else {
        updateFullscreenBtn();
      }
      document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);
      document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement && isFullscreenLayout()) {
          setFullscreenLayout(false, true);
        }
      });
    }

    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem(THEME_KEY, theme);
      document.querySelectorAll('[data-theme-set]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.themeSet === theme);
      });
      if (data) render();
    }

    function initTheme() {
      const saved = localStorage.getItem(THEME_KEY);
      const theme = saved === 'light' ? 'light' : 'dark';
      applyTheme(theme);
      document.querySelectorAll('[data-theme-set]').forEach((btn) => {
        btn.addEventListener('click', () => applyTheme(btn.dataset.themeSet));
      });
    }

    function preloadProgramBanners() {
      const programs = CSMPlanner.getRegistry()?.programs;
      if (!programs) return;
      Object.values(programs).forEach((prog) => {
        if (!prog.bannerImage) return;
        const img = new Image();
        img.src = prog.bannerImage;
      });
    }

    async function init() {
      initTheme();
      initFullscreen();
      data = await CSMPlanner.loadData(localStorage.getItem(PROGRAM_KEY) || undefined);
      programId = CSMPlanner.getActiveProgramId();
      preloadProgramBanners();

      intakeKey = defaultIntake();
      populateYearOptions();
      populateProgrammeDuration();

      plan = CSMPlanner.emptyPlan();
      initCohortWheels();
      initProgramHeader();
      updateProgramCopy();

      document.addEventListener('click', hideOutcomeMenu);
      document.addEventListener('scroll', hideOutcomeMenu, true);
      document.getElementById('programmeDuration').addEventListener('change', () => {
        render();
      });
      document.getElementById('advancedRowsToggle').addEventListener('click', () => {
        showAdvancedRowsPref = !showAdvancedRowsPref;
        render();
      });
      document.getElementById('clearBtn').addEventListener('click', () => {
        plan = CSMPlanner.emptyPlan();
        creditsWereComplete = false;
        catalogView = 'available';
        render();
      });
      document.getElementById('catalogViewToggle').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-view]');
        if (!btn) return;
        catalogView = btn.dataset.view;
        renderCatalog();
      });
      document.getElementById('suggestBtn').addEventListener('click', () => {
        plan = CSMPlanner.suggestPlan(intakeKey);
        render();
      });
      document.getElementById('printBtn').addEventListener('click', exportPrint);
      document.getElementById('pdfBtn').addEventListener('click', exportPdf);
      document.getElementById('emailBtn').addEventListener('click', exportEmail);

      const helpDlg = document.getElementById('planHelpDialog');
      document.getElementById('planHelpBtn').addEventListener('click', () => helpDlg.showModal());
      document.getElementById('planHelpClose').addEventListener('click', () => helpDlg.close());
      helpDlg.addEventListener('click', (e) => {
        if (e.target === helpDlg) helpDlg.close();
      });

      const printHelpDlg = document.getElementById('printHelpDialog');
      document.getElementById('printHelpContinue').addEventListener('click', () => {
        printHelpDlg.close();
        runPendingLandscapeExport();
      });
      printHelpDlg.addEventListener('click', (e) => {
        if (e.target === printHelpDlg) {
          pendingLandscapeExport = null;
          printHelpDlg.close();
        }
      });
      printHelpDlg.addEventListener('cancel', () => {
        pendingLandscapeExport = null;
      });

      const cohortDlg = document.getElementById('cohortDialog');
      const cohortBtn = document.getElementById('cohortBtn');
      cohortBtn.addEventListener('click', () => {
        syncCohortWheels();
        cohortDlg.showModal();
      });
      cohortBtn.addEventListener('wheel', (e) => {
        e.preventDefault();
        const rect = cohortBtn.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        const dir = e.deltaY > 0 ? 1 : -1;
        if (relX < 0.58) cycleIntakeMonth(dir);
        else cycleStartYear(dir);
      }, { passive: false });
      document.getElementById('cohortDialogClose').addEventListener('click', () => cohortDlg.close());
      cohortDlg.addEventListener('click', (e) => {
        if (e.target === cohortDlg) cohortDlg.close();
      });

      const timelineTableScroll = document.getElementById('timelineTableScroll');
      if (timelineTableScroll) {
        timelineTableScroll.addEventListener('scroll', updateTimelineScrollHints, { passive: true });
      }
      window.addEventListener('resize', updateTimelineScrollHints);

      render();
    }

    function finishTriCell(td, trimester, ayGroups) {
      const meta = CSMPlanner.trimesterMeta(intakeKey, startYear, trimester);
      const palette = CSMPlanner.ayPalette(meta.ayStartYear);
      td.classList.add('col-tint');
      td.style.setProperty(
        '--col-accent',
        meta.ext ? (cssVar('--ext-col-accent') || '#c9a86a') : palette.accent
      );
    }

    function isDarkTheme() {
      return document.documentElement.getAttribute('data-theme') === 'dark';
    }

    function decorateTriHeader(th, trimester, ayGroups) {
      const meta = CSMPlanner.trimesterMeta(intakeKey, startYear, trimester);
      const palette = CSMPlanner.ayPalette(meta.ayStartYear);
      const group = CSMPlanner.ayGroupForTrimester(ayGroups, trimester);
      const dark = isDarkTheme();

      if (meta.ext) {
        th.style.backgroundColor = cssVar('--ext-header-bg') || '#faf8f4';
        th.style.setProperty('--tri-accent', cssVar('--ext-header-text') || '#8a5c14');
      } else {
        th.style.backgroundColor = dark ? palette.bg : (cssVar('--card') || '#fff');
        th.style.color = palette.text;
        th.style.setProperty('--tri-accent', palette.accent);
      }

      if (group) {
        if (group.fadeStart && trimester === group.startTri) th.classList.add('col-fade-start');
        if (group.fadeEnd && trimester === group.endTri) th.classList.add('col-fade-end');
      }
    }

    function decoratePeriodHeader(th, trimester, ayGroups) {
      const meta = CSMPlanner.trimesterMeta(intakeKey, startYear, trimester);
      const palette = CSMPlanner.ayPalette(meta.ayStartYear);
      const dark = isDarkTheme();

      if (meta.ext) {
        th.style.backgroundColor = cssVar('--ext-header-bg') || '#faf8f4';
        th.style.setProperty('--tri-accent', cssVar('--ext-header-text') || '#8a5c14');
      } else {
        th.style.backgroundColor = dark ? palette.bg : (cssVar('--card') || '#fff');
        th.style.setProperty('--tri-accent', palette.accent);
      }
    }

    function cssVar(name) {
      return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }

    function makeBreakHeader(trimester, rowKind) {
      const meta = CSMPlanner.trimesterMeta(intakeKey, startYear, trimester);
      const th = document.createElement('th');
      if (rowKind === 'tri') {
        th.className = 'break-col tri-break';
        th.setAttribute('aria-hidden', 'true');
      } else {
        th.className = 'break-col period-break';
        th.innerHTML =
          `<div class="break-stack">` +
          `<span class="break-label">Break</span>` +
          `<div class="month-tabs break-tabs">` +
          `<span class="month-tab break-month-tab">${escapeHtml(meta.breakMonth)}</span>` +
          `</div></div>`;
      }
      th.title = `${meta.breakLabel} between trimesters`;
      return th;
    }

    function makeBreakBodyCell() {
      const td = document.createElement('td');
      td.className = 'break-cell';
      return td;
    }

    function appendTriColumns(row, maxT, triFn) {
      for (let t = 1; t <= maxT; t++) {
        row.appendChild(triFn(t));
        if (t < maxT) row.appendChild(makeBreakBodyCell());
      }
    }

    function shortStatName(name, maxLen) {
      if (!name) return '—';
      if (name.length <= maxLen) return name;
      const words = name.split(' ');
      if (words.length > 1 && words[0].length <= maxLen) return words[0];
      return name.slice(0, maxLen - 1) + '…';
    }

    function buildCreditStatsHtml(bd, analysis) {
      const cl = data.catalogLabels || {};
      const foundationTarget = data.foundationCount * data.mcCredits;
      const stackableTarget = data.stackableCount * data.mcCredits;
      const cards = [
        `<div class="stat-card stat-foundation">
          <div class="stat-count-row">
            <div class="stat-badge" title="${escapeHtml(cl.foundation || 'Foundation')} credits">${bd.foundation}</div>
            <span class="stat-denom">/${foundationTarget}</span>
          </div>
          <div class="stat-name" title="${escapeHtml(cl.foundation || 'Foundation')}">${escapeHtml(shortStatName(cl.foundation, 8))}</div>
        </div>`,
        `<div class="stat-card stat-stackable">
          <div class="stat-count-row">
            <div class="stat-badge" title="${escapeHtml(cl.stackable || 'Stackable')} credits">${bd.stackable}</div>
            <span class="stat-denom">/${stackableTarget}</span>
          </div>
          <div class="stat-name" title="${escapeHtml(cl.stackable || 'Stackable')}">${escapeHtml(cl.stackableShort || shortStatName(cl.stackable, 8))}</div>
        </div>`,
      ];
      if (CSMPlanner.hasFeature('wfeCc')) {
        const ccName = CSMPlanner.componentName('wfe_cc');
        cards.push(`<div class="stat-card stat-wfe">
          <div class="stat-count-row">
            <div class="stat-badge" title="${escapeHtml(ccName)} credits">${bd.wfeCc}</div>
            <span class="stat-denom">/${data.wfeCcCredits}</span>
          </div>
          <div class="stat-name" title="${escapeHtml(ccName)}">${escapeHtml(shortStatName(ccName, 10))}</div>
        </div>`);
      }
      if (CSMPlanner.hasFeature('riwe')) {
        const riweName = CSMPlanner.componentName('riwe');
        cards.push(`<div class="stat-card stat-riwe">
          <div class="stat-count-row">
            <div class="stat-badge" title="${escapeHtml(riweName)} credits">${bd.riwe}</div>
            <span class="stat-denom">/${data.riweCredits}</span>
          </div>
          <div class="stat-name" title="${escapeHtml(riweName)}">${escapeHtml(shortStatName(riweName, 10))}</div>
        </div>`);
      }
      if (CSMPlanner.hasFeature('capstone')) {
        const capName = CSMPlanner.componentName('capstone');
        cards.push(`<div class="stat-card stat-capstone">
          <div class="stat-count-row">
            <div class="stat-badge" title="${escapeHtml(capName)} credits">${bd.capstone}</div>
            <span class="stat-denom">/${data.capstoneCredits}</span>
          </div>
          <div class="stat-name" title="${escapeHtml(capName)}">${escapeHtml(shortStatName(capName, 10))}</div>
        </div>`);
      }
      return cards.join('');
    }

    function planUsesAdvancedRows() {
      if ((plan.leave || []).some(Boolean)) return true;
      if (CSMPlanner.hasFeature('reattempt') && (plan.reattempt || []).some(Boolean)) return true;
      if (CSMPlanner.hasFeature('remodule') && (plan.remodule || []).some(Boolean)) return true;
      if (CSMPlanner.hasFeature('rpl')) {
        if ((plan.rplCredits || []).some((cr) => cr > 0)) return true;
        if ((plan.rplWfe || []).some((v) => !!v && v !== 0)) return true;
        if ((plan.rplSelections || []).some((sels) => Array.isArray(sels) && sels.length)) return true;
      }
      return false;
    }

    function shouldShowAdvancedRows() {
      return showAdvancedRowsPref;
    }

    function updateExpandButton() {
      const btn = document.getElementById('advancedRowsToggle');
      if (!btn) return;
      const visible = shouldShowAdvancedRows();
      btn.setAttribute('aria-expanded', visible ? 'true' : 'false');
      btn.textContent = visible
        ? 'Hide options'
        : 'Expand options (leave, re-attempt, RPL)';
    }

    function shortPathLabel(label) {
      if (!label) return '';
      if (label.length <= 14) return label;
      const words = label.split(/\s+/);
      if (words.length <= 2) return label.slice(0, 13) + '…';
      return words.slice(0, 2).join(' ');
    }

    function renderPathJourney() {
      const el = document.getElementById('pathJourney');
      if (!el) return;
      const steps = CSMPlanner.programmePathMilestones(plan, intakeKey);
      const doneCount = steps.filter((s) => s.status === 'done').length;
      el.innerHTML =
        `<p class="path-journey-heading">Path to completion · ${doneCount} of ${steps.length} stages</p>` +
        '<div class="path-journey" role="list">' +
        steps
          .map((step, i) => {
            let marker = String(i + 1);
            if (step.status === 'done') marker = '✓';
            else if (step.status === 'partial') marker = '◐';
            else if (step.status === 'active') marker = '●';
            const triHint = step.trimester != null ? `Tri ${step.trimester}` : '';
            const detail = triHint ? `${step.progress} · ${triHint}` : step.progress;
            return (
              `<div class="path-step path-step--${escapeHtml(step.id)} ${escapeHtml(step.status)}" role="listitem" title="${escapeHtml(step.label)}: ${escapeHtml(step.progress)}${triHint ? ' · ' + escapeHtml(triHint) : ''}">` +
              `<span class="path-step-marker" aria-hidden="true">${marker}</span>` +
              `<span class="path-step-label">${escapeHtml(shortPathLabel(step.label))}</span>` +
              `<span class="path-step-progress">${escapeHtml(detail)}</span>` +
              `</div>`
            );
          })
          .join('') +
        '</div>';
    }

    function render() {
      ensurePlanShape();
      CSMPlanner.sanitizePlanSchedule(plan, intakeKey);
      applyAutoExtension();
      const maxT = maxTrimestersVisible();
      const intake = data.intakes[intakeKey];
      const analysis = CSMPlanner.analyze(plan, intakeKey);
      const bd = analysis.breakdown;

      const pct = Math.min(100, Math.round((bd.total / data.totalCredits) * 100));
      const complete = bd.total >= data.totalCredits;
      const gradCapAnim = complete && !creditsWereComplete;
      creditsWereComplete = complete;
      const gradCapSvg =
        '<svg class="grad-cap-icon" viewBox="0 0 24 24" aria-hidden="true">' +
        '<path d="M12 2.5L2 8.2v2.1l2-.95V16c0 .2.1.4.3.5L12 21l7.7-4.5c.2-.1.3-.3.3-.5v-6.65l2 .95V8.2L12 2.5zm0 2.35l6.9 3.6L12 12.05 5.1 8.45 12 4.85zM6 10.35l6 3.15 6-3.15V15l-6 3.5-6-3.5v-4.65z"/>' +
        '</svg>';
      document.getElementById('creditProgress').innerHTML = `
        <div class="credit-summary${complete ? ' complete' : ''}">
          <h3>Credits</h3>
          <div class="credit-total${complete ? ' complete' : ''}">${escapeHtml(bd.total)}<span> / ${escapeHtml(data.totalCredits)}</span></div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
          ${
            complete
              ? `<div class="grad-cap${gradCapAnim ? ' grad-cap-pop' : ' grad-cap-rest'}" aria-hidden="true">${gradCapSvg}</div>`
              : ''
          }
        </div>`;
      document.getElementById('creditStats').innerHTML = buildCreditStatsHtml(bd, analysis);

      renderPathJourney();
      updateExpandButton();
      renderTimeline(maxT, intake, analysis);
      renderCatalog();
      renderIssues(analysis);
      updateCohortBtn();
      updateTimelineScrollHints();
    }

    function renderTimeline(maxT, intake, analysis) {
      const ayGroups = buildTimelineHead(maxT);

      const body = document.getElementById('timelineBody');
      body.innerHTML = '';

      const mcRow = document.createElement('tr');
      mcRow.innerHTML = '<td class="row-label">Micro-\ncredential</td>';
      appendTriColumns(mcRow, maxT, (t) => buildMcCell(t, intake, ayGroups));
      body.appendChild(mcRow);

      const ccRow = document.createElement('tr');
      ccRow.className = 'cc-row';
      if (CSMPlanner.hasFeature('wfeCc')) {
        const ccName = CSMPlanner.componentName('wfe_cc');
        const ccHint = CSMPlanner.componentAvailability('wfe_cc');
        ccRow.innerHTML = `<td class="row-label">${timelineRowLabel(ccName, ccHint)}</td>`;
        appendTriColumns(ccRow, maxT, (t) => buildCareerCatalystCell(t, ayGroups));
        body.appendChild(ccRow);
      }

      if (CSMPlanner.hasFeature('riwe')) {
        const riweRow = document.createElement('tr');
        const riweName = CSMPlanner.componentName('riwe');
        const riweHint = CSMPlanner.componentAvailability('riwe');
        riweRow.innerHTML = `<td class="row-label">${timelineRowLabel(riweName, riweHint)}</td>`;
        appendTriColumns(riweRow, maxT, (t) => buildRiweCell(t, ayGroups));
        body.appendChild(riweRow);
      }

      if (CSMPlanner.hasFeature('capstone')) {
        body.appendChild(buildCapstoneRow(intake, maxT, ayGroups));
      }

      if (shouldShowAdvancedRows()) {
        const cumRow = document.createElement('tr');
        cumRow.className = 'timeline-advanced-section';
        cumRow.innerHTML = '<td class="row-label">Cumulative\ncredits</td>';
        appendTriColumns(cumRow, maxT, (t) => {
          const td = document.createElement('td');
          td.className = 'cum-cell';
          if (CSMPlanner.showCumulativeAtTrimester(plan, intakeKey, t, maxT)) {
            const cum = CSMPlanner.cumulativeCredits(plan, intakeKey, t);
            if (cum >= data.totalCredits) td.classList.add('milestone');
            td.textContent = String(cum);
            td.title = `Total credits earned through ${CSMPlanner.trimesterLabel(intakeKey, t, startYear)}`;
          }
          finishTriCell(td, t, ayGroups);
          return td;
        });
        body.appendChild(cumRow);

        if (CSMPlanner.hasFeature('rpl')) {
          const rplRow = document.createElement('tr');
          rplRow.className = 'rpl-row timeline-advanced-section';
          rplRow.innerHTML =
            '<td class="row-label">RPL<span class="row-label-hint">Exempted credits</span></td>';
          appendTriColumns(rplRow, maxT, (t) => buildRplCell(t, ayGroups));
          body.appendChild(rplRow);
        }

        const leaveRow = document.createElement('tr');
        leaveRow.className = 'leave-row timeline-advanced-section';
        leaveRow.innerHTML = '<td class="row-label">Leave of<br>Absence</td>';
        appendTriColumns(leaveRow, maxT, (t) => buildLeaveCell(t, ayGroups));
        body.appendChild(leaveRow);

        if (CSMPlanner.hasFeature('reattempt')) {
          const reattemptRow = document.createElement('tr');
          reattemptRow.className = 'reattempt-row timeline-advanced-section';
          reattemptRow.innerHTML = '<td class="row-label">Reattempt</td>';
          appendTriColumns(reattemptRow, maxT, (t) => buildReattemptCell(t, ayGroups));
          body.appendChild(reattemptRow);
        }

        if (CSMPlanner.hasFeature('remodule')) {
          const remoduleRow = document.createElement('tr');
          remoduleRow.className = 'remodule-row timeline-advanced-section';
          remoduleRow.innerHTML = '<td class="row-label">Remodule</td>';
          appendTriColumns(remoduleRow, maxT, (t) => buildRemoduleCell(t, ayGroups));
          body.appendChild(remoduleRow);
        }
      }
    }

    function buildTimelineHead(maxT) {
      const head = document.getElementById('timelineHead');
      head.innerHTML = '';
      const groups = CSMPlanner.buildAyGroups(intakeKey, startYear, maxT);

      const ayCorner = document.createElement('th');
      ayCorner.className = 'corner head-label';
      ayCorner.textContent = 'Academic\nYear';

      const ayRow = document.createElement('tr');
      ayRow.className = 'ay-row';
      ayRow.appendChild(ayCorner);

      groups.forEach((g) => {
        const palette = CSMPlanner.ayPalette(g.ayStartYear);
        const th = document.createElement('th');
        th.colSpan = CSMPlanner.colsForTriRange(g.startTri, g.endTri, maxT);
        th.className = 'ay-header' + (g.ext ? ' ext' : '');
        if (g.fadeStart) th.classList.add('fade-start');
        if (g.fadeEnd) th.classList.add('fade-end');
        if (!g.ext) {
          th.style.backgroundColor = palette.bg;
          th.style.color = palette.text;
        }
        th.textContent = g.ext ? `${g.ayLabel} · extension` : g.ayLabel;
        ayRow.appendChild(th);
      });

      const triRow = document.createElement('tr');
      triRow.className = 'tri-row';
      const triCorner = document.createElement('th');
      triCorner.className = 'corner head-label';
      triCorner.textContent = 'Trimester';
      triRow.appendChild(triCorner);
      for (let t = 1; t <= maxT; t++) {
        const meta = CSMPlanner.trimesterMeta(intakeKey, startYear, t);
        const th = document.createElement('th');
        th.className = 'tri-header' + (meta.ext ? ' ext' : '');
        th.innerHTML = `<span class="tri-num">T${meta.triInAy}</span>`;
        th.title = `${meta.ayLabel} · trimester ${meta.triInAy} of academic year`;
        decorateTriHeader(th, t, groups);
        triRow.appendChild(th);
        if (t < maxT) triRow.appendChild(makeBreakHeader(t, 'tri'));
      }

      const periodRow = document.createElement('tr');
      periodRow.className = 'period-row';
      const periodCorner = document.createElement('th');
      periodCorner.className = 'corner head-label period-corner';
      periodCorner.innerHTML = '&nbsp;';
      periodRow.appendChild(periodCorner);
      for (let t = 1; t <= maxT; t++) {
        const meta = CSMPlanner.trimesterMeta(intakeKey, startYear, t);
        const th = document.createElement('th');
        th.className = 'period-header' + (meta.ext ? ' ext' : '');
        th.innerHTML =
          `<div class="period-slot">` +
          `<div class="month-tabs">${meta.periodMonths
            .map((m) => `<span class="month-tab">${escapeHtml(m)}</span>`)
            .join('')}</div></div>`;
        th.title = `${meta.periodLabel} · ${meta.breakLabel}`;
        decoratePeriodHeader(th, t, groups);
        periodRow.appendChild(th);
        if (t < maxT) periodRow.appendChild(makeBreakHeader(t, 'period'));
      }

      head.appendChild(ayRow);
      head.appendChild(triRow);
      head.appendChild(periodRow);
      return groups;
    }

    function appendEmptySlot(grid, title) {
      const empty = document.createElement('div');
      empty.className = 'empty-slot';
      empty.title = title;
      grid.appendChild(empty);
    }

    function buildLeaveCell(trimester, ayGroups) {
      const td = document.createElement('td');
      td.className = 'cell';
      const grid = document.createElement('div');
      grid.className = 'tile-grid';
      const onLeave = CSMPlanner.isOnLeave(plan, trimester);
      const tile = makeTile(onLeave ? 'On leave' : 'Leave', 'leave', onLeave);
      tile.classList.add('compact');
      if (!onLeave) tile.classList.add('option');
      tile.title = onLeave
        ? 'On leave this trimester — click to clear'
        : 'Mark this trimester as leave (no modules)';
      tile.addEventListener('click', () => toggleLeave(trimester));
      grid.appendChild(tile);
      td.appendChild(grid);
      finishTriCell(td, trimester, ayGroups);
      return td;
    }

    function buildReattemptCell(trimester, ayGroups) {
      const td = document.createElement('td');
      td.className = 'cell';
      const grid = document.createElement('div');
      grid.className = 'tile-grid';

      if (CSMPlanner.isOnLeave(plan, trimester)) {
        appendEmptySlot(grid, 'On leave');
        td.appendChild(grid);
        finishTriCell(td, trimester, ayGroups);
        return td;
      }

      const on = CSMPlanner.isOnReattempt(plan, trimester);
      const tile = makeTile(on ? 'Reattempt on' : 'Reattempt', 'reattempt', on);
      tile.classList.add('compact');
      if (!on) tile.classList.add('option');
      tile.title =
        trimester < 2
          ? 'Reattempt needs a prior trimester with a module'
          : on
            ? 'Reattempt on — another micro-credential can join if the trimester stays within the credit cap — click to clear'
            : 'Mark reattempt of the prior module';
      if (trimester >= 2) tile.addEventListener('click', () => toggleReattempt(trimester));
      else tile.classList.add('slot-muted');
      grid.appendChild(tile);

      td.appendChild(grid);
      finishTriCell(td, trimester, ayGroups);
      return td;
    }

    function buildRemoduleCell(trimester, ayGroups) {
      const td = document.createElement('td');
      td.className = 'cell';
      const grid = document.createElement('div');
      grid.className = 'tile-grid';
      const idx = trimester - 1;

      if (CSMPlanner.isOnLeave(plan, trimester)) {
        appendEmptySlot(grid, 'On leave');
        td.appendChild(grid);
        finishTriCell(td, trimester, ayGroups);
        return td;
      }

      const on = CSMPlanner.isOnRemodule(plan, trimester);
      const current = plan.remoduleMc && plan.remoduleMc[idx];
      if (on && current) {
        const info = CSMPlanner.selectionLabel(current);
        const tile = makeTile(info.name, info.kind, true);
        tile.classList.add('remodule');
        const remCr = CSMPlanner.remoduleLoadAt(plan, trimester);
        addTileSticker(tile, `${remCr} cr`, 'reattempt');
        tile.title = `${info.name} — remodule ${remCr} cr — click to remove`;
        tile.addEventListener('click', () => {
          plan.remoduleMc[idx] = CSMPlanner.EMPTY;
          if (plan.remoduleFail) plan.remoduleFail[idx] = false;
          render();
        });
        bindOutcomeMenu(tile, 'remodule', trimester);
        applyFailVisual(tile, 'remodule', trimester);
        grid.appendChild(tile);
      } else if (on) {
        const options = CSMPlanner.coursesForRemodule(plan, trimester, intakeKey);
        if (!options.length) {
          appendEmptySlot(grid, 'No remodule options — wait until the module is offered again');
        } else {
          appendCourseOptionTiles(grid, options, 'remodule', 'Remodule', (id) => {
            plan.remoduleMc[idx] = id;
            if (plan.remoduleFail) plan.remoduleFail[idx] = false;
            render();
          });
        }
      } else {
        const tile = makeTile('Remodule', 'remodule', false);
        tile.classList.add('compact', 'option');
        tile.title = 'Mark remodule — repeat a prior module (offering window only)';
        tile.addEventListener('click', () => toggleRemodule(trimester));
        grid.appendChild(tile);
      }

      td.appendChild(grid);
      finishTriCell(td, trimester, ayGroups);
      return td;
    }

    function moduleDialog() {
      let dialog = document.getElementById('rplModuleDialog');
      if (!dialog) {
        dialog = document.createElement('dialog');
        dialog.id = 'rplModuleDialog';
        dialog.className = 'rpl-module-dialog';
        document.body.appendChild(dialog);
      }
      return dialog;
    }

    function openReattemptUnitPicker(trimester) {
      const idx = trimester - 1;
      const courseId = plan.reattemptMc && plan.reattemptMc[idx];
      const course = courseId && CSMPlanner.courseById(courseId);
      if (!course) return;
      const cap = CSMPlanner.rplMaxPerTrimester();
      const allUnits = CSMPlanner.courseUnits(course);
      const attemptable = new Set(CSMPlanner.attemptableUnits(plan, courseId).map((u) => u.id));
      const selected = new Set(CSMPlanner.reattemptUnitsAt(plan, trimester).map((u) => u.id));
      const mcId = plan.mc[idx];
      const mcCr = mcId ? CSMPlanner.scheduledCourseActivityCredits(plan, mcId) : 0;
      const dialog = moduleDialog();

      function render_() {
        const cr = allUnits.filter((u) => selected.has(u.id)).reduce((s, u) => s + u.credits, 0);
        const total = cr + mcCr;
        const over = total > cap;
        dialog.innerHTML =
          `<div class="rpl-module-dialog-inner">` +
          `<h3>Reattempt — Trimester ${trimester}</h3>` +
          `<p class="rpl-module-dialog-note">Tick the competency units being reattempted. Units exempted by RPL are excluded. ` +
          `Another micro-credential can be taken this trimester while the total stays within ${cap} cr.</p>` +
          `<div class="rpl-module-summary">${cr} cr reattempt` +
          (mcId ? ` · ${escapeHtml(CSMPlanner.selectionLabel(mcId).name)} ${mcCr} cr` : '') +
          ` · ${total}/${cap} cr this trimester${over ? ' — over cap' : ''}</div>` +
          `<div class="rpl-module-list">` +
          `<details class="rpl-course-block ${escapeHtml(course.category || 'stackable')} rpl-primary" open>` +
          `<summary><span>${escapeHtml(course.name)} · reattempt</span><span class="rpl-course-cr">${cr}/${course.credits} cr</span></summary>` +
          `<div class="rpl-unit-grid">` +
          allUnits
            .map((u) => {
              const can = attemptable.has(u.id);
              const on = can && selected.has(u.id);
              return (
                `<label class="rpl-unit${on ? ' on' : ''}"${can ? '' : ' style="opacity:.5"'}>` +
                `<input type="checkbox" data-uid="${escapeHtml(u.id)}" ${on ? 'checked' : ''} ${can ? '' : 'disabled'}/>` +
                (u.code ? `<span class="rpl-unit-code">${escapeHtml(u.code)}</span>` : '') +
                `<span class="rpl-unit-name">${escapeHtml(u.name)}${can ? '' : ' (RPL)'}</span>` +
                `<em>${u.credits} cr</em></label>`
              );
            })
            .join('') +
          `</div></details></div>` +
          `<div class="rpl-module-actions">` +
          `<button type="button" class="secondary" data-act="all">All units</button>` +
          `<button type="button" class="secondary" data-act="cancel">Cancel</button>` +
          `<button type="button" class="rpl-apply" data-act="save">Apply reattempt</button>` +
          `</div></div>`;
        dialog.querySelectorAll('input[type="checkbox"]').forEach((input) => {
          input.addEventListener('change', () => {
            if (input.checked) selected.add(input.dataset.uid);
            else selected.delete(input.dataset.uid);
            render_();
          });
        });
        dialog.querySelector('[data-act="all"]').onclick = () => {
          attemptable.forEach((id) => selected.add(id));
          render_();
        };
        dialog.querySelector('[data-act="cancel"]').onclick = () => dialog.close();
        dialog.querySelector('[data-act="save"]').onclick = () => {
          const ids = [...selected].filter((id) => attemptable.has(id));
          if (!ids.length) {
            alert('Select at least one unit to reattempt, or turn off Reattempt for this trimester.');
            return;
          }
          if (mcId && cr + mcCr > cap) {
            if (!confirm(`Reattempt ${cr} cr + ${mcCr} cr micro-credential exceeds ${cap} cr. Remove the micro-credential from this trimester?`)) return;
            plan.mc[idx] = CSMPlanner.EMPTY;
          }
          CSMPlanner.setReattemptUnits(plan, trimester, ids.length === attemptable.size ? null : ids);
          dialog.close();
          render();
        };
      }

      render_();
      if (!dialog.open) dialog.showModal();
    }

    function openRplMcPicker(trimester) {
      const idx = trimester - 1;
      const courses = CSMPlanner.coursesForRpl(plan, trimester);
      const existing = CSMPlanner.rplSelectionsAt(plan, trimester).map((sel) => ({
        courseId: sel.courseId,
        unitIds: new Set(sel.unitIds || []),
      }));
      // Include courses already selected even if completed elsewhere filter would hide them
      existing.forEach((sel) => {
        if (!courses.some((c) => c.id === sel.courseId)) {
          const c = CSMPlanner.courseById
            ? CSMPlanner.courseById(sel.courseId)
            : (data.courses || []).find((x) => x.id === sel.courseId);
          if (c) courses.unshift(c);
        }
      });

      function scheduledMcIdThisTrimester() {
        if (CSMPlanner.isOnReattempt(plan, trimester)) {
          return (
            (plan.reattemptMc && plan.reattemptMc[idx]) ||
            (CSMPlanner.ensureReattemptCourse
              ? CSMPlanner.ensureReattemptCourse(plan, trimester, intakeKey)
              : null)
          );
        }
        if (CSMPlanner.isOnRemodule(plan, trimester) && plan.remoduleMc && plan.remoduleMc[idx]) {
          return plan.remoduleMc[idx];
        }
        return (plan.mc && plan.mc[idx]) || null;
      }

      const primaryMcId = scheduledMcIdThisTrimester();
      if (primaryMcId && !courses.some((c) => c.id === primaryMcId)) {
        const c = CSMPlanner.courseById
          ? CSMPlanner.courseById(primaryMcId)
          : (data.courses || []).find((x) => x.id === primaryMcId);
        if (c) courses.unshift(c);
      }

      if (!courses.length) {
        alert('No micro-credentials available for RPL.');
        return;
      }

      const month = CSMPlanner.monthForTrimester
        ? CSMPlanner.monthForTrimester(intakeKey, trimester)
        : null;
      function isOfferedThisTrimester(course) {
        if (!course) return false;
        if (month && course.intakeMonth) return course.intakeMonth === month;
        if (CSMPlanner.isCourseOfferedInTrimester) {
          return CSMPlanner.isCourseOfferedInTrimester(intakeKey, trimester, course.id);
        }
        return false;
      }
      function isRelevant(course) {
        if (!course) return false;
        if (primaryMcId && course.id === primaryMcId) return true;
        return isOfferedThisTrimester(course);
      }

      courses.sort((a, b) => {
        const aPri = primaryMcId && a.id === primaryMcId ? 0 : isOfferedThisTrimester(a) ? 1 : 2;
        const bPri = primaryMcId && b.id === primaryMcId ? 0 : isOfferedThisTrimester(b) ? 1 : 2;
        if (aPri !== bPri) return aPri - bPri;
        return String(a.name || '').localeCompare(String(b.name || ''));
      });

      const dialog = moduleDialog();

      const awardedElsewhere = CSMPlanner.rplUnitAwardTrimesters(plan, trimester);
      const draft = courses.map((c) => {
        const prev = existing.find((s) => s.courseId === c.id);
        return {
          course: c,
          units: CSMPlanner.courseUnits(c),
          awarded: awardedElsewhere.get(c.id) || new Map(),
          selected: new Set(prev ? [...prev.unitIds] : []),
          relevant: isRelevant(c),
          primary: !!(primaryMcId && c.id === primaryMcId),
        };
      });

      const triLabel = CSMPlanner.trimesterLabel
        ? CSMPlanner.trimesterLabel(intakeKey, trimester, startYear)
        : `Trimester ${trimester}`;

      function takingThisTrimester() {
        const items = [];
        const pushCourse = (id, tag) => {
          if (!id) return;
          const info = CSMPlanner.selectionLabel(id);
          items.push({
            tag,
            name: info ? info.name : id,
            credits: CSMPlanner.scheduledCourseActivityCredits
              ? CSMPlanner.scheduledCourseActivityCredits(plan, id)
              : (info && data.courses.find((c) => c.id === id)?.credits) || data.mcCredits || 18,
          });
        };
        if (CSMPlanner.isOnReattempt(plan, trimester)) {
          pushCourse(primaryMcId, 'Reattempt');
        } else {
          pushCourse(plan.mc && plan.mc[idx], 'MC');
        }
        if (CSMPlanner.isOnRemodule(plan, trimester)) {
          pushCourse(plan.remoduleMc && plan.remoduleMc[idx], 'Remodule');
        }
        if (plan.careerCatalystAt === trimester) {
          items.push({
            tag: 'WFE',
            name: CSMPlanner.componentName('wfe_cc'),
            credits: data.wfeCcCredits || 10,
          });
        }
        if (
          plan.riweAt != null &&
          CSMPlanner.isRiweActiveTrimester &&
          CSMPlanner.isRiweActiveTrimester(plan, intakeKey, trimester)
        ) {
          items.push({
            tag: 'RIWE',
            name: CSMPlanner.componentName('riwe'),
            credits: CSMPlanner.riweCreditsPerTrimester
              ? CSMPlanner.riweCreditsPerTrimester()
              : data.riweCreditsPerTrimester || 5,
          });
        }
        if (
          CSMPlanner.hasFeature('capstone') &&
          CSMPlanner.capstoneTrimestersFor &&
          CSMPlanner.capstoneTrimestersFor(plan, intakeKey, data.maxTotalTrimesters).includes(trimester)
        ) {
          items.push({
            tag: 'Capstone',
            name: CSMPlanner.componentName('capstone'),
            credits: data.capstoneCredits || 16,
          });
        }
        return items;
      }

      function previousRplEntries() {
        const entries = [];
        for (let t = 1; t < trimester; t++) {
          const sels = CSMPlanner.rplSelectionsAt(plan, t);
          const mcCr = CSMPlanner.rplCreditsAt(plan, t);
          const wfeCr = CSMPlanner.rplWfeAt(plan, t);
          if (!sels.length && !mcCr && !wfeCr) continue;
          const label = CSMPlanner.trimesterLabel
            ? CSMPlanner.trimesterLabel(intakeKey, t, startYear)
            : `T${t}`;
          const parts = [];
          sels.forEach((sel) => {
            const course = CSMPlanner.courseById
              ? CSMPlanner.courseById(sel.courseId)
              : (data.courses || []).find((x) => x.id === sel.courseId);
            const units = CSMPlanner.courseUnits(course);
            const picked = units.filter((u) => (sel.unitIds || []).includes(u.id));
            const unitText = picked
              .map((u) => `${u.code || u.id} ${u.name} (${u.credits} cr)`)
              .join('; ');
            const cr = CSMPlanner.selectionCredits(sel);
            parts.push({
              text: `${course ? course.name : sel.courseId}${unitText ? ` — ${unitText}` : ''}`,
              credits: cr,
            });
          });
          if (!sels.length && mcCr > 0 && plan.rplMc && plan.rplMc[t - 1]) {
            const info = CSMPlanner.selectionLabel(plan.rplMc[t - 1]);
            parts.push({
              text: info ? info.name : plan.rplMc[t - 1],
              credits: mcCr,
            });
          }
          if (wfeCr > 0) {
            parts.push({ text: `WFE RPL`, credits: wfeCr });
          }
          const triTotal = parts.reduce((s, p) => s + p.credits, 0) || mcCr + wfeCr;
          entries.push({ trimester: t, label, parts, total: triTotal });
        }
        return entries;
      }

      function previousRplCreditsTotal(entries) {
        return entries.reduce((s, e) => s + e.total, 0);
      }

      function draftCredits() {
        return draft.reduce((sum, d) => {
          d.units.forEach((u) => {
            if (d.selected.has(u.id)) sum += u.credits;
          });
          return sum;
        }, 0);
      }

      function selectedCourseCount() {
        return draft.filter((d) => d.selected.size > 0).length;
      }

      function renderContextHtml() {
        const taking = takingThisTrimester();
        const prior = previousRplEntries();
        const priorTotal = previousRplCreditsTotal(prior);
        const takingHtml = taking.length
          ? `<ul class="rpl-context-list">${taking
              .map(
                (item) =>
                  `<li><span class="rpl-context-main"><span class="rpl-taking-tag">${escapeHtml(
                    item.tag
                  )}</span>${escapeHtml(item.name)}</span>` +
                  `<span class="rpl-context-meta">${escapeHtml(item.credits)} cr</span></li>`
              )
              .join('')}</ul>`
          : `<p class="rpl-context-empty">No micro-credential or WFE scheduled in this trimester yet.</p>`;

        const priorHtml = prior.length
          ? `<ul class="rpl-context-list">${prior
              .map((entry) => {
                const detail = entry.parts
                  .map((p) => `${p.text}${entry.parts.length > 1 ? ` (${p.credits} cr)` : ''}`)
                  .join(' · ');
                return (
                  `<li><span class="rpl-context-main"><strong>${escapeHtml(entry.label)}</strong> — ${escapeHtml(
                    detail
                  )}</span>` +
                  `<span class="rpl-context-meta">${entry.total} cr</span></li>`
                );
              })
              .join('')}</ul>` +
            `<div class="rpl-context-total"><span>Total previous RPL</span><span>${priorTotal} cr</span></div>`
          : `<p class="rpl-context-empty">No RPL recorded in earlier trimesters.</p>` +
            `<div class="rpl-context-total"><span>Total previous RPL</span><span>0 cr</span></div>`;

        return (
          `<div class="rpl-context">` +
          `<section class="rpl-context-panel">` +
          `<h4>This trimester · ${escapeHtml(triLabel)}</h4>` +
          takingHtml +
          `</section>` +
          `<section class="rpl-context-panel">` +
          `<h4>Previous RPL</h4>` +
          priorHtml +
          `</section>` +
          `</div>`
        );
      }

      function renderDialog() {
        const cr = draftCredits();
        const mcCount = selectedCourseCount();
        const priorTotal = previousRplCreditsTotal(previousRplEntries());
        const unitCrHint = draft
          .flatMap((d) => d.units.map((u) => u.credits))
          .filter((v, i, arr) => arr.indexOf(v) === i)
          .sort((a, b) => a - b)
          .join(', ');
        dialog.innerHTML =
          `<div class="rpl-module-dialog-inner">` +
          `<h3>MC RPL — Trimester ${trimester}</h3>` +
          renderContextHtml() +
          `<p class="rpl-module-dialog-note">The micro-credential scheduled this trimester is listed first with its competency units open. Other intake MCs are greyed. Tick every unit the candidate is exempted from through equivalent qualifications (${unitCrHint || 'varies'} cr per unit).</p>` +
          `<div class="rpl-module-summary">${cr} cr this trimester · ${mcCount} MC${mcCount === 1 ? '' : 's'} · prior RPL ${priorTotal} cr · combined ${priorTotal + cr} cr</div>` +
          `<div class="rpl-module-list">` +
          draft
            .map((d, di) => {
              const cCr = [...d.selected].reduce((s, id) => {
                const u = d.units.find((x) => x.id === id);
                return s + (u ? u.credits : 0);
              }, 0);
              const full = cCr >= (d.course.credits || 18);
              const rem = Math.max(0, (d.course.credits || 18) - cCr);
              const cat = d.course.category || 'stackable';
              const open = d.primary || (d.relevant && d.selected.size > 0) || (!primaryMcId && di === 0 && d.relevant);
              const stateClass = [
                d.primary ? 'rpl-primary' : '',
                d.relevant ? '' : 'rpl-irrelevant',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                `<details class="rpl-course-block ${escapeHtml(cat)} ${stateClass}" ${open ? 'open' : ''}>` +
                `<summary><span>${escapeHtml(d.course.name)}${
                  d.primary ? ' · this trimester' : d.relevant ? '' : ' · other intake'
                }</span>` +
                `<span class="rpl-course-cr">${cCr}/${d.course.credits} cr${full ? ' · full' : rem && cCr ? ` · ${rem} left` : ''}</span></summary>` +
                `<div class="rpl-unit-grid">` +
                d.units
                  .map((u) => {
                    const on = d.selected.has(u.id);
                    const awardedAt = d.awarded.get(u.id);
                    const code = u.code || u.id || '';
                    return (
                      `<label class="rpl-unit${on ? ' on' : ''}">` +
                      `<input type="checkbox" data-di="${di}" data-uid="${escapeHtml(u.id)}" ${on ? 'checked' : ''} ${awardedAt ? 'disabled' : ''}/>` +
                      (code ? `<span class="rpl-unit-code">${escapeHtml(code)}</span>` : '') +
                      `<span class="rpl-unit-name">${escapeHtml(u.name)}${awardedAt ? ` (RPL in T${awardedAt})` : ''}</span>` +
                      `<em>${u.credits} cr</em></label>`
                    );
                  })
                  .join('') +
                `</div></details>`
              );
            })
            .join('') +
          `</div>` +
          `<div class="rpl-module-actions">` +
          `<button type="button" class="secondary" data-act="clear">Clear</button>` +
          `<button type="button" class="secondary" data-act="cancel">Cancel</button>` +
          `<button type="button" class="rpl-apply" data-act="save">Apply RPL</button>` +
          `</div></div>`;

        dialog.querySelectorAll('input[type="checkbox"]').forEach((input) => {
          input.addEventListener('change', () => {
            const di = parseInt(input.dataset.di, 10);
            const uid = input.dataset.uid;
            const d = draft[di];
            if (input.checked) {
              d.selected.add(uid);
            } else {
              d.selected.delete(uid);
            }
            renderDialog();
          });
        });
        dialog.querySelector('[data-act="clear"]').onclick = () => {
          draft.forEach((d) => d.selected.clear());
          renderDialog();
        };
        dialog.querySelector('[data-act="cancel"]').onclick = () => dialog.close();
        dialog.querySelector('[data-act="save"]').onclick = () => {
          const sels = draft
            .filter((d) => d.selected.size)
            .map((d) => ({ courseId: d.course.id, unitIds: [...d.selected] }));
          CSMPlanner.setRplSelections(plan, trimester, sels);
          dialog.close();
          render();
        };
      }

      renderDialog();
      if (!dialog.open) dialog.showModal();
    }

    function buildRplCell(trimester, ayGroups) {
      const td = document.createElement('td');
      td.className = 'cell';
      const grid = document.createElement('div');
      grid.className = 'tile-grid';
      const idx = trimester - 1;
      const credits = CSMPlanner.rplCreditsAt(plan, trimester);
      const sels = CSMPlanner.rplSelectionsAt(plan, trimester);
      const wfeCr = CSMPlanner.rplWfeAt(plan, trimester);
      const ccName = CSMPlanner.componentName('wfe_cc');
      const wfeMax = CSMPlanner.rplWfeMaxCredits();

      if (credits > 0 || sels.length) {
        const tile = makeTile('MC RPL', 'rpl', true);
        addTileSticker(tile, `${credits} cr`, 'rpl');
        const detail = sels
          .map((sel) => {
            const info = CSMPlanner.selectionLabel(sel.courseId);
            const cr = CSMPlanner.selectionCredits(sel);
            return `${info ? info.name : sel.courseId} (${cr} cr)`;
          })
          .join(', ');
        tile.title = `MC RPL: ${credits} cr${detail ? ` — ${detail}` : ''} — click to edit`;
        tile.addEventListener('click', () => openRplMcPicker(trimester));
        grid.appendChild(tile);
      } else {
        const tile = makeTile('MC RPL', 'rpl', false);
        tile.classList.add('option', 'compact');
        tile.title = 'MC RPL — pick exempted competency units';
        tile.addEventListener('click', () => openRplMcPicker(trimester));
        grid.appendChild(tile);
      }

      const wfeLabel = wfeCr > 0 ? `WFE ${wfeCr}` : 'WFE RPL';
      const wfeTile = makeTile(wfeLabel, 'rpl', wfeCr > 0);
      wfeTile.classList.add('compact');
      if (!wfeCr) wfeTile.classList.add('option');
      wfeTile.title =
        wfeCr > 0
          ? `WFE RPL ${wfeCr} cr (max ${wfeMax}: CC ${data.wfeCcCredits || 10} + RIWE ${data.riweCredits || 10}) — click to cycle`
          : `Add WFE RPL (up to ${wfeMax} cr total across plan)`;
      wfeTile.addEventListener('click', () => {
        if (plan.careerCatalystAt != null) return;
        const next = CSMPlanner.cycleRplWfe(wfeCr);
        const others = CSMPlanner.totalWfeRplCredits(plan) - wfeCr;
        if (others + next > wfeMax) {
          plan.rplWfe[idx] = Math.max(0, wfeMax - others);
        } else {
          plan.rplWfe[idx] = next;
        }
        render();
      });
      if (plan.careerCatalystAt != null) wfeTile.classList.add('slot-muted');
      grid.appendChild(wfeTile);

      td.appendChild(grid);
      finishTriCell(td, trimester, ayGroups);
      return td;
    }

    function appendQuotaMutedLeftoverMc(grid, trimester) {
      if (!CSMPlanner.mcQuotaFilled(plan)) return;
      const courses = CSMPlanner.coursesForMcSlot(intakeKey, trimester, plan);
      courses.forEach((c) => {
        const tile = makeTile(c.name, c.category, false);
        tile.classList.add('option', 'tile-compact', 'slot-muted');
        tile.title = `${c.name} — all ${data.mcCount} micro-credentials already planned`;
        grid.appendChild(tile);
      });
    }

    function buildMcCell(trimester, intake, ayGroups) {
      const td = document.createElement('td');
      td.className = 'cell';
      const grid = document.createElement('div');
      grid.className = 'tile-grid';
      const idx = trimester - 1;

      if (CSMPlanner.isOnLeave(plan, trimester)) {
        appendEmptySlot(grid, 'On leave — no micro-credential this trimester');
        td.appendChild(grid);
        finishTriCell(td, trimester, ayGroups);
        return td;
      }

      if (plan.careerCatalystAt === trimester) {
        appendEmptySlot(grid, 'Career Catalyst scheduled this trimester — no micro-credential');
        appendQuotaMutedLeftoverMc(grid, trimester);
        td.appendChild(grid);
        finishTriCell(td, trimester, ayGroups);
        return td;
      }

      const onReattempt = CSMPlanner.isOnReattempt(plan, trimester);

      // Reattempt trimester: the reattempt module, plus an MC when both fit the credit cap.
      if (onReattempt) {
        const reattemptId = CSMPlanner.ensureReattemptCourse(plan, trimester, intakeKey);
        if (reattemptId) {
          const info = CSMPlanner.selectionLabel(reattemptId);
          const tile = makeTile(info.name, info.kind, true);
          tile.classList.add('reattempt', 'reattempt-locked');
          addTileSticker(tile, `${reattemptStickerLabel(reattemptId)} · ${CSMPlanner.reattemptLoadAt(plan, trimester)} cr`, 'reattempt');
          tile.title = `${info.name} — reattempt ${CSMPlanner.reattemptLoadAt(plan, trimester)} cr — click to choose units`;
          tile.addEventListener('click', () => openReattemptUnitPicker(trimester));
          bindOutcomeMenu(tile, 'reattempt', trimester);
          applyFailVisual(tile, 'reattempt', trimester);
          grid.appendChild(tile);
        } else {
          appendEmptySlot(grid, 'No module available to reattempt — turn off Reattempt to choose a micro-credential');
        }
        const hasRoom = CSMPlanner.coursesForMcSlot(intakeKey, trimester, plan).length > 0;
        if (!reattemptId || (!plan.mc[idx] && (!CSMPlanner.canAssignMc(trimester, plan) || !hasRoom))) {
          td.appendChild(grid);
          finishTriCell(td, trimester, ayGroups);
          return td;
        }
      }

      const current = plan.mc[idx];
      const quotaFull = CSMPlanner.mcQuotaFilled(plan);
      if (current) {
        const info = CSMPlanner.selectionLabel(current);
        const rplCr = CSMPlanner.courseRplCredits
          ? CSMPlanner.courseRplCredits(plan, current)
          : 0;
        const rem = CSMPlanner.courseRemainingCredits(plan, current);
        const fullCr = info && (data.courses.find((c) => c.id === current)?.credits || data.mcCredits || 18);
        const tile = makeTile(info.name, info.kind, true);
        if (rplCr > 0 && rem < fullCr) {
          addTileSticker(tile, `${rplCr} CR RPL`, 'rpl');
          tile.title = `${info.name} — ${rplCr} cr RPL (${rem} cr remaining to complete) — click to remove`;
        } else {
          tile.title = info.name + ' — click to remove';
        }
        tile.addEventListener('click', () => {
          plan.mc[idx] = CSMPlanner.EMPTY;
          if (plan.mcFail) plan.mcFail[idx] = false;
          render();
        });
        bindOutcomeMenu(tile, 'mc', trimester);
        applyFailVisual(tile, 'mc', trimester);
        grid.appendChild(tile);
        appendQuotaMutedLeftoverMc(grid, trimester);
      } else if (CSMPlanner.canAssignMc(trimester, plan)) {
        const courses = CSMPlanner.coursesForMcSlot(intakeKey, trimester, plan);
        if (!courses.length) {
          appendEmptySlot(grid, quotaFull ? 'All required micro-credentials selected' : 'Nothing offered this trimester');
        } else if (quotaFull) {
          appendQuotaMutedLeftoverMc(grid, trimester);
        } else {
          appendCourseOptionTiles(grid, courses, null, 'Add micro-credential', (id) => {
            plan.mc[idx] = id;
            if (plan.mcFail) plan.mcFail[idx] = false;
            render();
          });
        }
      } else {
        appendEmptySlot(grid, 'Micro-credential slot');
      }

      td.appendChild(grid);
      finishTriCell(td, trimester, ayGroups);
      return td;
    }

    function buildCareerCatalystCell(trimester, ayGroups) {
      const td = document.createElement('td');
      td.className = 'cell';
      const grid = document.createElement('div');
      grid.className = 'tile-grid';
      const name = CSMPlanner.componentName('wfe_cc');

      if (CSMPlanner.isOnLeave(plan, trimester)) {
        appendEmptySlot(grid, 'On leave — no Career Catalyst this trimester');
        td.appendChild(grid);
        finishTriCell(td, trimester, ayGroups);
        return td;
      }

      const ccRplAt = plan.careerCatalystAt == null ? CSMPlanner.ccRplTrimester(plan) : null;
      if (ccRplAt != null) {
        if (trimester === ccRplAt) {
          const tile = makeTile(`${name}\nvia RPL`, 'wfe_cc', true);
          tile.classList.add('compact');
          addTileSticker(tile, `${data.wfeCcCredits || 10} cr`, 'rpl');
          tile.title = `${name} fulfilled by WFE RPL (${data.wfeCcCredits || 10} cr) in Trimester ${trimester}`;
          grid.appendChild(tile);
        }
        td.appendChild(grid);
        finishTriCell(td, trimester, ayGroups);
        return td;
      }

      if (plan.careerCatalystAt === trimester) {
        const tile = makeTile(name, 'wfe_cc', true);
        tile.title = name + ' — 10 credits — click to remove';
        tile.addEventListener('click', () => {
          plan.careerCatalystAt = null;
          render();
        });
        grid.appendChild(tile);
      } else {
        const tile = makeTile(name, 'wfe_cc', false);
        tile.classList.add('option');
        if (CSMPlanner.canAssignCareerCatalyst(trimester, plan)) {
          tile.title = name + ' — 10 credits — Anytime — click to add';
          tile.addEventListener('click', () => {
            plan.careerCatalystAt = trimester;
            render();
          });
        } else {
          tile.classList.add('slot-muted');
          tile.title = name + ' — 10 credits — slot (not available this trimester)';
        }
        grid.appendChild(tile);
      }

      td.appendChild(grid);
      finishTriCell(td, trimester, ayGroups);
      return td;
    }

    function buildRiweCell(trimester, ayGroups) {
      const td = document.createElement('td');
      td.className = 'cell';
      const grid = document.createElement('div');
      grid.className = 'tile-grid';
      const name = CSMPlanner.componentName('riwe');

      if (CSMPlanner.hasRiweViaRpl && CSMPlanner.hasRiweViaRpl(plan)) {
        if (trimester === CSMPlanner.riweRplTrimester(plan)) {
          const tile = makeTile(`${name}\nvia RPL`, 'riwe', true);
          tile.classList.add('compact');
          tile.title = `${name} covered by WFE RPL (20 cr)`;
          grid.appendChild(tile);
        }
        td.appendChild(grid);
        finishTriCell(td, trimester, ayGroups);
        return td;
      }

      const riweCells = CSMPlanner.riweCellTrimesters(plan, intakeKey);

      if (!riweCells.has(trimester)) {
        td.appendChild(grid);
        finishTriCell(td, trimester, ayGroups);
        return td;
      }

      if (CSMPlanner.isTrimesterBlocked(plan, trimester)) {
        appendEmptySlot(grid, 'Delay trimester — no RIWE this trimester');
        td.appendChild(grid);
        finishTriCell(td, trimester, ayGroups);
        return td;
      }

      if (CSMPlanner.isRiweActiveTrimester(plan, intakeKey, trimester)) {
        const per = CSMPlanner.riweCreditsPerTrimester();
        const tile = makeTile(name, 'riwe', true);
        tile.title = `${name} — ${per} credits this trimester — click to remove`;
        tile.addEventListener('click', () => {
          plan.riweAt = null;
          render();
        });
        grid.appendChild(tile);
      } else if (CSMPlanner.canAssignRiwe(trimester, plan, intakeKey)) {
        const per = CSMPlanner.riweCreditsPerTrimester();
        const tile = makeTile(name, 'riwe', false);
        tile.classList.add('option');
        tile.title = `${name} — ${per} credits × 2 trimesters — click to start here (can defer to a later eligible trimester)`;
        tile.addEventListener('click', () => {
          plan.riweAt = trimester;
          render();
        });
        grid.appendChild(tile);
      } else {
        const tile = makeTile(name, 'riwe', false);
        tile.classList.add('option', 'slot-muted');
        tile.title = `${name} — not available to start this trimester`;
        grid.appendChild(tile);
      }

      td.appendChild(grid);
      finishTriCell(td, trimester, ayGroups);
      return td;
    }

    function buildCapstoneRow(intake, maxT, ayGroups) {
      const tr = document.createElement('tr');
      tr.className = 'capstone-row';
      const label = CSMPlanner.componentName('capstone');
      const capHint = CSMPlanner.componentAvailability('capstone');
      tr.innerHTML = `<td class="row-label">${timelineRowLabel(label, capHint)}</td>`;

      const duration = CSMPlanner.capstoneDurationTrimesters();
      const cells = CSMPlanner.capstoneCellTrimesters(plan, intakeKey, maxT);
      const activeSpan =
        plan.capstoneAt != null || plan.capstone
          ? CSMPlanner.capstoneTrimestersFor(plan, intakeKey, maxT)
          : [];

      for (let t = 1; t <= maxT; t++) {
        const td = document.createElement('td');
        td.className = 'cell';
        const grid = document.createElement('div');
        grid.className = 'tile-grid';

        if (!cells.has(t)) {
          appendEmptySlot(grid, '—');
        } else if (activeSpan.includes(t)) {
          const tile = makeTile(label, 'capstone', true);
          tile.title = `${label} — ${duration} trimesters from T${plan.capstoneAt || activeSpan[0]} — click to clear`;
          tile.addEventListener('click', () => {
            plan.capstoneAt = null;
            plan.capstone = false;
            render();
          });
          grid.appendChild(tile);
        } else if (CSMPlanner.canAssignCapstone(t, plan, intakeKey)) {
          const tile = makeTile(label, 'capstone', false);
          tile.classList.add('option');
          tile.title = `${label} — start here (${duration} trimesters) once eligible`;
          tile.addEventListener('click', () => {
            plan.capstoneAt = t;
            plan.capstone = true;
            render();
          });
          grid.appendChild(tile);
        } else {
          appendEmptySlot(grid, '—');
        }

        td.appendChild(grid);
        finishTriCell(td, t, ayGroups);
        tr.appendChild(td);
        if (t < maxT) tr.appendChild(makeBreakBodyCell());
      }
      return tr;
    }

    function buildComponentRow(label, planKey, trimesters, maxT, kind, ayGroups) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td class="row-label">${escapeHtml(CSMPlanner.rowLabelText(label))}</td>`;
      appendTriColumns(tr, maxT, (t) => {
        const td = document.createElement('td');
        td.className = 'cell';
        if (trimesters.includes(t)) {
          if (!(kind === 'capstone' && !CSMPlanner.canStartCapstone(plan, t))) {
            const grid = document.createElement('div');
            grid.className = 'tile-grid';
            const tile = makeTile(label, kind, plan[planKey]);
            tile.title = label + ' — click to toggle';
            tile.addEventListener('click', () => {
              plan[planKey] = !plan[planKey];
              render();
            });
            if (!plan[planKey]) tile.classList.add('option');
            grid.appendChild(tile);
            td.appendChild(grid);
          }
        }
        finishTriCell(td, t, ayGroups);
        return td;
      });
      return tr;
    }

    function addTileSticker(tile, label, variant) {
      tile.classList.add('has-tile-sticker');
      const sticker = document.createElement('span');
      sticker.className = `tile-sticker tile-sticker--${variant}`;
      sticker.setAttribute('aria-hidden', 'true');
      sticker.textContent = label;
      tile.appendChild(sticker);
    }

    function reattemptStickerLabel(courseId) {
      const attempts = CSMPlanner.countCourseAttempts(plan, courseId);
      return attempts > 1 ? `Attempt ${attempts}` : 'Re-attempt';
    }

    function isCourseOnReattemptTrimester(courseId) {
      if (!plan.reattemptMc) return false;
      for (let i = 0; i < plan.reattemptMc.length; i++) {
        if (plan.reattemptMc[i] === courseId && plan.reattempt && plan.reattempt[i]) return true;
      }
      return false;
    }

    function makeTile(label, kind, selected) {
      const el = document.createElement('div');
      el.className = 'tile ' + kind + (selected ? ' selected' : '');
      el.textContent = CSMPlanner.formatTileLabel(label);
      return el;
    }

    function hideOutcomeMenu() {
      document.querySelectorAll('.outcome-menu').forEach((el) => el.remove());
    }

    function showOutcomeMenu(clientX, clientY, slot, trimester) {
      hideOutcomeMenu();
      const failed = CSMPlanner.isFailedAttempt(plan, trimester, slot);
      const menu = document.createElement('div');
      menu.className = 'outcome-menu';
      menu.setAttribute('role', 'menu');
      menu.innerHTML =
        `<button type="button" class="${failed ? '' : 'active'}" data-outcome="pass">Pass (default)</button>` +
        `<button type="button" class="fail${failed ? ' active' : ''}" data-outcome="fail">Fail</button>`;
      menu.style.left = `${Math.min(clientX, window.innerWidth - 160)}px`;
      menu.style.top = `${Math.min(clientY, window.innerHeight - 90)}px`;
      menu.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-outcome]');
        if (!btn) return;
        CSMPlanner.setSlotFail(plan, slot, trimester, btn.dataset.outcome === 'fail');
        hideOutcomeMenu();
        render();
      });
      document.body.appendChild(menu);
    }

    function bindOutcomeMenu(tile, slot, trimester) {
      tile.title = (tile.title || '') + ' — right-click to set Pass/Fail';
      tile.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showOutcomeMenu(e.clientX, e.clientY, slot, trimester);
      });
    }

    function applyFailVisual(tile, slot, trimester) {
      if (!CSMPlanner.isFailedAttempt(plan, trimester, slot)) return;
      tile.classList.add('outcome-fail');
      addTileSticker(tile, 'Fail', 'fail');
    }

    function updateCatalogViewToggle() {
      document.querySelectorAll('#catalogViewToggle button').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.view === catalogView);
      });
    }

    function renderCatalog() {
      const selected = new Set();
      [plan.mc, plan.reattemptMc, plan.remoduleMc].forEach((arr) => {
        (arr || []).forEach((id) => {
          if (id) selected.add(id);
        });
      });
      (plan.rplMc || []).forEach((id, i) => {
        if (id && CSMPlanner.rplCreditsAt(plan, i + 1) >= (data.mcCredits || 18)) selected.add(id);
      });
      if (CSMPlanner.migrateRplShape) CSMPlanner.migrateRplShape(plan);
      (plan.rplSelections || []).forEach((sels) => {
        (sels || []).forEach((sel) => {
          if (!sel?.courseId) return;
          const c = data.courses.find((x) => x.id === sel.courseId);
          const full = c?.credits || data.mcCredits || 18;
          const got = CSMPlanner.selectionCredits
            ? CSMPlanner.selectionCredits(sel)
            : (sel.credits || 0);
          if (got >= full) selected.add(sel.courseId);
        });
      });
      const hasCc = CSMPlanner.hasCareerCatalystCredit(plan);
      const hasRiwe = plan.riweAt != null || (CSMPlanner.hasRiweViaRpl && CSMPlanner.hasRiweViaRpl(plan));
      const hasCapstone = !!(plan.capstone || plan.capstoneAt != null);
      const takenMc = CSMPlanner.uniqueMcIds(plan);
      const quotaFull = takenMc.size >= (data.mcCount || 0);
      takenMc.forEach((id) => selected.add(id));
      const groups = CSMPlanner.coursesGrouped();
      const labels = data.catalogLabels || {
        foundation: 'Foundation',
        stackable: 'Stackable',
        essentials: 'Essentials',
        wfeSection: 'WFE',
      };
      const ccName = CSMPlanner.componentName('wfe_cc');
      const riweName = CSMPlanner.componentName('riwe');
      const capName = CSMPlanner.componentName('capstone');

      const byMonth = { Sep: [], Jan: [], May: [] };
      groups.stackable.forEach((c) => byMonth[c.intakeMonth].push(c));
      const foundationByMonth = { Sep: [], Jan: [], May: [] };
      groups.foundation.forEach((c) => foundationByMonth[c.intakeMonth].push(c));

      function catalogCardTitle(name) {
        return escapeHtml(CSMPlanner.formatCatalogRefLabel(name));
      }

      function takenTick(on) {
        if (!on || catalogView !== 'available') return '';
        return '<span class="catalog-card-tick" aria-label="Taken" title="Taken">✓</span>';
      }

      function cardCourse(c) {
        const sel = selected.has(c.id);
        const reattempt = isCourseOnReattemptTrimester(c.id);
        const quotaMuted = !sel && quotaFull;
        const sticker = reattempt
          ? `<span class="tile-sticker tile-sticker--reattempt" aria-hidden="true">${escapeHtml(reattemptStickerLabel(c.id))}</span>`
          : '';
        const title = sel
          ? `${c.name} — taken`
          : quotaMuted
            ? `${c.name} — all ${data.mcCount} micro-credentials already planned`
            : c.name;
        const classes = [
          'catalog-card',
          c.category,
          sel ? 'selected catalog-taken' : '',
          reattempt ? 'has-tile-sticker' : '',
          quotaMuted ? 'quota-muted' : '',
        ]
          .filter(Boolean)
          .join(' ');
        return `<div class="${escapeHtml(classes)}" title="${escapeHtml(title)}">
          ${sticker}
          ${takenTick(sel)}
          <span class="catalog-card-title">${catalogCardTitle(c.name)}</span>
          <span class="catalog-card-cr">${c.credits}</span>
        </div>`;
      }

      function cardComponent(kind, on, credits, fullName) {
        const title = on ? `${fullName} — taken` : fullName;
        const classes = ['catalog-card', kind, on ? 'selected catalog-taken' : '']
          .filter(Boolean)
          .join(' ');
        return `<div class="${classes}" title="${escapeHtml(title)}">
          ${takenTick(on)}
          <span class="catalog-card-title">${catalogCardTitle(fullName)}</span>
          <span class="catalog-card-cr">${credits}</span>
        </div>`;
      }

      function intakeColumn(monthKey, title) {
        const foundations = foundationByMonth[monthKey];
        const stackables = byMonth[monthKey];
        let topHtml = '';
        let bottomHtml = '';

        if (foundations.length) {
          topHtml =
            '<div class="catalog-block-top">' +
            `<div class="catalog-section-label foundation-tag">${escapeHtml(labels.foundation)}</div>` +
            foundations.map(cardCourse).join('') +
            '</div>';
        }
        if (stackables.length) {
          const blockClass = foundations.length ? 'catalog-block-bottom' : 'catalog-block-top';
          const section = (label, courses) =>
            courses.length
              ? `<div class="catalog-section-label">${escapeHtml(label)}</div>` + courses.map(cardCourse).join('')
              : '';
          const typed = stackables.some((c) => c.sitType);
          const sections = typed
            ? section(labels.specialised || 'Specialised', stackables.filter((c) => c.sitType !== 'Elective')) +
              section(labels.elective || 'Elective', stackables.filter((c) => c.sitType === 'Elective'))
            : section(labels.stackable, stackables);
          bottomHtml = `<div class="${blockClass}">` + sections + '</div>';
        }

        const body =
          topHtml || bottomHtml
            ? topHtml + bottomHtml
            : '<span class="catalog-empty">—</span>';
        return `<div class="catalog-column">
          <div class="catalog-col-head">${title}</div>
          <div class="catalog-pills">${body}</div>
        </div>`;
      }

      const wfeTopParts = [];
      if (CSMPlanner.hasFeature('wfeCc')) {
        wfeTopParts.push(cardComponent('wfe_cc', hasCc, data.wfeCcCredits, ccName));
      }
      if (CSMPlanner.hasFeature('riwe')) {
        wfeTopParts.push(cardComponent('riwe', hasRiwe, data.riweCredits, riweName));
      }
      const capBlockClass = wfeTopParts.length ? 'catalog-block-bottom' : 'catalog-block-top';
      const capBlock = CSMPlanner.hasFeature('capstone')
        ? `<div class="${capBlockClass}">
            <div class="catalog-section-label">${escapeHtml(labels.capstone || 'Capstone')}</div>
            ${cardComponent('capstone', hasCapstone, data.capstoneCredits, capName)}
          </div>`
        : '';

      const otherColumn = `<div class="catalog-column">
        <div class="catalog-col-head">${escapeHtml(labels.essentials)}</div>
        <div class="catalog-pills">
          ${
            wfeTopParts.length
              ? `<div class="catalog-block-top">
            <div class="catalog-section-label">${escapeHtml(labels.wfeSection)}</div>
            ${wfeTopParts.join('')}
          </div>`
              : ''
          }
          ${capBlock}
        </div>
      </div>`;

      const html = `
        <div class="catalog-matrix catalog-view-${catalogView}">
          ${intakeColumn('Sep', 'Sep')}
          ${intakeColumn('Jan', 'Jan')}
          ${intakeColumn('May', 'May')}
          ${otherColumn}
        </div>`;

      document.getElementById('catalogMatrix').innerHTML = html;
      updateCatalogViewToggle();
    }

    function renderIssues(analysis) {
      const ul = document.getElementById('issuesList');
      const allowedTypes = new Set(['error', 'warn', 'info']);
      const entries = analysis.issues.length ? analysis.issues : [{ msg: 'No issues — plan looks good.' }];
      ul.replaceChildren(...entries.map(({ type, msg }) => {
        const li = document.createElement('li');
        if (type !== undefined) li.className = allowedTypes.has(type) ? type : 'info';
        li.textContent = msg;
        return li;
      }));
    }

    init().catch((e) => {
      const banner = document.createElement('div');
      banner.style.cssText =
        'margin:1rem;padding:1rem;background:#fde8ec;color:#b42318;border-radius:8px;font-weight:600';
      banner.textContent = `Error: ${e && e.message ? e.message : 'Failed to start planner'}`;
      document.body.insertAdjacentElement('afterbegin', banner);
    });

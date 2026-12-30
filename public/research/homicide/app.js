(() => {
  const root = document.querySelector("#study");
  let region = 0,
    mode = 2,
    selected = [0, 3],
    focusRow = -1,
    resizeFlow,
    download;
  const labels = [...root.querySelectorAll("[data-zh]")].map((el) => [
    el,
    el.textContent,
  ]);
  function paint() {
    // Apply internally generated chart geometry via CSSOM under the site's strict CSP.
    for (const el of root.querySelectorAll("[data-paint]")) {
      for (const pair of el.dataset.paint.split(";")) {
        const [key, value] = pair.split(":");
        if (value) el.style.setProperty(key, value);
      }
      el.removeAttribute("data-paint");
    }
  }
  function start() {
    const zh = document.documentElement.lang.startsWith("zh");
    for (const [el, en] of labels) el.textContent = zh ? el.dataset.zh : en;
    document.title = zh
      ? "凶杀案中的分母：当分母改变，结论会变吗？ · 廖天"
      : document.querySelector('meta[property="og:title"]').content;
    root.querySelector("#print-study").onclick = () => window.print();
    const $ = (s) => document.getElementById(s),
      fmt = (n) => n.toLocaleString("en-US"),
      pct = (n) => (isFinite(n) ? (100 * n).toFixed(2) + "%" : "—"),
      mult = (n) => (isFinite(n) ? n.toFixed(2) + "×" : "—"),
      sum = (a) => a.reduce((s, x) => s + x, 0);
    const names = [
        zh ? "黑人" : "Black",
        zh ? "白人" : "White",
        zh ? "西班牙裔" : "Hispanic",
        zh ? "亚裔" : "Asian",
        zh ? "原住民" : "Native",
        zh ? "不明" : "Unknown",
      ],
      colors = [
        "#1b5673",
        "#da6739",
        "#2b968c",
        "#8964ad",
        "#b08b32",
        "#97a4ad",
      ],
      regions = [zh ? "全美" : "U.S.", zh ? "纽约市" : "NYC"],
      years = [2021, 2022, 2023, 2024, 2025];

    function sw(id, k, fn) {
      [...$(id).children].forEach((b, i) => {
        b.classList.toggle("on", i === k);
        b.setAttribute("aria-pressed", i === k);
        b.onclick = () => fn(i);
      });
    }
    function records() {
      return region ? DATA.ny : DATA.us;
    }
    function get(y = 0, r = -1) {
      let a = names.slice(0, 5).map(() => names.map(() => 0));
      for (let [t, o, v, k, n] of records())
        if (o < 5 && (!y || y === t) && (r === -1 || r === k)) a[o][v] += n;
      let rows = a.map(sum),
        cols = names.map((_, j) => sum(a.map((row) => row[j]))),
        N = sum(rows);
      let pop = DATA.pop[region].filter((_, i) => !y || y === years[i]),
        ps = pop[0].map((_, j) => sum(pop.map((row) => row[j])));
      let total = ps.shift();
      return { a, rows, cols, N, p: ps.map((x) => x / total) };
    }
    // The chart can be narrow even in a two-column desktop layout. Use the
    // container width, keeping the original desktop coordinates when they fit.
    const flowWidth = () => {
      const width = $("flow").clientWidth;
      return width && width < 480 ? width : 600;
    };
    let drawnWidth;
    resizeFlow = () => {
      if (flowWidth() === drawnWidth) return;
      const active = document.activeElement?.closest("#flow [data-i]")?.dataset.i;
      flow();
      if (active !== undefined)
        $("flow").querySelector(`[data-i="${active}"]`)?.focus({preventScroll: true});
    };
    function flow() {
      const { a, rows, cols, N } = get();
      const width = flowWidth(), compact = width < 600;
      drawnWidth = width;
      // Gap is independent of the count scale. Maintain room for two lines
      // and a distinct transparent target even for the smallest groups.
      const gap = compact ? 48 : 38, target = compact ? 45 : 38;
      const inset = compact ? 78 : 110, bar = compact ? 5 : 7;
      const label = inset - (compact ? 12 : 18), reach = compact ? inset : 100;
      const top = compact ? 38 : 45, midpoint = width / 2;
      const bands = 275 * width / 600, scale = bands / N;
      const gaps = compact && !cols.at(-1) ? cols.length - 2 : cols.length - 1;
      const height = top + bands + gaps * gap + (compact ? 26 : 32);
      function pos(arr) {
        let h = top;
        return arr.map((n) => {
          let t = h;
          h += n * scale + gap;
          return t;
        });
      }
      let L = pos(rows),
        R = pos(cols),
        l = L.slice(),
        r = R.slice();
      const description = zh ? "按嫌疑人和受害者族裔显示的五年流向图" : "Five-year flows by suspect and victim group";
      let svg = `<svg viewBox="0 0 ${width} ${height}" aria-label="${description}"><g fill="#516974" font-size="${compact ? 13 : 15}"><text x="${label}" y="21" text-anchor="end">${zh ? "嫌疑人" : "Suspect"}</text><text x="${width-label}" y="21">${zh ? "受害者" : "Victim"}</text></g>`;
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 6; j++) {
          let v = a[i][j],
            h = v * scale;
          if (!v) continue;
          svg +=
            '<path fill="' +
            colors[i] +
            '" opacity="' +
            (focusRow < 0
              ? i === j
                ? 0.74
                : 0.43
              : focusRow === i
                ? 0.87
                : 0.06) +
            `" d="M${inset} ${l[i]}C${midpoint-12} ${l[i]} ${midpoint+12} ${r[j]} ${width-inset} ${r[j]}` +
            `v${h}C${midpoint+12} ${r[j]+h} ${midpoint-12} ${l[i]+h} ${inset} ${l[i]+h}Z"><title>` +
            names[i] +
            (zh ? "嫌疑人 / " : " Suspect / ") +
            names[j] +
            (zh ? "受害者 · " : " Victim · ") +
            fmt(v) +
            "</title></path>";
          l[i] += h;
          r[j] += h;
        }
      [rows, cols].forEach((arr, b) =>
        arr.forEach((n, i) => {
          if (!n) return;
          let y = (b ? R : L)[i],
            cy = y + (n * scale) / 2,
            x = b ? width - label : label;
          svg +=
            "<g " +
            (b
              ? ""
              : 'role="button" tabindex="0" data-i="' +
                i +
                '" aria-pressed="' + (focusRow === i) +
                '" aria-label="' + names[i] + ' ' + fmt(n) +
                (zh ? ' · 高亮该嫌疑人组"' : ' · Highlight suspect group"')) +
            '><rect x="' +
            (b ? width - inset : inset - bar) +
            '" y="' +
            y +
            `" width="${bar}" height="` +
            Math.max(1, n * scale) +
            '" fill="' +
            colors[i] +
            '"/><rect x="' +
            (b ? width - reach : 0) +
            `" y="${cy-target/2}" width="${reach}" height="${target}" fill="transparent"/><text text-anchor="` +
            (b ? "start" : "end") +
            '" x="' +
            x +
            '" y="' +
            (cy - 2) +
            `" font-size="${compact ? 13 : 16}" font-weight="600" fill="` +
            (focusRow === i && !b ? "#ac3b17" : "#142c3b") +
            '">' +
            names[i] +
            '</text> <text text-anchor="' +
            (b ? "start" : "end") +
            '" x="' +
            x +
            '" y="' +
            (cy + (compact ? 14 : 17)) +
            `" fill="#466275" font-size="${compact ? 13 : 17}">` +
            fmt(b && focusRow >= 0 ? a[focusRow][i] : n) +
            "</text></g>";
        }),
      );
      $("flow").innerHTML = svg + "</svg>";
      $("flowtitle").textContent =
        regions[region] +
        " · " +
        (region
          ? zh
            ? "受害者记录"
            : "victim records"
          : zh
            ? "单人案件"
            : "single-pair cases") +
        (zh ? "流向" : " · flows");
      $("hint").textContent =
        focusRow < 0
          ? zh
            ? "线带宽度表示数量。选择左侧族裔查看去向。"
            : "Band width shows counts. Select a group on the left to trace its flows."
          : (zh ? "高亮" : "Highlighting ") +
            names[focusRow] +
            (zh
              ? "嫌疑人组，右侧数字为该组受害者人数。"
              : " suspects. Right-hand counts reflect this group.");
      $("flow")
        .querySelectorAll("[data-i]")
        .forEach((el) => {
          el.onclick = () => {
            let i = +el.dataset.i;
            focusRow = focusRow === i ? -1 : i;
            flow();
            // Rendering replaces the SVG. Keep keyboard focus on the same group.
            $('flow').querySelector('[data-i="' + i + '"]')?.focus({preventScroll: true});
          };
          el.onkeydown = (e) => {
            if (["Enter", " "].includes(e.key)) {
              e.preventDefault();
              el.onclick();
            }
          };
        });
      let strangers = get(0, 1).N;
      $("stats").innerHTML = [
        [
          fmt(N),
          region
            ? zh
              ? "嫌疑人族裔已知的受害者"
              : "Victims with a known suspect group"
            : zh
              ? "双方族裔明确的案件"
              : "Cases with both groups known",
        ],
        [fmt(strangers), zh ? "明确为陌生人" : "Recorded strangers"],
        [
          pct(cols[3] / N),
          zh ? "样本中亚裔受害者占比" : "Asian share of victims",
        ],
      ]
        .map(([v, s]) => "<div><b>" + v + "</b><span>" + s + "</span></div>")
        .join("");
    }
    function render() {
      let y = +$("year").value,
        k = +$("rel").value,
        { a, rows, cols, N, p } = get(y, k),
        ctx =
          regions[region] +
          " · " +
          (y || (zh ? "五年" : "Five years")) +
          " · " +
          $("rel").selectedOptions[0].text;
      $("context").textContent =
        ctx +
        " · " +
        fmt(N) +
        (region ? (zh ? " 人" : " records") : zh ? " 起" : " cases");
      sw("modes", mode, (i) => {
        mode = i;
        render();
      });
      let html =
        (zh
          ? "<span>嫌疑人<small>行合计</small></span>"
          : "<span> Suspect<small>Row total</small></span>") +
        names
          .slice(0, 5)
          .map(
            (n, j) => "<span>" + n + "<small>" + pct(p[j]) + "</small></span>",
          )
          .join("");
      let csv = [
        [
          zh ? "地区" : "Region",
          zh ? "年份" : "Year",
          zh ? "关系" : "Relationship",
          zh ? "嫌疑人" : " Suspect",
          zh ? "受害者" : " Victim",
          zh ? "记录数" : "Count",
          zh ? "行合计" : "Row total",
          zh ? "行占比" : "Row share",
          zh ? "人口占比" : "Population",
          zh ? "倍数" : "Multiple",
        ],
      ];
      a.forEach((row, i) => {
        html +=
          "<span>" + names[i] + "<small>" + fmt(rows[i]) + "</small></span>";
        row.forEach((n, j) => {
          let f = n / rows[i],
            b = f / p[j],
            v = [fmt(n), pct(f), mult(b)][mode];
          csv.push([
            regions[region],
            y || "2021-2025",
            $("rel").selectedOptions[0].text,
            names[i],
            names[j],
            n,
            rows[i],
            pct(f),
            pct(p[j]),
            mult(b),
          ]);
          if (j === 5) return;
          let z =
            mode === 2
              ? Math.min(1, Math.abs(Math.log2(b || 0.01)) / 3)
              : mode === 1
                ? f
                : Math.sqrt(n / (Math.max(...a.flat()) || 1));
          let style =
            !rows[i] || !n
              ? "var(--faint)"
              : mode === 2 && b > 1
                ? "rgba(217,93,41," + (0.1 + 0.46 * z) + ")"
                : "rgba(36,112,147," + (0.09 + 0.42 * z) + ")";
          const primary = rows[i] ? v : "—";
          const secondary = mode === 0 ? pct(f) : fmt(n);
          const active = selected[0] === i && selected[1] === j;
          html +=
            '<button data-key="' +
            i +
            j +
            '" aria-pressed="' + active +
            '" aria-label="' + primary + " " + secondary + " · " +
            names[i] +
            (zh ? "嫌疑人，" : " suspects, ") +
            names[j] +
            (zh ? "受害者" : " victims") +
            '" data-paint="background:' +
            style +
            '" class="' +
            (active ? "active" : "") +
            '">' +
            primary +
            " <small>" +
            secondary +
            "</small></button>";
        });
      });
      $("matrix").innerHTML = html;
      $("matrix")
        .querySelectorAll("button")
        .forEach(
          (b) =>
            (b.onclick = () => {
              selected = b.dataset.key.split("").map(Number);
              render();
              $("matrix")
                .querySelector(".active")
                .focus({ preventScroll: true });
            }),
        );
      let [i, j] = selected,
        n = a[i][j],
        f = n / rows[i];
      $("calc").innerHTML =
        "<b>" +
        names[i] +
        (zh ? "嫌疑人组 · " : " suspects · ") +
        names[j] +
        (zh ? "受害者</b><br>" : " Victim</b><br>") +
        (rows[i]
          ? fmt(n) +
            " ÷ " +
            fmt(rows[i]) +
            " = " +
            pct(f) +
            "　｜　" +
            pct(f) +
            " ÷ " +
            pct(p[j]) +
            " = <b>" +
            mult(f / p[j]) +
            "</b>" +
            (n < 10
              ? zh
                ? "　样本不足 10 人，请谨慎解读。"
                : "　Fewer than 10 records. Interpret cautiously."
              : "")
          : zh
            ? "无可用记录，无法计算。"
            : "No records for this calculation.");
      $("note").textContent =
        (mode === 2
          ? zh
            ? "橙色高于人口基准，蓝色低于基准。"
            : "Orange is above the benchmark and blue below. "
          : zh
            ? "蓝色越深，数值越大。"
            : "Darker blue indicates larger values. ") +
        (zh
          ? "列标题下为人口占比。灰色表示零或无数据。"
          : "Column labels show population shares. Gray means zero or missing. ") +
        (cols[5]
          ? (zh ? "有 " : "Includes ") +
            cols[5] +
            (zh
              ? " 名受害者族裔未知，计入行合计。"
              : "  victims with unknown group in row totals. ")
          : "") +
        (zh ? "亚裔含太平洋岛裔。" : "Asian includes Pacific Islanders. ") +
        (region
          ? zh
            ? "纽约按受害者计数，按第一嫌疑人分组。"
            : "NYC counts victims by first suspect."
          : zh
            ? "全美仅含单一嫌疑人和单一受害者。"
            : "U.S. cases have one suspect and one victim.");
      download = () => {
        let u = URL.createObjectURL(
          new Blob(
            [
              "\ufeff" +
                csv
                  .map((row) =>
                    row.map((x) => JSON.stringify(String(x))).join(","),
                  )
                  .join("\r\n"),
            ],
            { type: "text/csv;charset=utf-8" },
          ),
        );
        let a = document.createElement("a");
        a.href = u;
        a.download = ctx + ".csv";
        a.click();
        setTimeout(() => URL.revokeObjectURL(u), 1000);
      };
      $("bars").innerHTML = p
        .map(
          (v, i) =>
            '<div class="bar">' +
            names[i] +
            "<div>" +
            [v, rows[i] / N, cols[i] / N]
              .map(
                (x, k) =>
                  '<div><i data-paint="background:' +
                  ["#93a6ae", "#236886", "#db6a41"][k] +
                  ";width:" +
                  (x || 0) * 70 +
                  '%"></i>' +
                  pct(x) +
                  "</div>",
              )
              .join("") +
            "</div></div>",
        )
        .join("");
      paint();
    }
    function setRegion(i) {
      region = i;
      focusRow = -1;
      for (let id of ["places", "regional"]) sw(id, i, setRegion);
      flow();
      render();
      summaryTable();
      $("trend").innerHTML = years
        .map((y) => {
          let a = [1, 0, 2].map((k) =>
            sum(
             records()
                .filter((x) => x[0] === y && x[3] === k)
                .map((x) => x[4]),
            ),
          );
          return (
            '<div class="tr">' +
            y +
            "<div>" +
            a
              .map(
                (v, i) =>
                  '<i title="' +
                  v +
                  '" data-paint="width:' +
                  (v / sum(a)) * 100 +
                  "%;background:" +
                  ["#db6a41", "#236886", "#c8d5db"][i] +
                  '"></i>',
              )
              .join("") +
            "</div><span>" +
            a[2] +
            " / " +
            sum(a) +
            (zh ? " 不明</span></div>" : " Unknown</span></div>")
          );
        })
        .join("");
      $("warning").textContent = region
        ? zh
          ? "纽约市全部 2,008 条记录中，1,210 条关系不明。2025 年仅 8 条标明陌生人，另有 261 条关系不明，不能把标注数量的减少直接解释为犯罪下降。"
          : "Of NYC’s 2,008 records, 1,210 relationships were unknown. In 2025 only 8 were labeled strangers and 261 were unknown. Fewer labels do not establish a decline in crime."
        : zh
          ? "全美入选的 26,152 起案件中，6,540 起关系不明。各年度上报警局和记录完整度会变化。该图固定展示五年，不受上方年份和关系筛选影响。"
          : "Of 26,152 included U.S. cases, 6,540 relationships were unknown. Coverage and reporting agencies vary. This five-year chart ignores year and relationship filters.";
      paint();
    }
    $("rel").onchange = render;
    $("csv").onclick = () => download();
    $("reset").onclick = () => {
      focusRow = -1;
      flow();
    };
    setRegion(region);
    function ci(n, t) {
      let z = 1.95996,
        p = n / t,
        d = 1 + (z * z) / t,
        m = (p + (z * z) / 2 / t) / d,
        w = (z * Math.sqrt((p * (1 - p)) / t + (z * z) / 4 / t / t)) / d;
      return [m - w, m + w];
    }
    $("intervals").innerHTML = [
      [
        [112, 13725, 129, 11714, ".023"],
        [41, 1832, 24, 1393, ".315"],
      ],
      [
        [25, 924, 13, 526, ".865"],
        [13, 124, 4, 74, ".297"],
      ],
    ]
      .map((g, i) => {
        let max = i ? 0.2 : 0.04;
        return (
          "<article><h3>" +
          regions[i] +
          "</h3>" +
          g
            .map(
              ([a, b, c, d, p], j) =>
                "<h4>" +
                (j
                  ? zh
                    ? "陌生人"
                    : "Strangers"
                  : zh
                    ? "全部关系"
                    : "All relationships") +
                '　<small data-paint="display:inline">p = 0' +
                p +
                "</small></h4>" +
                [
                  [a, b],
                  [c, d],
                ]
                  .map(([n, t], k) => {
                    let [l, r] = ci(n, t),
                      color = k ? "#21736b" : "#c65124";
                    return (
                      '<div class="row"><span>' +
                      (k
                        ? zh
                          ? "白人及西班牙裔"
                          : "White + Hispanic"
                        : zh
                          ? "黑人"
                          : "Black") +
                      "</span><b>" +
                      pct(n / t) +
                      '</b></div><svg viewBox="0 0 400 27"><path d="M0 14H400" stroke="#dbe4e8"/><path d="M' +
                      (l / max) * 400 +
                      " 14H" +
                      (r / max) * 400 +
                      '" stroke="' +
                      color +
                      '" stroke-width="4"/><circle cx="' +
                      (n / t / max) * 400 +
                      '" cy="14" r="7" fill="' +
                      color +
                      '" stroke="white" stroke-width="2"/></svg><small>' +
                      fmt(n) +
                      " / " +
                      fmt(t) +
                      (zh ? "　95% 区间 " : "　95% interval ") +
                      pct(l) +
                      " – " +
                      pct(r) +
                      "</small>"
                    );
                  })
                  .join(""),
            )
            .join("") +
          (zh ? "<br><small>横轴 0 至 " : "<br><small>Scale 0 to ") +
          max * 100 +
          (zh
            ? "%　·　点为占比，线为区间</small></article>"
            : "%　·　Point = share, line = interval</small></article>")
        );
      })
      .join("");
    $("local").innerHTML = DATA.checks
      .map(
        ([n, k, e, p], i) =>
          "<article><h3>" +
          regions[i] +
          " · " +
          (i
            ? zh
              ? "行政区及年份"
              : "Borough × year"
            : zh
              ? "警局辖区"
              : "Reporting agency") +
          "</h3>" +
          [
            [zh ? "实际" : "Observed", k],
            [zh ? "预期" : "Expected", e],
          ]
            .map(
              ([label, v], j) =>
                "<div>" +
                label +
                "　<b>" +
                v +
                (zh
                  ? ' 起</b><div data-paint="height:14px;margin:5px 0 12px;background:'
                  : ' cases</b><div data-paint="height:14px;margin:5px 0 12px;background:') +
                (j ? "#92a8b3" : "#226988") +
                ";width:" +
                (v / (i ? 16 : 40)) * 100 +
                '%"></div></div>',
            )
            .join("") +
          (zh ? "<small>黑人嫌疑人组 " : "<small>Black suspects ") +
          fmt(n) +
          (zh ? " 起　·　单侧 p = " : " cases　·　one-sided p = ") +
          p +
          "</small></article>",
      )
      .join("");
    $("repeat").oninput = () => {
      let v = +$("repeat").value;
      $("times").textContent = v;
      $("simulation").innerHTML = [
        [zh ? "案件占比" : "Incident share", 0.01],
        [zh ? "曝光占比" : "Impression share", v / (99 + v)],
      ]
        .map(
          ([s, x]) =>
            s +
            "　<b>" +
            pct(x) +
            '</b><div><i data-paint="width:' +
            x * 100 +
            '%"></i></div>',
        )
        .join("");

      paint();
    };
    $("repeat").oninput();
    $("audit").innerHTML =
      (zh
        ? "<table><tr><th>年份</th><th>单人案件</th><th>双方种族已知</th><th>最终纳入</th></tr>"
        : "<table><tr><th>Year</th><th>single-pair cases</th><th>Both races known</th><th>Included</th></tr>") +
      years
        .map(
          (y, i) =>
            "<tr>" +
            [
              y,
              ...DATA.coverage[i],
              sum(DATA.us.filter((x) => x[0] == y).map((x) => x[4])),
            ]
              .map((n) => "<td>" + n + "</td>")
              .join("") +
            "</tr>",
        )
        .join("") +
      "</table>";
    function summaryTable() {
      let y = +$("year").value,
        { rows, p } = get(y),
        nums = region
          ? names
              .slice(0, 5)
              .map((_, i) =>
                sum(
                  DATA.byyear
                    .filter((_, j) => !y || years[j] === y)
                    .map((t) => t[i]),
                ),
              )
          : rows,
        total = sum(nums);
      $("summaryTable").innerHTML =
        '<p class="small">' +
        regions[region] +
        " · " +
        (y || "2021–2025") +
        (zh ? " · 全部关系，共 " : " · All relationships, ") +
        fmt(total) +
        (zh
          ? " 起。此表随地区和年份改变，固定包含所有关系。"
          : " cases. This table follows year and region only. ") +
        (region
          ? zh
            ? "每案只计算一次，按警方列出的第一嫌疑人归类。"
            : "Each case counts once under the first listed suspect."
          : zh
            ? "单一嫌疑人与单一受害者，每条记录对应一起案件。"
            : "One suspect and one victim per case.") +
        (zh
          ? "</p><table><tr><th>嫌疑人</th><th>案件数</th><th>案件占比</th><th>人口占比</th><th>倍数</th></tr>"
          : "</p><table><tr><th> Suspect</th><th>Cases</th><th>Incident share</th><th>Population</th><th>Multiple</th></tr>") +
        nums
          .map(
            (n, i) =>
              "<tr><td>" +
              names[i] +
              "</td><td>" +
              fmt(n) +
              "</td><td>" +
              pct(n / total) +
              "</td><td>" +
              pct(p[i]) +
              "</td><td><b>" +
              mult(n / total / p[i]) +
              "</b></td></tr>",
          )
          .join("") +
        (zh
          ? '</table><p class="small">倍数以该组案件占比除以人口占比。地域集中会放大这个数字。例如全国原住民人口占比不足 1%，用全国平均代替某个社区的人口结构，可能严重低估实际接触机会。</p>'
          : '</table><p class="small">Divide each incident share by its population share. Geographic concentration can inflate multiples. Native people make up less than 1% nationally. National averages can understate local opportunities for contact.</p>');
    }
    $("year").onchange = () => {
      render();
      summaryTable();
    };

    paint();
  }
  document.addEventListener("tl:language", () => queueMicrotask(start));
  start();
  const pan = root.querySelector(".pan"),
    swipe = root.querySelector(".swipe");
  // Show the hint only while the table really overflows.
  const hint = () => (swipe.hidden = pan.scrollWidth <= pan.clientWidth);
  addEventListener("resize", hint);
  if (window.ResizeObserver) {
    let frame;
    new ResizeObserver(() => {
      // The replacement SVG can change the observed height. Leave this
      // notification cycle and measure the latest width once per frame.
      if (frame !== undefined) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        resizeFlow();
      });
    }).observe(root.querySelector("#flow"));
  } else {
    addEventListener("resize", () => resizeFlow());
  }
  addEventListener("load", () => {
    hint();
    // Start with the preselected cell in view on narrow screens. No-op when it fits.
    pan.scrollLeft +=
      pan.querySelector(".active").getBoundingClientRect().right -
      pan.getBoundingClientRect().right +
      6;
  });
})();

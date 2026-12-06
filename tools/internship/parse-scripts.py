# Turn the internship script (汐尾村研究實習計畫, a Markdown document kept outside this repository) into
# village-intern-data.js, the data the game builds its twenty cases from.
#   python3 -I tools/internship/parse-scripts.py <script.md> village-intern-data.js
# Every case follows one seventeen-section template. Each section is read into named fields, keeping the
# script's lines verbatim, and the parser stops with an error on any paragraph it cannot place or any
# section whose quotes do not match the template, so a changed script cannot slip through half-read.
# Notes for the teacher (教師與編劇用, 導演提示, 館員備註, 教師解說) are read to place lines, then left out of the output.
import json, re, sys

SRC, OUT = sys.argv[1], sys.argv[2]
text = open(SRC, encoding="utf-8").read()


def quotes(s):
    """Top-level 「…」 quotes in order, allowing 「…」 nested inside a quote."""
    out, depth, start = [], 0, 0
    for i, c in enumerate(s):
        if c == "「":
            if depth == 0:
                start = i + 1
            depth += 1
        elif c == "」":
            depth -= 1
            if depth == 0:
                out.append(s[start:i])
            assert depth >= 0, s
    assert depth == 0, s
    return out


def lines_of(s):
    """**Speaker**　「…」 pairs, with any bare text left over after the quote."""
    out = []
    for m in re.finditer(r"\*\*([^*]+?)\*\*\s*「", s):
        who, i, depth = m.group(1), m.end() - 1, 0
        for j in range(i, len(s)):
            depth += (s[j] == "「") - (s[j] == "」")
            if depth == 0:
                out.append({"who": who, "say": s[i + 1:j]})
                break
    return out


def tail_after_last_quote(s):
    depth, last = 0, -1
    for i, c in enumerate(s):
        depth += (c == "「") - (c == "」")
        if c == "」" and depth == 0:
            last = i
    return s[last + 1:].strip(" 　") if last >= 0 else s


class Fail(Exception):
    pass


def need(cond, what, ctx):
    if not cond:
        raise Fail(f"{what}: {ctx[:160]}")


# ---------------- Split the document ----------------
cases_src = re.split(r"^# (?=[MT]\d\d　)", text, flags=re.M)
intro_src, cases_src = cases_src[0], cases_src[1:]
last = cases_src[-1]
cut = last.index("## 六、")
cases_src[-1], after_src = last[:cut], last[cut:]


def paragraphs(block):
    paras = []
    for p in re.split(r"\n\s*\n", block):
        p = p.strip()
        if not p or p == "---" or re.fullmatch(r"（圖檔見配套資料包，[^）]*）", p):
            continue
        paras.extend(x.strip() for x in p.split("\n") if x.strip()) if p.startswith("- ") else paras.append(p)
    return paras


def sections(body):
    out, cur = {}, None
    for line in body.split("\n"):
        m = re.match(r"^(##+) (\S+(?: 至 \d\d)?)　(.*)$", line)
        if m:
            key = m.group(2).replace(" 至 ", "-")
            title, _, cost = m.group(3).partition("｜")
            cur = out[key] = {"title": title, "cost": cost, "body": ""}
            continue
        if cur is not None:
            cur["body"] += line + "\n"
        else:
            out.setdefault("_head", {"body": ""})["body"] += line + "\n"
    return out


def misread(t, reply):
    m = re.fullmatch(r"甲版的(.+?)，或乙版的 ?(.+)", t)
    return {"A": m.group(1), "B": m.group(2), "reply": reply} if m else {"A": t, "B": t, "reply": reply}


def parse_case(src):
    head_line, _, body = src.partition("\n")
    cid, title = head_line.split("　", 1)
    S = sections(body)
    keys = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "09b", "10", "11-13", "14", "15", "16-17", "18", "19"]
    need(list(k for k in S if k != "_head") == keys, "section list " + cid, str(list(S)))
    c = {"id": cid, "title": title, "teacher": {}}
    P = {k: paragraphs(v["body"]) for k, v in S.items()}
    used = {k: set() for k in P}

    def take(k, i):
        used[k].add(i)
        return P[k][i]

    def find(k, prefix, many=False):
        hits = [i for i, p in enumerate(P[k]) if p.startswith(prefix)]
        need(hits if many else len(hits) == 1, f"{cid} {k} expects {'some' if many else 'one'} '{prefix}'", " | ".join(P[k]))
        return [take(k, i) for i in hits] if many else take(k, hits[0])

    # Head: the cast line for teachers and the opening prop.
    h = find("_head", "**教師與編劇用。**")
    c["teacher"]["cast"] = h.split("**", 2)[2].strip()
    m = re.match(r"\*\*教師與編劇用。\*\* (\S+?)，(.+?)。(\S+?)，(.+?)。由(\S+?)帶教，(\S+?)保管醫院材料，(\S+?)負責查文獻。(\S+?)為建議夥伴。", h)
    need(m, cid + " cast line", h)
    c["client"], c["clientRole"], c["informant"], c["informantRole"] = m.group(1), m.group(2), m.group(3), m.group(4)
    c["mentor"], c["hospital"], c["librarian"], c["prof"] = m.group(5), m.group(6), m.group(7), m.group(8)
    find("_head", "起始單")
    prop = find("_head", "**開場道具**")
    m = re.search(r"圖鑑第 (\d+) 排第 (\d+) 件，(.+?)。", prop)
    need(m, cid + " prop", prop)
    c["prop"] = m.group(3)

    # 01: the scene, a bystander and the client, then three openings.
    s = S["01"]
    c["place"] = s["title"]
    c["s01"] = {"scene": take("01", 0)}
    lines = [lines_of(take("01", i))[0] for i in (1, 2)]
    need(lines[1]["who"] == c["client"], cid + " 01 client line", str(lines))
    c["s01"]["bystander"], c["s01"]["ask"] = lines[0], lines[1]["say"]
    opts = find("01", "- **實習生**", True)
    need(len(opts) == 3, cid + " 01 options", str(opts))
    c["s01"]["opts"] = [{"say": lines_of(o)[0]["say"], "reply": lines_of(o)[1]["say"], "note": tail_after_last_quote(o)} for o in opts]
    c["s01"]["opts"][2]["note"] = opts[2].split("」", 2)[-1].strip(" 　")

    # 02: consent.
    a, b = (lines_of(take("02", i))[0] for i in (0, 1))
    need(a["who"] == "實習生" and b["who"] == c["client"], cid + " 02", str((a, b)))
    rest = take("02", 2)
    q = quotes(rest)
    need(len(q) == 2, cid + " 02 notes", rest)
    c["s02"] = {"say": a["say"], "reply": b["say"], "remind": q[0], "guardian": q[1]}

    # 03: the mentor, three routes, and the technician's reminder when a station is missing.
    l = lines_of(take("03", 0))[0]
    need(l["who"] == c["mentor"], cid + " 03 mentor", str(l))
    routes = find("03", "- **實習生**", True)
    need(len(routes) == 3, cid + " 03 routes", str(routes))
    c["s03"] = {"say": l["say"], "routes": [{"say": lines_of(r)[0]["say"], "reply": lines_of(r)[1]["say"]} for r in routes]}
    m = re.search(r"我要先問(\S+?)，查(\S+?)。」", routes[0])
    need(m and m.group(1) == c["informant"], cid + " 03 field route", routes[0])
    c["fieldThing"] = m.group(2)
    rem = find("03", "第一次到各地才計費。")
    q = quotes(rem)
    need(len(q) == 1, cid + " 03 reminder", rem)
    c["s03"]["missing"] = q[0]

    # 04: the field site.
    c["fieldPlace"] = S["04"]["title"]
    a, b = (lines_of(take("04", i))[0] for i in (0, 1))
    need(b["who"] == c["informant"], cid + " 04 informant", str(b))
    rev = take("04", 2)
    q = quotes(rev)
    need(rev.startswith("揭示 04 證詞與圖。") and len(q) == 4, cid + " 04 reveal", rev)
    # q[1] is the answer key for the teacher; it is not shipped.
    c["s04"] = {"local": a, "say": b["say"], "ask": q[0], "after": q[2], "card": q[3]}

    # 05: the misleading reading.
    a, b = (lines_of(take("05", i))[0] for i in (0, 1))
    opts = find("05", "- **實習生**", True)
    need(len(opts) == 2, cid + " 05 options", str(opts))
    rest = find("05", "若當事人已聽過錯誤說法")
    q = quotes(rest)
    need(len(q) == 2, cid + " 05 retraction", rest)
    c["s05"] = {"wrong": a["say"], "reply": b["say"], "opts": [lines_of(o)[0]["say"] for o in opts], "retract": q[0], "thanks": q[1]}

    # 06: the clinic and the hospital.
    a = lines_of(take("06", 0))[0]
    need(a["who"] == "美玲", cid + " 06 clinic", str(a))
    opts = [take("06", i) for i in (1, 2)]
    # Usually both versions start from the same record; where they do not, each version has its own record
    # and its own correct reading, and a misreading can name one version's answer given in the other.
    hit = [i for i, p in enumerate(P["06"]) if p.startswith("兩版初始原件相同") or p.startswith("甲版原件為")]
    need(len(hit) == 1, cid + " 06 original", " | ".join(P["06"]))
    orig = take("06", hit[0])
    q = quotes(orig)
    if orig.startswith("兩版初始原件相同"):
        need(len(q) == 2, cid + " 06 original", orig)
        original, read = {"A": q[0], "B": q[0]}, {"A": q[1], "B": q[1]}
    else:
        m = re.search(r"甲版為 ?(.+?)，乙版為 ?(.+?)。", orig)
        need(len(q) == 2 and m, cid + " 06 original by version", orig)
        original, read = {"A": q[0], "B": q[1]}, {"A": m.group(1), "B": m.group(2)}
    picks = find("06", "- 選「", True)
    good = find("06", "- 判讀有據時")
    need(len(picks) == 2, cid + " 06 misreads", str(picks))
    c["s06"] = {"clinic": a["say"], "summary": {"say": lines_of(opts[0])[0]["say"], "reply": lines_of(opts[0])[1]["say"]},
                "full": {"say": lines_of(opts[1])[0]["say"], "reply": lines_of(opts[1])[1]["say"]},
                "original": original, "read": read,
                "misreads": [misread(quotes(p)[0], lines_of(p)[0]["say"]) for p in picks],
                "good": lines_of(good)[0]["say"]}
    need(lines_of(opts[1])[1]["who"] == c["hospital"], cid + " 06 hospital staff", opts[1])

    # 07: checking the original again.
    first = take("07", 0)
    l = lines_of(first)
    need(len(l) == 2 and l[1]["who"] == c["hospital"], cid + " 07", first)
    rest = take("07", 1)
    q = quotes(rest)
    need(len(q) == 1, cid + " 07 hint", rest)
    c["s07"] = {"say": l[0]["say"], "reply": l[1]["say"], "hint": q[0]}

    # 08: the library.
    a = take("08", 0)
    l = lines_of(a)[0]
    need(l["who"] == c["librarian"], cid + " 08 librarian", a)
    opts = find("08", "- **實習生**", True)
    need(len(opts) == 3, cid + " 08 options", str(opts))
    lend = find("08", "**出借內容**")
    m = re.match(r"\*\*出借內容\*\*　館藏摘記　(.+?)　\*\*" + re.escape(c["librarian"]) + r"\*\*　「(.+)」$", lend)
    need(m, cid + " 08 lend", lend)
    c["teacher"]["library"] = find("08", "**館員備註**").split("　", 1)[1]
    c["s08"] = {"say": l["say"], "opts": [{"say": lines_of(o)[0]["say"], "reply": lines_of(o)[1]["say"]} for o in opts],
                "lend": m.group(1), "lendSay": m.group(2)}

    # 09: the optional side trip.
    c["sidePlace"] = S["09"]["title"]
    sc = take("09", 0)
    q = quotes(sc)
    need(sc.startswith("**實習生**") and len(q) == 1, cid + " 09 scene", sc)
    l = lines_of(take("09", 1))[0]
    picks = find("09", "- 選「", True)
    need(len(picks) == 3, cid + " 09 picks", str(picks))
    ret = find("09", "發 支線回件。")
    need("帶教者核對" in ret, cid + " 09 return", ret)
    rq = quotes(ret.split("帶教者核對", 1)[1])
    need(len(rq) == 2 and rq[0] == rq[1], cid + " 09 return", ret)
    ask = re.search(r"玩家把一個新問題交給(\S+?)，回 06 查證", picks[1])
    need(ask and "取回現場憑據" in picks[0] and "不給旁證" in picks[2], cid + " 09 pick outcomes", str(picks))
    cost = re.search(r"選修，加 (\d) 格", S["09"]["cost"])
    need(cost, cid + " 09 cost", S["09"]["cost"])
    c["s09"] = {"say": q[0], "scene": tail_after_last_quote(sc), "local": l, "cost": int(cost.group(1)), "ask": ask.group(1),
                "picks": [{"t": quotes(p)[0], "reply": lines_of(p)[0]["say"]} for p in picks],
                "result": ret.split("。", 1)[1].split("帶教者核對")[0].strip(), "check": rq[0]}

    # 09b: the turn before the institute.
    c["s09b"] = {"title": S["09b"]["title"]}
    first = take("09b", 0)
    l = lines_of(first)
    need(first.startswith("三地憑據到齊後，發 現場追問。") and len(l) == 1, cid + " 09b ask", first)
    c["s09b"]["who"], c["s09b"]["say"] = l[0]["who"], l[0]["say"]
    c["teacher"]["turn"] = take("09b", 1)
    b = find("09b", "- ", True)
    need(len(b) == 3, cid + " 09b bullets", str(b))
    c["s09b"]["right"], c["s09b"]["wrong"], c["s09b"]["side"] = (lines_of(x)[0]["say"] for x in b)
    # Where a wrong answer sends the player back to: the field visit unless the turn names another stop.
    back = re.search(r"回(站牌|[^。，、「」\s]{2,4}?)(查|請|更正|核對)", c["teacher"]["turn"])
    where = back.group(1).replace("站牌", "公車站") if back else ""
    c["s09b"]["back"] = "side" if where and where in c["sidePlace"] else "entry" if where and where in c["place"] else "field"
    need(not where or c["s09b"]["back"] != "field" or where in c["fieldPlace"], cid + " 09b return stop " + where, c["teacher"]["turn"])

    # 10: the sealed prediction.
    first = take("10", 0)
    q = quotes(first)
    need(len(q) == 1 and "何小滿" in first, cid + " 10", first)
    pr = take("10", 1)
    pq = quotes(pr)
    need(len(pq) == 6, cid + " 10 options", pr)
    c["s10"] = {"say": q[0], "claim": quotes(q[0])[0] if quotes(q[0]) else re.search(r"『(.+?)』", q[0]).group(1),
                "opts": pq[:3], "replies": pq[3:]}

    # 11 to 13: three experiments.
    exps = []
    for n in ("11", "12", "13"):
        p = find("11-13", f"**{n}｜")
        m = re.match(r"\*\*\d\d｜(.+?)。\*\*", p)
        q = quotes(p)
        exps.append({"name": m.group(1), "say": q[0], "reply": q[1], "extra": q[2:]})
    need(len(exps[0]["extra"]) == 1 and len(exps[1]["extra"]) == 1 and len(exps[2]["extra"]) == 1, cid + " 11-13 extras", str(exps))
    c["teacher"]["director"] = find("11-13", "**導演提示**").split("　", 1)[1]
    find("11-13", "**局部結果如何發放。**")
    c["s11"] = exps

    # 14: what the run shows, one row per version.
    a = find("14", "- 甲版圖與讀值")
    b = find("14", "- 乙版圖與讀值")
    l = take("14", [i for i, p in enumerate(P["14"]) if p.startswith("**何小滿**")][0])
    c["s14"] = {"A": a.split("　", 1)[1], "B": b.split("　", 1)[1], "say": quotes(l)[0], "next": quotes(l)[1:3]}
    for v in ("A", "B"):
        m = re.match(r"(.+?)依序為 (.+?)。$", c["s14"][v])
        need(m, cid + " 14 values " + v, c["s14"][v])
        c["s14"][v + "label"] = m.group(1)
        # A reading the record lacks is written 缺 and kept as null.
        c["s14"][v + "values"] = [None if x == "缺" else float(x) for x in re.split(r"、", m.group(2))]

    # 15: the independent record.
    l = lines_of(take("15", 0))[0]
    a = find("15", "- 甲版")
    b = find("15", "- 乙版")
    c["s15"] = {"say": l["say"], "A": lines_of(a)[0]["say"], "B": lines_of(b)[0]["say"],
                "Bcost": int(re.search(r"另加 (\d+) 格", b).group(1)), "repeat": quotes(find("15", "回 14 用原圖重判"))[0]}

    # 16 and 17: the professor's questions and the decision.
    first = take("16-17", 0)
    l = lines_of(first)[0]
    s16 = find("16-17", "- **16 甲**")
    s17 = find("16-17", "- **17 乙**")
    over = find("16-17", "- **過度推論**")
    hold = find("16-17", "- **有理由暫緩**")
    nxt = find("16-17", "- **下一步**")
    oq, nq = quotes(over), quotes(nxt)
    need(len(oq) == 3 and len(nq) == 4, cid + " 16-17", over + nxt)
    oc = re.search(r"首次退件加 (\d) 格", over)
    need(oc, cid + " 16 rejection cost", over)
    c["s16"] = {"who": l["who"], "say": l["say"], "overCost": int(oc.group(1)), "A": quotes(s16)[0], "Aask": quotes(s16)[2], "B": quotes(s17)[0], "Bask": quotes(s17)[2],
                "overreach": oq[0], "overReply": oq[2], "hold": quotes(hold)[0],
                "nextWrong": nq[0], "nextWrongReply": nq[1], "nextRight": nq[2], "nextRightReply": nq[3]}

    # 18: back with the client.
    c["returnPlace"] = S["18"]["title"]
    out = {}
    for tag, key in (("**甲版**", "A"), ("**乙版**", "B"), ("**有限結案**", "limited")):
        p = find("18", tag)
        q = quotes(p)
        need(len(q) == 2, cid + " 18 " + key, p)
        out[key] = {"say": q[0], "reply": q[1]}
    rest = find("18", "若玩家只複誦論文")
    q = quotes(rest)
    need(len(q) == 2, cid + " 18 revisit", rest)
    out["side"] = q[1]
    left = [i for i in range(len(P["18"])) if i not in used["18"]]
    need(len(left) == 1, cid + " 18 closing action", str(P["18"]))
    out["action"] = take("18", left[0])
    c["s18"] = out

    # 19: the closing meeting.
    first = take("19", 0)
    l = lines_of(first)
    need(len(l) == 2, cid + " 19", first)
    deliver = find("19", "交件要求為")
    m = re.search(r"基準 (\d+) 格，同步 (\d+) 格，實地加支線 (\d+) 格，基準加乙版複核與一次退件 (\d+) 格。", deliver)
    need(m, cid + " 19 totals", deliver)
    c["s19"] = {"say": l[0]["say"], "reply": l[1]["say"], "deliver": quotes(deliver)[0],
                "totals": {"base": int(m.group(1)), "sync": int(m.group(2)), "side": int(m.group(3)), "worst": int(m.group(4))}}
    c["teacher"]["explain"] = find("19", "**教師解說**").split("　", 1)[1]
    c["homework"] = find("19", "**課後另發**").split("個人報告　", 1)[1]
    ref = find("19", "**原始研究**")
    m = re.search(r"\[\d+\] (.+?) \[PubMed · PMID (\d+)\]", ref)
    c["paper"] = {"cite": m.group(1), "pmid": m.group(2)}
    find("19", "文獻支持研究問題。")

    # Every paragraph of every section must have been placed.
    for k in P:
        if k in ("_head",):
            continue
        for i, p in enumerate(P[k]):
            if i not in used[k]:
                raise Fail(f"{cid} {k} unplaced paragraph: {p[:120]}")
    return c


cases = []
errors = []
for src in cases_src:
    try:
        cases.append(parse_case(src))
    except Fail as e:
        errors.append(str(e))
if errors:
    sys.exit("Could not read the script:\n  " + "\n  ".join(errors))
assert [c["id"] for c in cases] == [f"M{k:02d}" for k in range(1, 11)] + [f"T{k:02d}" for k in range(1, 11)]

# The opening lines read aloud on the first day, and the lines for pausing, revisiting and the overflow.
opening = lines_of(intro_src[intro_src.index("### 可直接朗讀的開場"):intro_src.index("### 離開、卡關、回訪")])
leave = intro_src[intro_src.index("### 離開、卡關、回訪"):intro_src.index("### 閱讀路線圖")]
lq = quotes(leave)
intro = {"opening": opening, "pause": lq[0], "revisit": lq[1], "overflow": lq[2], "shortcut": lq[3]}
# Notes for teachers and writers stay out of the shipped file: the page source is public.
data = {"intro": intro, "cases": [{k: v for k, v in c.items() if k != "teacher"} for c in cases]}
with open(OUT, "w", encoding="utf-8") as f:
    f.write("// Built by tools/internship/parse-scripts.py from the internship script. Do not edit by hand.\n")
    f.write("(function(root){(root.Village=root.Village||{}).internshipData=")
    json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";})(typeof window!=='undefined'?window:globalThis);\n")
print(f"{len(cases)} cases, {sum(len(json.dumps(c, ensure_ascii=False)) for c in cases) // 1024} KB of case text -> {OUT}")

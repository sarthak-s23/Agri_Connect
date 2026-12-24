"""Unit tests for AgriConnect datasets, translation parity, and local asset integrity."""
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def flatten_keys(obj, prefix=""):
    keys = set()
    for k, v in obj.items():
        full = f"{prefix}.{k}" if prefix else k
        if isinstance(v, dict):
            keys |= flatten_keys(v, full)
        else:
            keys.add(full)
    return keys


def load_json(rel):
    with open(os.path.join(ROOT, rel), "r", encoding="utf-8") as f:
        return json.load(f)


def test_translation_key_parity():
    en = flatten_keys(load_json("data/translations/en.json"))
    mr = flatten_keys(load_json("data/translations/mr.json"))
    hi = flatten_keys(load_json("data/translations/hi.json"))

    assert en == mr, f"MR mismatch! Missing: {en - mr}, Extra: {mr - en}"
    assert en == hi, f"HI mismatch! Missing: {en - hi}, Extra: {hi - en}"
    print(f"[PASS] Translation parity across EN/MR/HI: {len(en)} keys matched 100%.")


def test_data_files_valid():
    crops = load_json("data/crops.json")["crops"]
    assert len(crops) >= 8
    for c in crops:
        for lang in ("en", "mr", "hi"):
            assert c["name"].get(lang), f"Missing name[{lang}] for {c['id']}"
            assert c["shortDesc"].get(lang), f"Missing shortDesc[{lang}] for {c['id']}"
        img_path = os.path.join(ROOT, c["image"])
        assert os.path.exists(img_path), f"Missing image asset: {c['image']}"

    schemes = load_json("data/schemes.json")["schemes"]
    assert len(schemes) >= 6
    for s in schemes:
        assert s["officialUrl"].startswith("https://")
        for lang in ("en", "mr", "hi"):
            assert s["title"].get(lang)
            assert s["documents"].get(lang)

    market = load_json("data/market.json")
    assert market.get("isSampleData") is True
    assert len(market["prices"]) >= 8

    weather = load_json("data/weather.json")
    assert weather.get("isSampleData") is True
    assert len(weather["regions"]) >= 5

    seasonal = load_json("data/seasonal.json")
    assert len(seasonal["seasons"]) == 3
    assert len(seasonal["calendar"]) == 12

    support = load_json("data/support.json")
    assert len(support["faqs"]) >= 5
    print(f"[PASS] All JSON datasets valid: {len(crops)} crops, {len(schemes)} schemes, {len(market['prices'])} prices, {len(weather['regions'])} regions.")


def test_html_i18n_keys_exist():
    en_keys = flatten_keys(load_json("data/translations/en.json"))
    html_files = ["index.html"] + [
        os.path.join("pages", f)
        for f in os.listdir(os.path.join(ROOT, "pages"))
        if f.endswith(".html")
    ]
    missing = []
    for hf in html_files:
        with open(os.path.join(ROOT, hf), "r", encoding="utf-8") as f:
            content = f.read()
        for attr in ("data-i18n", "data-i18n-placeholder", "data-i18n-aria", "data-page-title-key"):
            for m in re.findall(rf'{attr}="([^"]+)"', content):
                if m not in en_keys:
                    missing.append((hf, attr, m))
    assert not missing, f"Missing translation keys referenced in HTML: {missing}"
    print(f"[PASS] All HTML i18n keys verified across {len(html_files)} pages.")


def test_local_script_and_css_refs():
    html_files = ["index.html"] + [
        os.path.join("pages", f)
        for f in os.listdir(os.path.join(ROOT, "pages"))
        if f.endswith(".html")
    ]
    broken = []
    for hf in html_files:
        base_dir = os.path.dirname(os.path.join(ROOT, hf))
        with open(os.path.join(ROOT, hf), "r", encoding="utf-8") as f:
            content = f.read()
        for ref in re.findall(r'(?:src|href)="([^"]+)"', content):
            if ref.startswith(("http://", "https://", "#", "tel:", "mailto:", "data:")):
                continue
            target = ref.split("?")[0].split("#")[0]
            if not target:
                continue
            resolved = os.path.normpath(os.path.join(base_dir, target))
            if not os.path.exists(resolved):
                broken.append((hf, ref))
    assert not broken, f"Broken local refs: {broken}"
    print(f"[PASS] Zero broken local CSS/JS/page links across {len(html_files)} HTML files.")


if __name__ == "__main__":
    test_translation_key_parity()
    test_data_files_valid()
    test_html_i18n_keys_exist()
    test_local_script_and_css_refs()
    print("\nALL UNIT CHECKS PASSED!")

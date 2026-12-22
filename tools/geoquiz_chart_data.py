"""Build Geo-Quiz chart data (src/data/geoquiz-*.json) from the saved aggregate confusion
matrices in ../GEO-QUIZ-Analysis. Writes improved PCA (wrong-answer shares) and confusion-map pairs."""
import json
from pathlib import Path
import numpy as np, pandas as pd
from sklearn.decomposition import PCA
EU = {"Andorra": (42.5, 1.5), "Albania": (41.1, 20.0), "Austria": (47.6, 14.1), "Bosnia and Herzegovina": (44.2, 17.8),
 "Belgium": (50.6, 4.6), "Bulgaria": (42.7, 25.3), "Belarus": (53.7, 28.0), "Switzerland": (46.8, 8.2), "Cyprus": (35.1, 33.2),
 "Czechia": (49.8, 15.5), "Germany": (51.2, 10.4), "Denmark": (56.0, 9.5), "Estonia": (58.7, 25.5), "Spain": (40.2, -3.6),
 "Finland": (63.5, 26.0), "France": (46.6, 2.4), "Greece": (39.3, 22.0), "Croatia": (45.3, 15.8), "Hungary": (47.2, 19.4),
 "Ireland": (53.2, -8.0), "Iceland": (64.9, -18.6), "Italy": (42.8, 12.6), "Liechtenstein": (47.5, 9.2), "Lithuania": (55.3, 23.9),
 "Luxembourg": (49.8, 6.1), "Latvia": (56.9, 24.9), "Malta": (35.9, 14.4), "Monaco": (43.3, 7.0), "Moldova": (47.2, 28.5),
 "Montenegro": (42.8, 19.3), "Macedonia": (41.6, 21.7), "Netherlands": (52.2, 5.5), "Norway": (61.0, 9.0), "Poland": (52.0, 19.4),
 "Portugal": (39.6, -8.0), "Serbia": (44.0, 20.9), "Russia": (56.0, 40.0), "Romania": (45.9, 25.0), "Sweden": (62.0, 15.5),
 "Slovenia": (46.1, 14.8), "Slovakia": (48.7, 19.7), "San Marino": (44.6, 11.6), "The Vatican": (41.4, 13.2),
 "Türkiye / Turkey": (39.0, 35.0), "United Kingdom": (53.5, -2.0), "Ukraine": (49.0, 31.4)}
US = {"Alabama": (32.8, -86.8), "Alaska": (26.5, -116.0), "Arizona": (34.3, -111.7), "Arkansas": (34.9, -92.4), "California": (37.2, -119.5),
 "Colorado": (39.0, -105.5), "Connecticut": (41.6, -72.7), "Delaware": (39.0, -75.5), "Florida": (28.6, -82.4), "Georgia": (32.7, -83.4),
 "Hawaii": (24.5, -104.0), "Idaho": (44.4, -114.6), "Illinois": (40.0, -89.2), "Indiana": (39.9, -86.3), "Iowa": (42.1, -93.5),
 "Kansas": (38.5, -98.4), "Kentucky": (37.5, -85.3), "Louisiana": (31.1, -92.0), "Maine": (45.4, -69.2), "Maryland": (39.0, -76.8),
 "Massachusetts": (42.3, -71.8), "Michigan": (44.3, -85.4), "Minnesota": (46.3, -94.3), "Mississippi": (32.7, -89.7), "Missouri": (38.4, -92.5),
 "Montana": (47.0, -109.6), "Nebraska": (41.5, -99.8), "Nevada": (39.3, -116.6), "New Hampshire": (43.7, -71.6), "New Jersey": (40.2, -74.7),
 "New Mexico": (34.4, -106.1), "New York": (42.9, -75.5), "North Carolina": (35.6, -79.4), "North Dakota": (47.5, -100.5), "Ohio": (40.3, -82.8),
 "Oklahoma": (35.6, -97.5), "Oregon": (43.9, -120.6), "Pennsylvania": (40.9, -77.8), "Rhode Island": (41.7, -71.5), "South Carolina": (33.9, -80.9),
 "South Dakota": (44.4, -100.2), "Tennessee": (35.9, -86.4), "Texas": (31.5, -99.3), "Utah": (39.3, -111.7), "Vermont": (44.1, -72.7),
 "Virginia": (37.5, -78.9), "Washington": (47.4, -120.5), "West Virginia": (38.6, -80.6), "Wisconsin": (44.6, -89.9), "Wyoming": (43.0, -107.5)}
EUC = dict(zip(EU, "AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GR HR HU IE IS IT LI LT LU LV MT MC MD ME MK NL NO PL PT RS RU RO SE SI SK SM VA TR UK UA".split()))
USC = dict(zip(US, "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split()))
MIN_WRONG = 5  # PCA rows need enough wrong answers for their shares to mean something
ROOT = Path(__file__).resolve().parent.parent
SRC = str(ROOT.parent / "GEO-QUIZ-Analysis/5-5-25 Data/PCA/5-5-25-PCA-COMBINED-{}.csv")
OUT = str(ROOT / "src/data/geoquiz-{}.json")
for key, f, cen, codes in [("europe", "EUMAP", EU, EUC), ("us", "USMAP", US, USC)]:
    df = pd.read_csv(SRC.format(f))
    names = df.iloc[:, 0].tolist(); M = df.iloc[:, 1:-4].to_numpy(float)
    assert set(names) == set(cen), set(names) ^ set(cen)
    asked = M.sum(1); correct = np.diag(M)
    O = M.copy(); np.fill_diagonal(O, 0)
    # Improved PCA: each place's wrong answers as shares, so the diagonal can't dominate.
    keep = O.sum(1) >= MIN_WRONG
    R = O[keep] / O[keep].sum(1, keepdims=True)
    pca = PCA(2).fit(R); xy = pca.transform(R)
    kn = [n for n, k in zip(names, keep) if k]
    pts = []
    for n, (a, b) in zip(kn, xy):
        i = names.index(n); row = O[i]; j = int(row.argmax())
        pts.append({"n": n, "x": round(float(a), 4), "y": round(float(b), 4), "p": round(correct[i] / asked[i], 3),
                    "sum": int(asked[i]), "w": [names[j], int(row[j])] if row[j] > 0 else None})
    never = [n for n, k in zip(names, keep) if not k]
    # Confusion pairs, both directions added.
    pairs = []
    for i in range(len(names)):
        for j in range(i + 1, len(names)):
            c = int(O[i, j] + O[j, i])
            if c >= 3: pairs.append({"a": names[i], "b": names[j], "n": c})
    pairs.sort(key=lambda p: -p["n"])
    nodes = [{"n": n, "c": codes[n], "lat": cen[n][0], "lon": cen[n][1], "p": round(correct[i] / asked[i], 3), "sum": int(asked[i])} for i, n in enumerate(names)]
    json.dump({"var": [round(float(v), 3) for v in pca.explained_variance_ratio_], "pts": pts, "never": never,
               "nodes": nodes, "pairs": pairs, "wrong": int(O.sum()), "shown": sum(p["n"] for p in pairs)},
              open(OUT.format(key), "w"))
    print(key, "var", pca.explained_variance_ratio_.round(3), "pairs", len(pairs), "wrong total", int(O.sum()),
          "in shown pairs", sum(p["n"] for p in pairs), "never mistaken", never, "top", pairs[:6])

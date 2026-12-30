# 1. Project Title

**Nagar Netra** — Urban Road & Infrastructure Issue Analytics (B.Tech Data Science Minor Project)

> **Data Notice:** All 40 road issue records used in this project are **deterministic illustrative / synthetic sample data** centered around **Indore, Madhya Pradesh**. They are **not** real-world detections, and this project does **not** claim live YOLOv8 pothole detection or real municipal SLA performance.

---

## 2. Abstract

Nagar Netra is a focused B.Tech Data Science minor project for organizing, visualizing, and analyzing urban road and infrastructure issues such as potholes, garbage accumulation, waterlogging, broken streetlights, road damage, and faded road markings. The project combines two independent workflows built on the same deterministic 40-record illustrative dataset: (1) an interactive **React + Vite** dashboard with **MapLibre GL** GIS mapping and **Recharts** analytics backed by centralized in-memory state, and (2) a reproducible **Python / Jupyter Notebook** pipeline covering data cleaning, exploratory data analysis (EDA), geographic mapping, and **K-Means** spatial clustering.

---

## 3. Introduction

Urban road networks experience recurring surface and civic infrastructure issues. Even when issues are logged, scattered records make it hard to summarize category frequency, prioritize urgent defects, monitor resolution progress, and inspect spatial distribution. Nagar Netra provides a clean analytical interface and notebook workflow demonstrating how structured issue data can be validated, visualized, and explored using standard Data Science tools.

---

## 4. Problem Statement

Municipal and academic demonstrations often lack a clean, consistent, and reproducible structure for analyzing urban road issues:
- Issue categories, priorities, and statuses may be logged inconsistently.
- Missing or malformed coordinates and quality scores distort summaries.
- Dashboard counts and analytical views can drift out of sync when data is duplicated across components.

Nagar Netra addresses these problems with a unified schema, centralized state management in the frontend, and a reproducible CSV-to-Notebook analysis pipeline.

---

## 5. Objectives

1. Define a clean, consistent schema for urban road issue records (`id`, `type`, `latitude`, `longitude`, `priority`, `status`, `confidence`, `quality_score`, `created_at`, `location`, `description`, `observations`).
2. Maintain a single centralized state source in React so KPIs, filters, issue list, detail drawer, MapLibre markers, and Recharts analytics stay synchronized.
3. Export the exact same 40-issue dataset to CSV for reproducible Python analysis.
4. Perform data cleaning, validation, EDA, geographic visualization, and unsupervised K-Means clustering (`k=3`) in Jupyter.
5. Clearly document dataset limitations and avoid unsupported real-world or predictive accuracy claims.

---

## 6. Scope

- **Included:**
  - Interactive React + Vite frontend (`Dashboard` and `Analytics` tabs).
  - MapLibre GL map centered on Indore, Madhya Pradesh.
  - Recharts visualizations (BarChart, Donut PieChart, AreaChart) and dynamic insights.
  - Editable issue status (`Active` / `Resolved`) with `Reset Sample Data`.
  - Reproducible CSV dataset (`data/nagar_netra_issues.csv`).
  - Jupyter notebook (`notebooks/nagar_netra_analysis.ipynb`) with EDA and K-Means clustering.
- **Out of Scope (Not Claimed):**
  - Live backend API / database integration in the active frontend.
  - Live YOLOv8 computer vision or automated pothole detection.
  - Real-world municipal deployment or supervised risk-prediction accuracy.

---

## 7. Technologies Used

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 5, JavaScript (ES Modules), Lucide Icons |
| GIS Mapping | MapLibre GL JS (OpenStreetMap raster tiles) |
| Data Visualization (Web) | Recharts 2 |
| Data Format | CSV (`data/nagar_netra_issues.csv`) |
| Data Science Notebook | Python 3, Jupyter Notebook, pandas, NumPy, Matplotlib, Seaborn, scikit-learn |

---

## 8. System Architecture

The Python analysis workflow and the React frontend are **two separate flows** operating on the same deterministic illustrative dataset. The Jupyter notebook does **not** automatically feed data into the React frontend.

```mermaid
flowchart TD
    subgraph DS["Python Data Analysis Flow"]
        A["Illustrative Dataset (40 issues)"] --> B["CSV Export (data/nagar_netra_issues.csv)"]
        B --> C["Python Data Analysis (Jupyter Notebook)"]
        C --> D["Data Cleaning and EDA"]
        D --> E["Geographic Clustering (K-Means, k=3)"]
    end

    subgraph FE["Frontend Dashboard Flow"]
        F["Sample Dataset (dashboard/src/utils/mockData.js)"] --> G["Centralized React State (App.jsx + api.js)"]
        G --> H["Dashboard and MapLibre GIS Map"]
        G --> I["Recharts Analytics & Insights"]
    end
```

---

## 9. Dataset Description

- **File:** `data/nagar_netra_issues.csv` (exported directly from `dashboard/src/utils/mockData.js`).
- **Nature:** **Illustrative / synthetic sample data** (not real-world detections).
- **Records:** Exactly **40** unique issues (`NN-001` through `NN-040`).
- **Geographic Area:** Plausible coordinates around **Indore, Madhya Pradesh** (`latitude` ~22.67–22.77, `longitude` ~75.81–75.92).
- **Categories (`type`):** `Pothole`, `Garbage`, `Waterlogging`, `Broken Streetlight`, `Road Damage`, `Faded Road Marking`.
- **Priorities (`priority`):** `Low`, `Medium`, `High`, `Critical`.
- **Statuses (`status`):** `Active`, `Resolved`.
- **Scores:** Numeric `confidence` (`68–98`) and `quality_score` (`62–97`).
- **Time Range:** Deterministic `created_at` timestamps spread across ~6 weeks.
- **Observations:** 2–4 unique observation entries per issue stored as JSON in the `observations` column (`observations_count` holds the count).

---

## 10. Methodology

1. **Dataset Construction:** Generate 40 deterministic issues with validated schema and unique coordinates.
2. **Centralized State:** Store and mutate issues only through `dashboard/src/utils/api.js` and React state in `App.jsx`.
3. **CSV Export:** Export the exact `INITIAL_ISSUES` array to `data/nagar_netra_issues.csv` using Node.js.
4. **Cleaning & Validation:** Verify completeness, uniqueness, coordinate bounds, categorical normalization, datetime parsing, and numeric ranges in Python.
5. **EDA & Visualization:** Explore distributions using both Recharts (web) and Matplotlib/Seaborn (notebook).
6. **Unsupervised Clustering:** Standardize coordinates and apply K-Means (`k=3`, `random_state=42`) to group nearby points spatially.

---

## 11. Data Cleaning

In `notebooks/nagar_netra_analysis.ipynb`, cleaning and validation check:
- Missing values per column (`df.isnull().sum()`).
- Duplicate issue IDs (`df["id"].duplicated().sum()`).
- Indore geographic bounding box (`latitude` in `[22.6, 22.9]`, `longitude` in `[75.7, 76.0]`).
- Whitespace trimming on categorical columns (`type`, `priority`, `status`).
- Parsing `created_at` to timezone-aware UTC `datetime`.
- Range checks for `confidence` and `quality_score` (`0–100`).
- Verification of `observations` count per issue (`2–4`).

---

## 12. Exploratory Data Analysis

The notebook generates the following visualizations from `data/nagar_netra_issues.csv`:
- **Issues by Type** (bar chart across all 6 categories).
- **Issues by Priority** (bar chart ordered `Low`, `Medium`, `High`, `Critical`).
- **Issues by Status** (bar chart for `Active` vs `Resolved`).
- **Issues Over Time** (weekly resampled time-series line/area plot).
- **Confidence Score Distribution** (histogram with KDE).
- **Quality Score Distribution** (histogram with KDE).

---

## 13. Geographic Analysis

Both the MapLibre GL dashboard map and the notebook scatter plot display all 40 issue coordinates around Indore, Madhya Pradesh.
- In the dashboard, markers are color-coded by priority (`Critical` red, `High` amber, `Medium` blue, `Low` teal) and switch to emerald (`✓`) when marked `Resolved`.
- In the notebook, points are plotted by `longitude` (X) and `latitude` (Y) and colored by `priority`.

---

## 14. K-Means Clustering

- **Features:** `latitude` and `longitude`.
- **Preprocessing:** `StandardScaler` so both dimensions contribute equally to Euclidean distance.
- **Model:** `KMeans(n_clusters=3, random_state=42, n_init=10)`.
- **Evaluation:** Within-cluster **inertia** and **silhouette score**.
- **Environment Note:** `LOKY_MAX_CPU_COUNT` is set via `os.environ.setdefault(...)` before importing `scikit-learn` to avoid the Windows `joblib`/`loky` physical-core detection `UserWarning`.
- **Interpretation:** Clusters represent spatial proximity of sample points only — **not** actual road risk or defect causality.

---

## 15. Dashboard Features

- **Dark navy sidebar** with exactly two tabs: **Dashboard** and **Analytics**.
- **Header:** Project title (`Nagar Netra`), visible **`Illustrative Sample Data`** badge, and search bar.
- **Three KPI Cards:** `Total Issues`, `Active Issues`, `Resolved Issues`.
- **Filters & Reset:** Priority filter, Issue Type filter, and `Reset Sample Data` button.
- **Interactive MapLibre Map:** Zoom/recenter controls and clickable issue markers that reflect live `Active`/`Resolved` status.
- **Issue List & Detail Drawer:** Click any issue to inspect metadata, observations, and change its status (`Active` ↔ `Resolved`), immediately updating KPIs, markers, list, and analytics.
- **Analytics Tab (Recharts):** Six metric cards (`Total Issues`, `Active Issues`, `Resolved Issues`, `Resolution Rate`, `Avg Confidence`, `Avg Quality Score`), **Issues by Type** (`BarChart`), **Issues by Priority** (`PieChart` donut), **Issues Over Time** (`AreaChart`), and dynamic **Key Data Insights**.

---

## 16. Results and Observations

On the initial illustrative 40-issue dataset:
- **Total Issues:** `40`
- **Active Issues:** `26`
- **Resolved Issues:** `14` (`35.0%` resolution rate)
- **Unique Indore Coordinates:** `40` (no duplicate IDs, zero missing values, zero `NaN` scores)
- **Observations per Issue:** `2–4` unique entries each
- Changing any single `Active` issue to `Resolved` updates counts to `25 Active / 15 Resolved` across Dashboard, Map, List, Detail Drawer, and Analytics while keeping `Total = 40`.
- `Reset Sample Data` restores all 40 issues to their original state.

*(Because these records are synthetic, these figures demonstrate software and analytical correctness rather than real-world urban conditions.)*

---

## 17. Limitations

- **Illustrative Data Only:** 40 synthetic records cannot represent real urban road defect distributions or frequencies.
- **No Real-World Risk Labels:** No supervised classification model is trained and no predictive accuracy is claimed.
- **In-Memory Frontend State:** Status edits reset when the browser page is refreshed (no persistent database connected).
- **Spatial Clustering Caveat:** K-Means groups coordinates by Euclidean proximity, ignoring road network topology, traffic volume, and actual severity.

---

## 18. Future Scope

- Collect verified, real-world municipal road issue data with consistent GPS logging.
- Evaluate optimal `k` using elbow and silhouette analysis on larger real datasets.
- Add persistent database storage (e.g., PostgreSQL/PostGIS) when real deployment is needed.
- Analyze historical resolution times and SLA compliance once verified closure timestamps exist.

---

## 19. Installation and Execution

### Frontend Dashboard
```bash
cd dashboard
npm install
npm run dev
```
Production build:
```bash
cd dashboard
npm run build
```

### Jupyter Notebook
```bash
pip install pandas numpy matplotlib seaborn scikit-learn jupyter
jupyter notebook notebooks/nagar_netra_analysis.ipynb
```
Run **from the project root** (`minor-project/`). The notebook also falls back to `../data/nagar_netra_issues.csv` if launched inside `notebooks/`.

---

## 20. Project Structure

```text
minor-project/
├── dashboard/                     # Active V1 React + Vite frontend
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── App.jsx                # Single React state source of truth
│   │   ├── index.css              # Light workspace, navy sidebar, teal accent
│   │   ├── main.jsx
│   │   ├── components/
│   │   │   ├── AlertPanel.jsx     # Issue list
│   │   │   ├── Analytics.jsx      # Recharts analytics & dynamic insights
│   │   │   ├── GISMap.jsx         # MapLibre GL map (Indore)
│   │   │   ├── Header.jsx         # Title, search, sample data badge
│   │   │   └── IssueDetailDrawer.jsx  # Detail panel with status dropdown
│   │   └── utils/
│   │       ├── api.js             # Centralized in-memory state helpers
│   │       └── mockData.js        # 40 deterministic illustrative issues
│   ├── index.html
│   ├── package.json
│   └── package-lock.json
├── data/
│   └── nagar_netra_issues.csv     # Exact CSV export of the 40 sample issues
├── notebooks/
│   └── nagar_netra_analysis.ipynb # EDA, geographic plot, K-Means clustering
├── docs/
│   ├── architecture.md
│   └── viva_questions.md          # 50 viva Q&A pairs
├── backend/                       # Existing legacy folder (not used by active V1 frontend)
├── edge-ai/                       # Existing legacy folder (not used by active V1 frontend)
└── README.md
```

---

## 21. References

- React Documentation: https://react.dev/
- Vite Documentation: https://vitejs.dev/
- MapLibre GL JS Documentation: https://maplibre.org/maplibre-gl-js/docs/
- Recharts Documentation: https://recharts.org/
- pandas Documentation: https://pandas.pydata.org/docs/
- scikit-learn KMeans & Silhouette Score: https://scikit-learn.org/stable/modules/clustering.html
- Seaborn Documentation: https://seaborn.pydata.org/

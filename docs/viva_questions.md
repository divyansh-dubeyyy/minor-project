# Nagar Netra — Viva Preparation Questions & Answers

Concise, technically accurate answers for B.Tech Data Science minor project viva defense.

---

## A. Basic Project Questions (15)

1. **What is Nagar Netra?**
   A B.Tech Data Science minor project for organizing, visualizing, and analyzing urban road and infrastructure issues using a React + MapLibre + Recharts dashboard and a Python/Jupyter analysis notebook.

2. **What problem does Nagar Netra solve?**
   It demonstrates a unified schema, synchronized dashboard state, and reproducible EDA/clustering workflow for tracking road issues like potholes, garbage, waterlogging, broken streetlights, road damage, and faded markings.

3. **Is the dataset real or synthetic?**
   It is **deterministic illustrative/synthetic sample data** of 40 road issues around Indore, Madhya Pradesh. It is clearly labeled as illustrative sample data and not claimed as real-world detections.

4. **Why are there exactly 40 issues?**
   40 records provide a manageable, deterministic minor-project dataset large enough to demonstrate filtering, time-series grouping, category distributions, and 3-cluster K-Means grouping without bloat.

5. **Why did you choose Indore, Madhya Pradesh?**
   It provides a realistic, localized urban geography for plotting plausible latitude/longitude coordinates on the MapLibre map and in the notebook scatter plot.

6. **What issue categories are supported?**
   `Pothole`, `Garbage`, `Waterlogging`, `Broken Streetlight`, `Road Damage`, and `Faded Road Marking`.

7. **What priority levels are used?**
   `Low`, `Medium`, `High`, and `Critical`.

8. **What status values are used?**
   `Active` and `Resolved`.

9. **What are the main tabs in the dashboard?**
   Exactly two tabs: **Dashboard** (KPIs, filters, MapLibre map, issue list, detail drawer) and **Analytics** (metric cards, Recharts visualizations, dynamic insights).

10. **Does the project include live YOLOv8 pothole detection?**
    No. Live computer vision detection is outside the scope of the active minor project frontend and is not claimed as working.

11. **Does the Jupyter notebook automatically feed data into the React app?**
    No. Both operate independently on the same deterministic 40-issue dataset (`mockData.js` for the frontend, `data/nagar_netra_issues.csv` for the notebook).

12. **What happens when you change an issue from `Active` to `Resolved`?**
    Centralized React state updates immediately: Active decreases by 1, Resolved increases by 1, Total remains 40, the issue list text updates, the map marker turns emerald with a checkmark, and all Analytics metrics/charts recompute.

13. **What does the `Reset Sample Data` button do?**
    It calls `resetSampleData()` to restore the original 40 deterministic issues and clears active filters/search.

14. **Are status changes saved permanently across browser refreshes?**
    No. The frontend uses an in-memory store for portability with no backend dependency.

15. **What does each issue's `observations` array represent?**
    2–4 unique illustrative observation logs attached to each issue, each with an ID, timestamp, note, confidence, and quality score.

---

## B. Data Science Questions (15)

16. **What data cleaning checks are performed in the notebook?**
    Missing values, duplicate IDs, Indore coordinate bounds, whitespace trimming on categorical columns, UTC datetime parsing for `created_at`, `0–100` range validation for `confidence` and `quality_score`, and observation count verification (`2–4`).

17. **Why do you validate latitude and longitude?**
    To ensure no missing, `NaN`, or out-of-region coordinates distort geographic plots or clustering distances.

18. **What is the difference between `confidence` and `quality_score`?**
    Both are synthetic numeric metrics (`0–100`) representing detection confidence and record/image quality respectively in the illustrative schema.

19. **Why is `created_at` converted to datetime?**
    So issues can be sorted chronologically and resampled into weekly buckets (`W-MON`) for time-series analysis.

20. **What EDA charts are in the notebook?**
    Issues by type, issues by priority, issues by status, weekly issues over time, confidence distribution (histogram + KDE), and quality score distribution (histogram + KDE).

21. **Why is `StandardScaler` applied before K-Means?**
    K-Means uses Euclidean distance. Scaling `latitude` and `longitude` to zero mean and unit variance ensures neither coordinate dominates distance calculations.

22. **Why did you use `n_clusters=3` in K-Means?**
    It is a small, interpretable choice suited for 40 spatial points to demonstrate unsupervised grouping without overfitting tiny clusters.

23. **Why is `random_state=42` set?**
    To make centroid initialization and resulting cluster assignments reproducible across runs.

24. **What does K-Means `inertia` measure?**
    The sum of squared distances between each point and its assigned cluster centroid (lower means tighter clusters, though it always drops as `k` increases).

25. **What does `silhouette_score` measure?**
    How well each point fits its own cluster compared to the nearest neighboring cluster, ranging from `-1` (poor) to `+1` (well-separated).

26. **Do geographic clusters automatically mean higher road risk?**
    No. Clusters reflect spatial proximity of points in this synthetic dataset only, not real-world accident rates or defect severity.

27. **Why didn't you train a supervised classification model?**
    Because there are no real-world ground-truth target labels; training on invented labels would produce meaningless accuracy claims.

28. **What is the `hue` warning in Seaborn and how did you fix it?**
    Newer Seaborn versions deprecate passing `palette` without `hue`. Setting `hue` to the `x` variable and `legend=False` preserves the colors cleanly without warnings.

29. **Why did you set `LOKY_MAX_CPU_COUNT` before importing `scikit-learn`?**
    To prevent the Windows `joblib`/`loky` physical-core detection `UserWarning` cleanly without globally suppressing warnings.

30. **What is a KDE curve on a histogram?**
    Kernel Density Estimation — a smooth curve approximating the underlying distribution shape of a continuous variable such as confidence or quality score.

---

## C. Technical Architecture Questions (10)

31. **Why use React + Vite?**
    React enables modular, state-driven UI components, and Vite provides fast ES-module dev startup and optimized production builds.

32. **What is the single source of truth in the frontend?**
    The `issues` state in `dashboard/src/App.jsx`, initialized and updated via `dashboard/src/utils/api.js`.

33. **Why use `useMemo` in `App.jsx` and `Analytics.jsx`?**
    To derive `analyticsData`, `filteredIssues`, `selectedIssue`, and chart series cleanly from `issues` without unnecessary recomputation or duplicated state.

34. **Why does `IssueDetailDrawer` receive `issue` directly as a prop?**
    So it always displays the live centralized record and cannot drift out of sync with the list, map, or KPIs.

35. **Which mapping library is used and why?**
    MapLibre GL JS with OpenStreetMap raster tiles — open-source, lightweight, and works without proprietary API keys.

36. **Which charting library is used in the dashboard?**
    Recharts, wrapped in `ResponsiveContainer` for responsive layout across laptop and smaller screens.

37. **Why are all Recharts chart animations disabled (`isAnimationActive={false}`)?**
    For instant, crisp updates when filtering or toggling issue status without distracting motion.

38. **Why remove `localhost:8000` calls and hardcoded API keys?**
    To eliminate broken offline dependencies, avoid leaking hardcoded secrets, and make the frontend completely self-contained for academic demonstration.

39. **How is the CSV dataset generated?**
    Programmatically from `INITIAL_ISSUES` in `dashboard/src/utils/mockData.js` so the CSV and frontend share the exact same 40 records.

40. **How does the notebook find the CSV whether launched from root or `notebooks/`?**
    It checks `Path("data/nagar_netra_issues.csv")` first and falls back to `Path("../data/nagar_netra_issues.csv")`.

---

## D. Limitations and Future Scope Questions (10)

41. **What is the biggest limitation of this project?**
    The dataset is small (40 records) and synthetic, so findings demonstrate technical workflow rather than real-world urban insights.

42. **Why can't you claim model accuracy?**
    Unsupervised K-Means has no ground-truth labels, and no supervised model was trained.

43. **Why might Euclidean distance be imperfect for city roads?**
    Two points separated by a river, railway, or highway divider can appear close in straight-line distance but be far apart along actual road routes.

44. **What happens to data when the dashboard browser tab reloads?**
    In-memory edits reset to the original 40 illustrative issues because there is no database backend.

45. **How could real-world data be collected in the future?**
    Through verified municipal field surveys, citizen reporting apps with moderated review, or validated sensor pipelines with proper GPS logging.

46. **How would you evaluate K-Means cluster count `k` on a larger real dataset?**
    Using elbow method (inertia vs `k`) and silhouette score across a range of `k` values, plus domain validation by city engineers.

47. **How could persistence be added later?**
    By connecting `utils/api.js` to a REST API backed by PostgreSQL with PostGIS for spatial queries.

48. **What additional time-based metrics would be valuable with real data?**
    Time-to-assignment, mean time to resolution (MTTR), and seasonal trends (e.g., monsoon waterlogging spikes).

49. **Why keep `backend/` and `edge-ai/` in the repo during review?**
    They are preserved as legacy reference folders until final sign-off, even though they are not used by the active V1 frontend.

50. **What files should be excluded from the final submission ZIP?**
    `node_modules/`, `dist/`, `.git/`, Python `__pycache__/`, `.ipynb_checkpoints/`, and large unneeded snapshot folders.

/* Phase 2 — Machine Learning (Days 22–35) */
addPhase({
  id: 2, name: 'Machine Learning', color: '#2F7D6D', tagline: 'Models that learn from data',
  outcome: 'You can frame a problem as ML, train and evaluate classic models with scikit-learn, avoid overfitting, and explain the trade-offs in an interview.',
  days: [
    {
      day: 22, title: 'What is machine learning, really?', tags: ['ml'],
      goal: 'Know the three kinds of ML and the vocabulary everyone uses.',
      steps: [
        { t: 'Features and labels', p: ['<b>Features</b> = inputs (house size, rooms). <b>Label</b> = the answer we want (price). A <b>model</b> learns the mapping features → label.'], viz: { type: 'machine', name: 'model(features)', pairs: [['120m², 3 rooms', '$310k'], ['60m², 1 room', '$150k']] } },
        { t: 'Three flavours of ML', viz: { type: 'tree', tree: { l: 'Machine Learning', c: [{ l: 'Supervised', c: [{ l: 'Regression' }, { l: 'Classification' }] }, { l: 'Unsupervised', c: [{ l: 'Clustering' }] }, { l: 'Reinforcement', c: [{ l: 'Rewards' }] }] } }, p: ['<b>Supervised</b>: learn from labelled examples. <b>Unsupervised</b>: find structure without labels. <b>Reinforcement</b>: learn by trial and reward (used in RLHF for LLMs!).'] },
        { t: 'Regression vs classification', p: ['Regression predicts a number (price). Classification predicts a category (spam / not spam). LLMs are classifiers over ~100k tokens!'] },
        { t: 'The ML workflow', viz: { type: 'flow', nodes: ['Define problem', 'Get data', 'Train', 'Evaluate', 'Deploy', 'Monitor'], desc: ['What exactly are we predicting? How do we measure success?', 'Collect, clean, label, split', 'Fit model parameters on training data', 'Measure on held-out test data', 'Serve predictions in a product', 'Watch for drift & failures; retrain'] } }
      ],
      practice: '<p>For 5 real products (Netflix, Gmail, Google Maps, Spotify, Claude) write: is it regression, classification, clustering or RL? What are the features and labels?</p>',
      quiz: [{ q: 'Predicting tomorrow\'s temperature is…', o: ['Classification', 'Regression', 'Clustering'], a: 1 }, { q: 'Grouping customers without labels is…', o: ['Supervised', 'Unsupervised', 'Reinforcement'], a: 1 }],
      terms: [['Feature', 'An input variable for a model.'], ['Label', 'The correct answer the model should predict.'], ['Supervised learning', 'Learning from input–answer pairs.']]
    },
    {
      day: 23, title: 'Linear regression with scikit-learn', tags: ['ml', 'sklearn'],
      goal: 'Train a model in 3 lines and understand what it learned.',
      steps: [
        { t: 'Same model, less code', p: ['You built this by hand on Day 21. scikit-learn gives every model the same interface: <code>fit</code>, <code>predict</code>, <code>score</code>.'], viz: { type: 'regression' }, code: 'from sklearn.linear_model import LinearRegression\nmodel = LinearRegression()\nmodel.fit(X_train, y_train)\nprint(model.coef_, model.intercept_)\npreds = model.predict(X_test)' },
        { t: 'Multiple features', p: ['With many features the line becomes a plane (or hyperplane): price = w₁·size + w₂·rooms + w₃·age + b. Each weight says how much that feature matters.'] },
        { t: 'Measuring regression', p: ['<b>MAE</b>: average absolute error (easy to explain). <b>RMSE</b>: punishes big errors. <b>R²</b>: fraction of variance explained (1 = perfect).'], code: 'from sklearn.metrics import mean_absolute_error, r2_score\nprint(mean_absolute_error(y_test, preds), r2_score(y_test, preds))' }
      ],
      practice: '<p>Use <code>sklearn.datasets.fetch_california_housing</code>. Train LinearRegression, report MAE and R², and print the 3 most important features by coefficient size (after scaling).</p>',
      quiz: [{ q: 'In sklearn, training is done with…', o: ['.train()', '.fit()', '.learn()'], a: 1 }]
    },
    {
      day: 24, title: 'Loss functions', tags: ['ml', 'math'],
      goal: 'Choose the right way to measure "wrong".',
      steps: [
        { t: 'The loss decides what "good" means', p: ['The model will optimize exactly what you measure — no more, no less. Pick the wrong loss and you get the wrong model. (This idea returns big in AI safety: "reward hacking".)'] },
        { t: 'MSE vs MAE', p: ['MSE squares errors: one big miss dominates. MAE treats all errors linearly: robust to outliers.'], viz: { type: 'activation' }, cap: 'Shapes matter: compare how fast curves grow away from 0.' },
        { t: 'Cross-entropy for classification', p: ['Recall Day 20: −log p(correct). Used for logistic regression, image classifiers and LLMs.'], viz: { type: 'softmax' } },
        { t: 'Loss landscape', p: ['Plot loss against weights → a landscape. Training = walking downhill on it.'], viz: { type: 'gd', bumpy: true } }
      ],
      practice: '<p>Implement MSE, MAE and binary cross-entropy in NumPy. Add one huge outlier to a dataset and compare how much MSE vs MAE change.</p>',
      quiz: [{ q: 'Which loss is more sensitive to outliers?', o: ['MAE', 'MSE'], a: 1 }]
    },
    {
      day: 25, title: 'Logistic regression: classification', tags: ['ml'],
      goal: 'Predict categories by drawing a decision boundary.',
      steps: [
        { t: 'Squash a line into a probability', p: ['Compute z = w·x + b, then sigmoid(z) = 1/(1+e⁻ᶻ) gives 0..1 = P(class 1).'], viz: { type: 'activation' } },
        { t: 'The decision boundary', p: ['Where probability = 0.5 is a line splitting the classes. Watch it learn to separate pink from blue.'], viz: { type: 'classify' } },
        { t: 'Train it with sklearn', code: 'from sklearn.linear_model import LogisticRegression\nclf = LogisticRegression().fit(X_train, y_train)\nprint(clf.predict_proba(X_test[:3]))\nprint(clf.score(X_test, y_test))', p: ['<code>predict_proba</code> gives probabilities; <code>predict</code> applies the 0.5 threshold.'] },
        { t: 'Many classes', p: ['For more than 2 classes, use softmax instead of sigmoid. A logistic regression with softmax is literally the last layer of an LLM.'] }
      ],
      practice: '<p>Train logistic regression on <code>sklearn.datasets.load_breast_cancer</code>. Report accuracy. Plot predicted probabilities as a histogram split by true class.</p>',
      quiz: [{ q: 'Sigmoid outputs values in…', o: ['−1..1', '0..1', 'any real'], a: 1 }],
      terms: [['Sigmoid', 'S-shaped function squashing any number into 0..1.'], ['Decision boundary', 'Where a classifier switches its prediction.']]
    },
    {
      day: 26, title: 'Overfitting & the train/test split', tags: ['ml', 'core'],
      goal: 'Understand the #1 danger in ML: memorizing instead of learning.',
      steps: [
        { t: 'Never grade on the homework', p: ['Split data: <b>train</b> (learn), <b>validation</b> (tune), <b>test</b> (final exam, touched once).'], viz: { type: 'flow', nodes: ['All data', 'Train 70%', 'Validation 15%', 'Test 15%'], desc: ['Shuffle first!', 'The model learns from this', 'Pick settings (hyperparameters) here', 'Report the final honest score here, once'] }, code: 'from sklearn.model_selection import train_test_split\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)' },
        { t: 'Underfit, good fit, overfit', p: ['Slide model complexity. Low = too simple (underfit). High = wiggles through every training point, fails on new data (overfit).'], viz: { type: 'overfit' } },
        { t: 'Bias–variance trade-off', p: ['<b>Bias</b>: error from wrong assumptions (too simple). <b>Variance</b>: error from being too sensitive to the training data (too complex). Aim for the sweet spot.'], a: 'A student who memorizes past exam answers (high variance) vs. one who only learned one formula (high bias).' },
        { t: 'Cross-validation', p: ['Rotate which part is validation 5 times and average. More reliable estimate with little data.'], code: 'from sklearn.model_selection import cross_val_score\nprint(cross_val_score(model, X, y, cv=5).mean())' }
      ],
      practice: '<p>Fit polynomial regressions of degree 1–15 on noisy sine data. Plot training error and validation error against degree. Find where overfitting begins.</p>',
      quiz: [{ q: 'Train accuracy 99%, test 60% means…', o: ['Underfitting', 'Overfitting', 'Perfect model'], a: 1 }, { q: 'When should you use the test set?', o: ['Every epoch', 'To tune hyperparameters', 'Once, at the end'], a: 2 }],
      interview: 'What is overfitting, how do you detect it, and name three ways to reduce it.',
      terms: [['Overfitting', 'Fitting training noise so well that performance on new data drops.'], ['Bias–variance trade-off', 'Balance between too-simple and too-sensitive models.'], ['Cross-validation', 'Repeated train/validate splits to estimate performance reliably.']]
    },
    {
      day: 27, title: 'Regularization & feature scaling', tags: ['ml'],
      goal: 'Keep models simple and data well-behaved.',
      steps: [
        { t: 'Penalize big weights', p: ['<b>L2 (Ridge)</b> adds λ·Σw² to the loss → smaller, smoother weights. <b>L1 (Lasso)</b> adds λ·Σ|w| → some weights become exactly 0 (feature selection).'], viz: { type: 'overfit' }, cap: 'Regularization pulls a high-degree fit back toward a smooth one.' },
        { t: 'Scale your features', p: ['If one feature is 0–1 and another is 0–1,000,000, gradient descent zig-zags. Standardize: (x − mean)/std.'], viz: { type: 'optim' }, cap: 'Elongated loss bowls (unscaled features) are hard for plain SGD.' , code: 'from sklearn.preprocessing import StandardScaler\nscaler = StandardScaler().fit(X_train)\nX_train = scaler.transform(X_train)\nX_test = scaler.transform(X_test)  # use TRAIN statistics!' },
        { t: 'Pipelines', p: ['Chain scaling + model so you can\'t accidentally leak test data.'], code: 'from sklearn.pipeline import make_pipeline\nfrom sklearn.linear_model import Ridge\npipe = make_pipeline(StandardScaler(), Ridge(alpha=1.0)).fit(X_train, y_train)' }
      ],
      practice: '<p>On California housing, compare LinearRegression, Ridge and Lasso inside pipelines, with alpha in [0.01, 0.1, 1, 10]. Which features does Lasso drop?</p>',
      quiz: [{ q: 'Which regularization can make weights exactly zero?', o: ['L1', 'L2'], a: 0 }],
      terms: [['Regularization', 'Adding a penalty to discourage overly complex models.'], ['Data leakage', 'Test information sneaking into training, giving falsely good scores.']]
    },
    {
      day: 28, title: 'Project: predict house prices', project: true, tags: ['project', 'ml'],
      goal: 'Run a full supervised ML project end to end.',
      steps: [
        { t: 'The plan', viz: { type: 'flow', nodes: ['EDA', 'Clean & features', 'Baseline', 'Better models', 'Evaluate', 'Write-up'], desc: ['Understand the columns and target', 'Fill missing, encode categories, scale', 'Simplest model first (predict the mean, then linear)', 'Ridge, then (next week) trees', 'Cross-validation + final test', 'README with results table + charts'] } },
        { t: 'Always start with a baseline', p: ['A dumb baseline (predict the average) tells you if your model is actually helping. Interviewers love this habit.'] },
        { t: 'Encoding categories', code: 'import pandas as pd\ndf = pd.get_dummies(df, columns=["neighborhood"])  # one-hot encoding', p: ['Models need numbers. One-hot encoding turns a category into 0/1 columns.'] }
      ],
      practice: '<p>Kaggle "House Prices – Advanced Regression". Baseline → linear → ridge. Submit predictions to Kaggle, record your score, push the notebook to GitHub.</p>',
      resources: [['Kaggle: House Prices competition', 'https://www.kaggle.com/c/house-prices-advanced-regression-techniques']]
    },
    {
      day: 29, title: 'Decision trees', tags: ['ml'],
      goal: 'Understand models that ask a sequence of yes/no questions.',
      steps: [
        { t: '20 questions, learned from data', p: ['A tree splits data by the question that best separates classes, then repeats on each branch.'], viz: { type: 'tree', tree: { l: 'income > 50k?', c: [{ l: 'debt < 10k?', e: 'yes', c: [{ l: 'APPROVE', e: 'yes' }, { l: 'REVIEW', e: 'no' }] }, { l: 'has job?', e: 'no', c: [{ l: 'REVIEW', e: 'yes' }, { l: 'DENY', e: 'no' }] }] } } },
        { t: 'How it picks a split', p: ['It tries every feature and threshold and keeps the one that makes groups most "pure" (lowest <b>Gini impurity</b> or entropy).'] },
        { t: 'Trees overfit easily', p: ['A deep tree can give every training point its own leaf. Control it with <code>max_depth</code>, <code>min_samples_leaf</code>.'], code: 'from sklearn.tree import DecisionTreeClassifier, plot_tree\ntree = DecisionTreeClassifier(max_depth=3).fit(X_tr, y_tr)\nplot_tree(tree, filled=True)' },
        { t: 'Strength: interpretability', p: ['You can read exactly why it decided. That\'s valued in finance, health — and it\'s a nice contrast to neural networks, which need <b>interpretability research</b> (Day 82).'] }
      ],
      practice: '<p>Train trees of depth 1–20 on the Titanic data; plot train vs test accuracy. Visualize the depth-3 tree and explain it in words.</p>',
      quiz: [{ q: 'Increasing max_depth tends to…', o: ['Reduce overfitting', 'Increase overfitting risk', 'Do nothing'], a: 1 }]
    },
    {
      day: 30, title: 'Ensembles: random forests & boosting', tags: ['ml'],
      goal: 'Combine many weak models into a strong one.',
      steps: [
        { t: 'Wisdom of the crowd', p: ['One tree is noisy. 500 different trees voting is stable and accurate.'], viz: { type: 'flow', nodes: ['Tree 1', 'Tree 2', 'Tree 3', 'Vote'], desc: ['Trained on a random sample of rows & features', 'Different sample → different mistakes', 'Errors partly cancel out', 'Majority vote / average = final prediction'] } },
        { t: 'Random forest (bagging)', p: ['Trees trained in <b>parallel</b> on random subsets. Hard to overfit, works out of the box.'], code: 'from sklearn.ensemble import RandomForestClassifier\nrf = RandomForestClassifier(n_estimators=300).fit(X_tr, y_tr)' },
        { t: 'Gradient boosting', p: ['Trees trained in <b>sequence</b>: each new tree fixes the errors of the previous ones. XGBoost/LightGBM win most tabular-data competitions.'], viz: { type: 'flow', nodes: ['Tree 1', 'Errors', 'Tree 2 fixes', 'Errors', 'Tree 3 fixes'], desc: ['First rough model', 'Look at what it got wrong', 'Fits the leftover mistakes', 'Smaller leftover mistakes', 'And so on…'] } },
        { t: 'When to use what', p: ['Tables of data → gradient boosting first. Images, audio, text → neural networks. Know both; interviewers ask.'] }
      ],
      practice: '<p>Compare logistic regression, random forest and LightGBM on a tabular dataset with 5-fold CV. Plot feature importances of the forest.</p>',
      quiz: [{ q: 'Boosting trains trees…', o: ['In parallel', 'In sequence, each fixing previous errors'], a: 1 }],
      interview: 'Explain the difference between bagging and boosting.'
    },
    {
      day: 31, title: 'Clustering with k-means', tags: ['ml', 'unsupervised'],
      goal: 'Find groups in unlabelled data.',
      steps: [
        { t: 'No labels? Find structure', p: ['Clustering groups similar points. Used for customer segments, topic discovery, organizing embeddings.'] },
        { t: 'The k-means dance', p: ['A) assign each point to its nearest center. B) move each center to the middle of its points. Repeat until nothing moves.'], viz: { type: 'kmeans' }, code: 'from sklearn.cluster import KMeans\nkm = KMeans(n_clusters=3, n_init=10).fit(X)\nprint(km.labels_[:10], km.cluster_centers_)' },
        { t: 'Choosing k', p: ['Elbow method: plot error vs k and pick the "elbow". Or silhouette score.'] },
        { t: 'Clustering embeddings', p: ['Embed 10,000 customer messages with an LLM embedding model, cluster them → discover the top complaint topics automatically. A real applied-AI task.'], viz: { type: 'embed' } }
      ],
      practice: '<p>Cluster the Iris dataset with k = 2..8, plot the elbow curve, then compare clusters to the true species.</p>',
      quiz: [{ q: 'K-means needs you to choose…', o: ['The labels', 'The number of clusters k', 'A learning rate'], a: 1 }]
    },
    {
      day: 32, title: 'Evaluation metrics that matter', tags: ['ml', 'evaluation'],
      goal: 'Measure classifiers correctly — accuracy alone lies.',
      steps: [
        { t: 'The confusion matrix', p: ['TP, FP, FN, TN. Move the threshold and watch every number change.'], viz: { type: 'confusion' } },
        { t: 'Precision vs recall', p: ['<b>Precision</b>: of what I flagged, how much was right? <b>Recall</b>: of all real positives, how many did I find?', 'Cancer screening wants high recall. Spam filter wants high precision.'], a: 'A fishing net: recall = how many fish you caught; precision = how much of the catch is fish, not boots.' },
        { t: 'Why accuracy lies', p: ['If 99% of transactions are legit, a model that always says "legit" is 99% accurate and useless. Use precision/recall, F1, ROC-AUC.'] },
        { t: 'ROC & AUC', p: ['Plot recall vs false-positive rate across all thresholds. AUC = area under it: 0.5 random, 1.0 perfect.'], code: 'from sklearn.metrics import classification_report, roc_auc_score\nprint(classification_report(y_te, preds))\nprint(roc_auc_score(y_te, probs))' }
      ],
      practice: '<p>On an imbalanced dataset (credit card fraud on Kaggle), compare a model\'s accuracy, precision, recall, F1 and AUC. Pick a threshold for a business that hates missing fraud.</p>',
      quiz: [{ q: 'Missing a disease is very costly → maximize…', o: ['Precision', 'Recall'], a: 1 }],
      interview: 'Your fraud model has 99.5% accuracy. Why might it still be bad, and what would you measure instead?',
      terms: [['Precision', 'TP / (TP + FP): how trustworthy positive predictions are.'], ['Recall', 'TP / (TP + FN): how many real positives were found.'], ['F1 score', 'Harmonic mean of precision and recall.']]
    },
    {
      day: 33, title: 'Feature engineering', tags: ['ml', 'data'],
      goal: 'Create inputs that make models smarter.',
      steps: [
        { t: 'Better features beat fancier models', p: ['From a timestamp you can make: hour, weekday, is_weekend, days_since_signup. Each might matter more than the raw value.'], viz: { type: 'machine', name: 'engineer(row)', pairs: [['"2026-12-12 21:30"', 'hour=21, weekend=1'], ['"Gobi Anbu"', 'name_len=9']] } },
        { t: 'Common techniques', viz: { type: 'cards', items: [['🔤', 'One-hot encoding', 'category → 0/1 columns'], ['📏', 'Scaling', 'standardize numeric features'], ['🪣', 'Binning', 'age → age groups'], ['✖️', 'Interactions', 'price_per_m² = price / size'], ['📝', 'Text → numbers', 'TF-IDF, or LLM embeddings!']] } },
        { t: 'Deep learning learns features', p: ['Neural networks learn their own features from raw pixels/text. That\'s why they took over images and language — next phase!'] }
      ],
      practice: '<p>Take your Day 28 house price project. Engineer 5 new features; report how much the score improves.</p>'
    },
    {
      day: 34, title: 'Dimensionality reduction (PCA)', tags: ['ml', 'math'],
      goal: 'Squash many dimensions into 2D to see your data.',
      steps: [
        { t: 'Too many dimensions to see', p: ['Embeddings have 1,000+ dimensions. PCA finds the directions with the most variation and keeps only the top few.'], a: 'Taking a photo (2D) of a 3D object from the most informative angle.' },
        { t: 'Visualizing embeddings', p: ['PCA / t-SNE / UMAP project high-dimensional vectors into 2D so similar items cluster visually.'], viz: { type: 'embed' }, code: 'from sklearn.decomposition import PCA\nX2 = PCA(n_components=2).fit_transform(X)\nplt.scatter(X2[:,0], X2[:,1], c=y)' },
        { t: 'Linear algebra connection', p: ['PCA uses eigenvectors of the covariance matrix (or SVD). You don\'t need to derive it, but know it\'s "find the main axes of a data cloud".'] }
      ],
      practice: '<p>Run PCA on the MNIST digits (sklearn <code>load_digits</code>, 64 dims) → 2D scatter colored by digit. Which digits overlap?</p>',
      terms: [['PCA', 'Principal Component Analysis: projects data onto its directions of greatest variance.']]
    },
    {
      day: 35, title: 'Project: Kaggle classification', project: true, tags: ['project', 'ml'],
      goal: 'Compete on Kaggle and present results like a professional.',
      steps: [
        { t: 'Pick a competition', p: ['Titanic or Spaceship Titanic (beginner). Full workflow, real leaderboard.'], viz: { type: 'ladder', items: [['Baseline', 'majority class'], ['Logistic', '+ features'], ['Random forest', 'tuned'], ['Boosting', 'LightGBM'], ['Ensemble', 'final']] } },
        { t: 'Experiment log', p: ['Keep a table: change → CV score → leaderboard score. Researchers at labs work exactly like this.'] }
      ],
      practice: '<p>Submit at least 3 times, improving each time. README with an experiment table, best model, what didn\'t work and why. 🎉 Phase 2 complete!</p>',
      interview: 'Walk me through an ML project you did end to end: problem, data, baseline, model choice, evaluation, and what you\'d do next.',
      resources: [['Kaggle: Spaceship Titanic', 'https://www.kaggle.com/competitions/spaceship-titanic']]
    }
  ]
});

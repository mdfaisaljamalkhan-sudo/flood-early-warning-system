// Random Forest model for flood prediction
// Trains on synthetic data, makes predictions with confidence

class DecisionTreeRegressor {
  constructor(maxDepth = 8, minSamplesSplit = 5) {
    this.maxDepth = maxDepth;
    this.minSamplesSplit = minSamplesSplit;
    this.root = null;
  }

  fit(X, y) {
    this.features = X[0] ? X[0].length : 0;
    this.root = this.buildTree(X, y, 0);
  }

  buildTree(X, y, depth) {
    if (depth >= this.maxDepth || X.length < this.minSamplesSplit || this.isHomogeneous(y)) {
      return { value: this.mean(y), isLeaf: true };
    }

    let bestSplit = this.findBestSplit(X, y);
    if (!bestSplit) {
      return { value: this.mean(y), isLeaf: true };
    }

    const leftX = X.filter((x, i) => x[bestSplit.feature] < bestSplit.threshold);
    const leftY = y.filter((_, i) => X[i][bestSplit.feature] < bestSplit.threshold);

    const rightX = X.filter((x, i) => x[bestSplit.feature] >= bestSplit.threshold);
    const rightY = y.filter((_, i) => X[i][bestSplit.feature] >= bestSplit.threshold);

    return {
      feature: bestSplit.feature,
      threshold: bestSplit.threshold,
      left: this.buildTree(leftX, leftY, depth + 1),
      right: this.buildTree(rightX, rightY, depth + 1)
    };
  }

  findBestSplit(X, y) {
    let bestGain = 0;
    let bestSplit = null;

    for (let f = 0; f < this.features; f++) {
      const values = [...new Set(X.map(x => x[f]))].sort((a, b) => a - b);

      for (let i = 0; i < values.length - 1; i++) {
        const threshold = (values[i] + values[i + 1]) / 2;
        const gain = this.computeGain(X, y, f, threshold);

        if (gain > bestGain) {
          bestGain = gain;
          bestSplit = { feature: f, threshold };
        }
      }
    }

    return bestSplit;
  }

  computeGain(X, y, feature, threshold) {
    const leftY = y.filter((_, i) => X[i][feature] < threshold);
    const rightY = y.filter((_, i) => X[i][feature] >= threshold);

    if (leftY.length === 0 || rightY.length === 0) return 0;

    const parentVar = this.variance(y);
    const leftVar = this.variance(leftY);
    const rightVar = this.variance(rightY);

    const gain = parentVar - (leftY.length / y.length * leftVar + rightY.length / y.length * rightVar);
    return gain;
  }

  predict(X) {
    return X.map(x => this.traverse(x, this.root));
  }

  traverse(x, node) {
    if (node.isLeaf) return node.value;
    if (x[node.feature] < node.threshold) {
      return this.traverse(x, node.left);
    } else {
      return this.traverse(x, node.right);
    }
  }

  mean(y) {
    return y.reduce((a, b) => a + b, 0) / y.length;
  }

  variance(y) {
    const m = this.mean(y);
    return y.reduce((sum, val) => sum + Math.pow(val - m, 2), 0) / y.length;
  }

  isHomogeneous(y) {
    return y.every(val => val === y[0]);
  }
}

class DecisionTreeClassifier {
  constructor(maxDepth = 8, minSamplesSplit = 5) {
    this.maxDepth = maxDepth;
    this.minSamplesSplit = minSamplesSplit;
    this.root = null;
  }

  fit(X, y) {
    this.features = X[0] ? X[0].length : 0;
    this.root = this.buildTree(X, y, 0);
  }

  buildTree(X, y, depth) {
    if (depth >= this.maxDepth || X.length < this.minSamplesSplit || this.isHomogeneous(y)) {
      return { prob: this.classProbability(y), isLeaf: true };
    }

    let bestSplit = this.findBestSplit(X, y);
    if (!bestSplit) {
      return { prob: this.classProbability(y), isLeaf: true };
    }

    const leftX = X.filter((x, i) => x[bestSplit.feature] < bestSplit.threshold);
    const leftY = y.filter((_, i) => X[i][bestSplit.feature] < bestSplit.threshold);

    const rightX = X.filter((x, i) => x[bestSplit.feature] >= bestSplit.threshold);
    const rightY = y.filter((_, i) => X[i][bestSplit.feature] >= bestSplit.threshold);

    return {
      feature: bestSplit.feature,
      threshold: bestSplit.threshold,
      left: this.buildTree(leftX, leftY, depth + 1),
      right: this.buildTree(rightX, rightY, depth + 1)
    };
  }

  findBestSplit(X, y) {
    let bestGain = 0;
    let bestSplit = null;

    for (let f = 0; f < this.features; f++) {
      const values = [...new Set(X.map(x => x[f]))].sort((a, b) => a - b);

      for (let i = 0; i < values.length - 1; i++) {
        const threshold = (values[i] + values[i + 1]) / 2;
        const gain = this.computeGain(X, y, f, threshold);

        if (gain > bestGain) {
          bestGain = gain;
          bestSplit = { feature: f, threshold };
        }
      }
    }

    return bestSplit;
  }

  computeGain(X, y, feature, threshold) {
    const leftY = y.filter((_, i) => X[i][feature] < threshold);
    const rightY = y.filter((_, i) => X[i][feature] >= threshold);

    if (leftY.length === 0 || rightY.length === 0) return 0;

    const parentEntropy = this.entropy(y);
    const leftEntropy = this.entropy(leftY);
    const rightEntropy = this.entropy(rightY);

    const gain = parentEntropy - (leftY.length / y.length * leftEntropy + rightY.length / y.length * rightEntropy);
    return gain;
  }

  entropy(y) {
    const p1 = y.filter(v => v === 1).length / y.length;
    const p0 = 1 - p1;
    return -(p1 > 0 ? p1 * Math.log2(p1) : 0) - (p0 > 0 ? p0 * Math.log2(p0) : 0);
  }

  predict(X) {
    return X.map(x => this.traverse(x, this.root));
  }

  predictProba(X) {
    return X.map(x => this.traverseProba(x, this.root));
  }

  traverse(x, node) {
    if (node.isLeaf) return node.prob >= 0.5 ? 1 : 0;
    if (x[node.feature] < node.threshold) {
      return this.traverse(x, node.left);
    } else {
      return this.traverse(x, node.right);
    }
  }

  traverseProba(x, node) {
    if (node.isLeaf) return node.prob;
    if (x[node.feature] < node.threshold) {
      return this.traverseProba(x, node.left);
    } else {
      return this.traverseProba(x, node.right);
    }
  }

  classProbability(y) {
    return y.filter(v => v === 1).length / y.length;
  }

  isHomogeneous(y) {
    return y.every(val => val === y[0]);
  }
}

class RandomForest {
  constructor(numTrees = 100, maxDepth = 8, regressionMode = false) {
    this.numTrees = numTrees;
    this.maxDepth = maxDepth;
    this.regressionMode = regressionMode;
    this.trees = [];
    this.featureNames = ['I', 'D', 'A24', 'S', 'P', 'B', 'h'];
    this.featureImportances = Array(7).fill(0);
  }

  fit(X, y) {
    console.log(`Training random forest (${this.numTrees} trees, regression=${this.regressionMode})...`);

    this.trees = [];

    for (let t = 0; t < this.numTrees; t++) {
      // Bootstrap sample
      const indices = [];
      for (let i = 0; i < X.length; i++) {
        indices.push(Math.floor(Math.random() * X.length));
      }

      const bootX = indices.map(i => X[i]);
      const bootY = indices.map(i => y[i]);

      // Train tree
      const TreeClass = this.regressionMode ? DecisionTreeRegressor : DecisionTreeClassifier;
      const tree = new TreeClass(this.maxDepth);
      tree.fit(bootX, bootY);
      this.trees.push(tree);
    }

    this.computeFeatureImportances(X, y);
    console.log(`✓ Forest trained`);
  }

  predict(X) {
    if (this.regressionMode) {
      return X.map((x, i) => {
        const preds = this.trees.map(t => t.traverse(x, t.root));
        return preds.reduce((a, b) => a + b, 0) / preds.length;
      });
    } else {
      return X.map((x, i) => {
        const preds = this.trees.map(t => t.traverse(x, t.root));
        return preds.reduce((a, b) => a + b, 0) / preds.length;
      });
    }
  }

  predictWithSpread(X) {
    // Returns prediction and spread (for confidence)
    return X.map(x => {
      const preds = this.trees.map(t => this.regressionMode ? t.traverse(x, t.root) : t.traverseProba(x, t.root));
      const mean = preds.reduce((a, b) => a + b, 0) / preds.length;
      const variance = preds.reduce((sum, p) => sum + Math.pow(p - mean, 2), 0) / preds.length;
      const stddev = Math.sqrt(variance);
      const spread = stddev / (mean > 0 ? mean : 1);

      return { prediction: mean, stddev, spread, trees: preds };
    });
  }

  computeFeatureImportances(X, y) {
    // Simple: average prediction change when feature is permuted
    this.featureImportances = Array(this.featureNames.length).fill(0);

    const basePreds = this.predict(X);
    const baseScore = this.computeScore(y, basePreds);

    for (let f = 0; f < this.featureNames.length; f++) {
      const permX = X.map(x => {
        const xCopy = [...x];
        // Shuffle this feature
        for (let i = 0; i < xCopy.length; i++) {
          const j = Math.floor(Math.random() * xCopy.length);
          [xCopy[i], xCopy[j]] = [xCopy[j], xCopy[i]];
        }
        return xCopy;
      });

      const permPreds = this.predict(permX);
      const permScore = this.computeScore(y, permPreds);
      this.featureImportances[f] = Math.max(0, baseScore - permScore);
    }

    // Normalize
    const sum = this.featureImportances.reduce((a, b) => a + b, 0);
    this.featureImportances = this.featureImportances.map(x => sum > 0 ? (x / sum) * 100 : 0);
  }

  computeScore(y, preds) {
    if (this.regressionMode) {
      // R² for regression
      const mean = y.reduce((a, b) => a + b, 0) / y.length;
      const ss_tot = y.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0);
      const ss_res = y.reduce((sum, v, i) => sum + Math.pow(v - preds[i], 2), 0);
      return 1 - (ss_res / ss_tot);
    } else {
      // Accuracy for classification
      return y.filter((v, i) => (v > 0.5) === (preds[i] > 0.5)).length / y.length;
    }
  }

  score(X, y) {
    const preds = this.predict(X);
    return this.computeScore(y, preds);
  }
}

let regressionModel = null;
let classificationModel = null;

function trainModels(generator) {
  console.log('\nTraining models...');

  const data = generator.data;
  const trainSize = Math.floor(data.length * 0.8);
  const trainData = data.slice(0, trainSize);
  const testData = data.slice(trainSize);

  // Prepare data
  const trainX = trainData.map(d => [d.I, d.D, d.A24, d.S, d.P, d.B, d.h]);
  const testX = testData.map(d => [d.I, d.D, d.A24, d.S, d.P, d.B, d.h]);

  const trainYreg = trainData.map(d => d.timeToFlood !== null ? d.timeToFlood : 0);
  const testYreg = testData.map(d => d.timeToFlood !== null ? d.timeToFlood : 0);

  const trainYclass = trainData.map(d => d.flooded);
  const testYclass = testData.map(d => d.flooded);

  // Train regression model (for time prediction)
  regressionModel = new RandomForest(50, 8, true);
  regressionModel.fit(trainX, trainYreg);
  const regScore = regressionModel.score(testX, testYreg);
  console.log(`Regression model (time-to-flood): R² = ${regScore.toFixed(3)}`);

  // Train classification model (for flood yes/no)
  classificationModel = new RandomForest(50, 8, false);
  classificationModel.fit(trainX, trainYclass);
  const classScore = classificationModel.score(testX, testYclass);
  console.log(`Classification model (flood/no-flood): Accuracy = ${classScore.toFixed(3)}`);

  return { regressionModel, classificationModel, regScore, classScore };
}

function getModels() {
  return { regressionModel, classificationModel };
}

function predictFloodRisk(I, D, A24, S, P, B, h) {
  if (!classificationModel || !regressionModel) return null;

  const x = [[I, D, A24, S, P, B, h]];

  const floodProba = classificationModel.predictWithSpread(x)[0];
  const timeResult = regressionModel.predictWithSpread(x)[0];

  // Confidence mapping
  let confidence = 'High';
  if (floodProba.spread > 0.35) confidence = 'Low';
  else if (floodProba.spread > 0.15) confidence = 'Medium';

  return {
    floodChance: floodProba.prediction,
    timeToFlood: Math.max(0, Math.round(timeResult.prediction)),
    confidence,
    spread: floodProba.spread
  };
}

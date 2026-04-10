import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
import joblib

def perform_model_training():
    print("Loading dataset...")
    # 1. Load dataset
    df = pd.read_csv('data/paysim_features.csv')
    
    print("Selecting features...")
    # 2. Select features
    feature_cols = ['amount', 'user_avg_amt', 'amt_ratio', 'balance_diff', 'txn_count_user']
    X_df = df[feature_cols]
    
    # 3. Convert to numeric matrix
    X = X_df.apply(pd.to_numeric, errors='coerce').fillna(0).values
    
    print("Training Isolation Forest model...")
    # 4. Initialize Isolation Forest model
    iso_forest = IsolationForest(
        n_estimators=100, 
        contamination=0.02, 
        random_state=42,
        n_jobs=1
    )
    
    print("Model fitting started...")
    # 5. Fit model
    iso_forest.fit(X)
    
    print("Model fitting completed...")
    # 6. Predict anomalies
    preds = iso_forest.predict(X)
    
    # 7. Add anomaly column
    df['anomaly'] = preds
    
    # 8. Save predictions
    df.to_csv('data/paysim_with_anomalies.csv', index=False)
    
    print("Saving model...")
    # 9. Save model
    joblib.dump(iso_forest, 'models/isolation_forest.pkl')
    
    # 10. Append explanation to logs
    log_content = """

### STEP-4-Train Anomaly Detection Model
* What Isolation Forest is: Instead of trying to model what "normal" data looks like, an Isolation Forest actively seeks out anomalies. It works by building random decision trees and cutting data points out. Anomalies look so different that they get "isolated" very quickly (requiring fewer cuts).
* What contamination means: This hyperparameter indicates the expected proportion of anomalies in our dataset. By setting it to 0.02, we are explicitly asking the model to flag the most extreme 2% of transactions as anomalies.
* How anomaly detection works: It evaluates the feature matrix globally and finds instances that mathematically stick out compared to the rest of the pack. Because it's an unsupervised algorithm, it doesn't need labeled examples of fraud to find transactions that look highly suspicious.
* What output represents: For each transaction, the Isolation Forest predicts a class label. A value of "1" designates a normal, standard transaction. A value of "-1" designates an anomaly (fraud prediction), which gets appended as a new column explicitly tagging our suspicious rows.
"""
    with open('logs/steps_log.txt', 'a') as f:
        f.write(log_content)
        
    print("Done.")

if __name__ == "__main__":
    perform_model_training()

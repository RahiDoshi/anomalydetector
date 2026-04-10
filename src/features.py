import pandas as pd
import numpy as np

def perform_feature_engineering():
    print("Loading cleaned dataset...")
    # 1. Load dataset: data/paysim_cleaned.csv
    # Read the data that was prepared during the preprocessing step
    df = pd.read_csv('data/paysim_cleaned.csv')
    
    print("Creating behavioral features...")
    # 2. Create behavioral features
    # Calculate user_avg_amt (average transaction amount per user)
    # We use groupby to group rows by 'nameOrig' and transform('mean') to assign the average back to each row
    df['user_avg_amt'] = df.groupby('nameOrig')['amount'].transform('mean')
    
    # Calculate txn_count_user (total transactions per user)
    # We group by 'nameOrig' again and count the number of rows/transactions per user
    df['txn_count_user'] = df.groupby('nameOrig')['amount'].transform('count')
    
    # Calculate balance_diff (difference between original balance and new balance)
    # This feature checks if the ledger is balancing properly
    df['balance_diff'] = df['oldbalanceOrg'] - df['newbalanceOrig']
    
    # Calculate amt_ratio (ratio of current amount to average user amount)
    # 3. Ensure no division by zero in amt_ratio
    # We use np.where to assign 0.0 if user_avg_amt is 0 to avoid ZeroDivisionError/NaN
    df['amt_ratio'] = np.where(df['user_avg_amt'] > 0, df['amount'] / df['user_avg_amt'], 0.0)
    
    # Capture new shape for logging
    new_shape = df.shape
    print(f"New dataset shape: {new_shape}")
    
    print("Saving feature dataset...")
    # 4. Save new dataset: data/paysim_features.csv
    df.to_csv('data/paysim_features.csv', index=False)
    
    print("Appending explanation to logs...")
    # 5. Append explanation to: logs/steps_log.txt
    log_content = f"""

### Feature Engineering Actions
* What feature engineering is: It is the process of using domain knowledge to extract new, predictive variables (features) from raw data. These new features make it easier for machine learning algorithms to spot data patterns.
* Why behavioral features help anomaly detection: Fraudsters often behave noticeably differently than normal users (e.g., they might suddenly drain an account). By establishing a behavioral baseline (like average transaction amount), algorithms can easily identify transactions that severely deviate from normal historical patterns.
* Explanation of each feature created:
  - user_avg_amt: The mathematical average of all transaction amounts for a specific user. This forms a baseline for their spending habits.
  - amt_ratio: Calculated as "amount / user_avg_amt". It tells us how much larger or smaller the current transaction is compared to the user's average. A massive multiplier here points to a possible anomaly.
  - balance_diff: The straightforward subtraction of the new balance from the old balance. It helps verify if the transaction amount correctly maps to the ledger changes.
  - txn_count_user: The total number of transactions a single user has made. Burst transaction activity can be an indicator of a compromised account.
* New dataset shape: The dataset now has {new_shape[0]} rows and {new_shape[1]} columns.
"""
    # Open log in append ('a') mode to safely append these details to the existing file
    with open('logs/steps_log.txt', 'a') as f:
        f.write(log_content)
        
    print("Feature engineering completed successfully.")

if __name__ == "__main__":
    perform_feature_engineering()

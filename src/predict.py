import pandas as pd
import numpy as np
import joblib

def perform_prediction():
    print("Starting prediction script...")
    # 1. Load trained model
    model = joblib.load('models/isolation_forest.pkl')
    print("Model loaded successfully")
    
    # 2. Create sample transaction
    amount = 50000
    user_avg_amt = 2000
    amt_ratio = amount / user_avg_amt
    balance_diff = 48000
    txn_count_user = 3

    # 3. Convert to dataframe
    data = {
        'amount': [amount],
        'user_avg_amt': [user_avg_amt],
        'amt_ratio': [amt_ratio],
        'balance_diff': [balance_diff],
        'txn_count_user': [txn_count_user]
    }
    df = pd.DataFrame(data)
    
    # Optional: Match training data transformation (converting to array)
    X_pred = df.apply(pd.to_numeric, errors='coerce').fillna(0).values

    # 4. Run prediction using model.predict()
    result = model.predict(X_pred)[0]

    # 5. Print
    if result == -1:
        print("Anomaly Detected")
    elif result == 1:
        print("Normal Transaction")

    # 6. Append explanation to logs/steps_log.txt
    log_content = """
### STEP-5-Prediction Pipeline
* How prediction works: The pipeline takes a single new transaction's details, transforms them into the expected feature format (a dataframe converted to a numeric matrix), and passes it to the pre-trained Isolation Forest model.
* How model reused: We use the `joblib` library to load the model object (`models/isolation_forest.pkl`) that we previously saved to disk. This allows us to make new predictions without running the entire training process again.
* What input features represent: The input represents the engineered behavioral footprint of the transaction. It includes `amount` (the transaction size), `user_avg_amt` (typical historical transaction), `amt_ratio` (how unusually large this transaction is), `balance_diff` (change to ledger), and `txn_count_user` (overall account activity).
* How anomaly decision made: The model drops this transaction down its internal isolation trees. Because its features (e.g., massive multiplier on `amt_ratio`) look very different from typical transactions, it achieves isolation in very few cuts. The model recognizes this outlier status and outputs a -1, predicting an anomaly.
"""
    with open('logs/steps_log.txt', 'a') as f:
        f.write(log_content)

if __name__ == "__main__":
    perform_prediction()
    
with open("logs/steps_log.txt", "a") as f:
    f.write("\n\n### STEP-6 API Prediction\n")
    f.write(f"amount: {amount}\n")
    f.write(f"user_avg_amt: {user_avg_amt}\n")
    f.write(f"amt_ratio: {amt_ratio}\n")
    f.write(f"balance_diff: {balance_diff}\n")
    f.write(f"txn_count_user: {txn_count_user}\n")
    f.write(f"Prediction: {prediction}\n")